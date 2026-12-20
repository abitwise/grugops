# Phase 50: Windows CI green - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-20
**Phase:** 50-windows-ci-green
**Areas discussed:** What "blocking" means, Skip policy, Triage record and WINDOWS.md, Windows feedback loop

---

## What "blocking" means

| Option | Description | Selected |
|--------|-------------|----------|
| Release gate | `release.yml` `ci-passed` also requires `test (windows-latest)` success on the tagged commit; direct push to main unchanged | ✓ |
| Release gate + ruleset | Also add a required status check to `protect-main`, which forces a branch-first or PR flow (overlaps Phase 51) | |
| CI run conclusion only | No `continue-on-error`; a red leg fails the run (already true); no gate counts it | |

**User's choice:** Release gate

| Option | Description | Selected |
|--------|-------------|----------|
| Raise the timeout | Raise `ci-passed` above the Windows leg time with margin (about 240 min); speed stays in 999.11 | ✓ |
| Make Windows faster | Cut the Windows leg time in this phase (pulls part of 999.11 in) | |
| You decide | The planner picks; a release never ships on a red or missing Windows leg | |

**User's choice:** Raise the timeout

| Option | Description | Selected |
|--------|-------------|----------|
| Keep the leg as it is | The Windows leg's current steps; Ubuntu-only gates stay Ubuntu-only | ✓ |
| Add gates to Windows | Also run the freshness and repo gates on Windows | |

**User's choice:** Keep the leg as it is

---

## Skip policy

| Option | Description | Selected |
|--------|-------------|----------|
| Audit every skip | Each of about 60 existing win32 skip sites (131 tests) is triaged: kept with a reason, or removed | ✓ |
| New skips only | Only skips added in Phase 50 need a reason | |

**User's choice:** Audit every skip

| Option | Description | Selected |
|--------|-------------|----------|
| Both, linked by id | A short reason and triage id at the skip site, plus a triage record row | ✓ |
| Triage record only | One table; the code carries only the skip | |
| Code only | The reason at the skip site; the record counts skips | |

**User's choice:** Both, linked by id

| Option | Description | Selected |
|--------|-------------|----------|
| Product first, skip only for OS limits | Fix product bugs; skip only when the OS cannot provide the premise | ✓ |
| Substitute where possible | Rewrite tests with Windows equivalents (junctions, named pipes) before skipping | |

**User's choice:** Product first, skip only for OS limits

| Option | Description | Selected |
|--------|-------------|----------|
| Stop and ask me | Record it and ask a named human: fix in phase, or skip pointing to a backlog item | ✓ |
| Skip + backlog item | Skip with a reason naming a new backlog item and continue | |
| Always fix in phase | Every product bug found is fixed in Phase 50 | |

**User's choice:** Stop and ask me

---

## Triage record and WINDOWS.md

| Option | Description | Selected |
|--------|-------------|----------|
| Phase file 50-TRIAGE.md | A table in the phase directory; a planning artifact that does not ship | ✓ |
| Rows in WINDOWS.md | One ledger row per failing file | |
| A shipped docs/ file | `docs/audit/50-windows-triage.md`, under the public-docs gates | |

**User's choice:** Phase file 50-TRIAGE.md

| Option | Description | Selected |
|--------|-------------|----------|
| Close Windows rows from CI evidence | Windows-behavior rows fixed or waived with the green run id, or kept open with a reason; derived scan; non-Windows rows untouched | ✓ |
| Also fix the count wording | As above, plus correcting the roadmap and requirements text | |
| Drop WIN-05 | Treat it as a misreading and record that | |

**User's choice:** Close Windows rows from CI evidence

| Option | Description | Selected |
|--------|-------------|----------|
| Union of both | Files red in the 3.1.0 run or the Phase 50 start run; compare by test name | ✓ |
| 3.1.0 run only | Exactly as WIN-01 is worded | |
| Start-of-phase run only | Latest main run as the only baseline | |

**User's choice:** Union of both

---

## Windows feedback loop

| Option | Description | Selected |
|--------|-------------|----------|
| Windows-only dispatch workflow | `workflow_dispatch` on windows-latest over a given file list, on scratch branches; the full ci on main is the proof | ✓ |
| Push branches, full ci | No new workflow; about 3 h per attempt | |
| Push to main, full ci | Slowest; every attempt goes on main | |

**User's choice:** Windows-only dispatch workflow

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, both legs green | Close only on a main run with both test legs green; confirm whether 38a2c937 fixed the Ubuntu red | ✓ |
| Windows only | An Ubuntu red gets its own task | |

**User's choice:** Yes, both legs green

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, scratch branches only | Agents push only to `win/50-*` and start only the dispatch workflow; branches deleted at close | ✓ |
| Ask me each push | Every push waits for confirmation | |

**User's choice:** Yes, scratch branches only

| Option | Description | Selected |
|--------|-------------|----------|
| Keep it | Stays as a documented, manual-only tool; no gate counts it | ✓ |
| Remove at close | Deleted when Phase 50 closes | |

**User's choice:** Keep it

---

## Claude's Discretion

- The shape and module home of the central path predicate
- The fix order and wave split
- The dispatch workflow's name and input format
- The exact `ci-passed` timeout value (above the measured Windows time, with margin)

## Deferred Ideas

- Suite and Windows leg speed: backlog 999.11
- A required status check on `main`: Phase 51, if wanted
- Freshness and repo gates on Windows: not taken
