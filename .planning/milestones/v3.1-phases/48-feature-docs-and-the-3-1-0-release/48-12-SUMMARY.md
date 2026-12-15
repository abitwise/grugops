---
phase: 48-feature-docs-and-the-3-1-0-release
plan: 12
subsystem: release
tags: [release, npm-stage-approve, registry-install, d-14, claim-registry, latest]

requires:
  - phase: 48-feature-docs-and-the-3-1-0-release
    provides: "stage b668cb2e-8771-4b17-a1b4-b5b869262655 of grugops-3.1.0.tgz under latest, shasum b1fbf86ac67d8059f4799c093b8b81bdb306976a, release run 49508277189, deployment 8564525679 (48-11)"
provides:
  - "3.1.0 published under latest after the maintainer's approval; registry dist.shasum equals the staged shasum"
  - "D-14 registry install of 3.1.0 in a scratch repository: install, --check and uninstall --claude each exit 0, with the Phase 44 to 47.1 files present"
  - "CONTRIBUTING.md release record `#### 3.1.0, 2026-12-15` with verdict PASS and provenance on the npmjs.com page UNKNOWN - verify"
  - "C-28-091 tag proof for v3.1.0 (git ls-remote, 2026-12-15)"
affects: [phase-48-verification, milestone-v3.1-close]

actuals:
  tokens: 3109
  tasks: 3
  commits: 1
plan_head_before: 863f4f461221a7d8f2dad4b1da413449f8442b21
plan_head_after: 879d306c2faaf9f73c97f672e6ef49f0b6556cd2

tech-stack:
  added: []
  patterns:
    - "The registry install runs with HOME, npm cache and repository all under the scratchpad, after the shasum and attestations reads"

key-files:
  created: []
  modified:
    - CONTRIBUTING.md
    - docs/audit/28-claim-registry.md

key-decisions:
  - "3.1.0 verdict PASS: latest is 3.1.0, registry shasum matches the stage, D-14 install/check/uninstall exit 0, every new kit file present, unexpected unpacked 0"
  - "The approval and the later 'pass, all good with 3.1.0' are quoted as the maintainer's replies, not as 'Olger stated', because neither ends with a typed name; the registry's _npmUser approver is cited alongside"
  - "Provenance on the npmjs.com page was not reported, so the record says UNKNOWN - verify; the registry entry stays labelled 'Attestations'"

patterns-established:
  - "The final release record has the same fields as the rc records, with the tag-push output and the dist-tag move to latest"

requirements-completed: [DOC-03]

coverage:
  - id: D1
    description: "After approval, the registry shows latest = 3.1.0 with dist.shasum equal to the staged shasum, and its attestations entry recorded as read"
    requirement: DOC-03
    verification:
      - kind: other
        ref: "npm view grugops dist-tags --json -> {latest: 3.1.0, next: 3.1.0-rc.3}; npm view grugops@3.1.0 dist.shasum -> b1fbf86ac67d8059f4799c093b8b81bdb306976a (2026-12-15T12:14Z), all exit 0"
        status: pass
    human_judgment: false
  - id: D2
    description: "The maintainer approved the 3.1.0 stage; no agent approved"
    requirement: DOC-03
    verification:
      - kind: other
        ref: "maintainer reply 'Staged package b668cb2e-... approved and published successfully.'; npm view _npmUser approver oeselgtech; time 3.1.0 2026-12-15T12:13:45.141Z"
        status: pass
    human_judgment: true
    rationale: "Who approved is attested by the maintainer's reply and the registry's own approver field; an agent cannot approve"
  - id: D3
    description: "D-14: the README command from the registry in a fresh scratch git repository with scratch home and empty cache; install, --check, uninstall --claude exit 0; Phase 44 to 47.1 files present"
    requirement: DOC-03
    verification:
      - kind: integration
        ref: "Task 2 verify 1 -> install exit 0, 7 x 'kit has', 'repo has tools/grugops/upstream.js', 6 consultant adapters, check exit 0, uninstall exit 0; overall exit 0"
        status: pass
      - kind: integration
        ref: "Task 2 verify 2 -> added 607, packed 429, unpacked 449; unexpected unpacked: 0; exit 0"
        status: pass
    human_judgment: false
  - id: D4
    description: "CONTRIBUTING.md 3.1.0 record above the rc.3 record with every field and verdict PASS; C-28-091 holds a dated ls-remote line"
    requirement: DOC-03
    verification:
      - kind: unit
        ref: "node scripts/check-claim-anchors.js && npx vitest run --maxWorkers=1 scripts/check-claim-anchors.test.ts (1 file, 57 passed) && record check (missing []) -> exit 0"
        status: pass
    human_judgment: false
  - id: D5
    description: "What the npmjs.com page shows about provenance"
    requirement: DOC-03
    verification:
      - kind: other
        ref: "not reported by the maintainer; recorded as UNKNOWN - verify (46 D-06)"
        status: unknown
    human_judgment: true
    rationale: "Only a human looking at the npmjs.com page can report it; the record does not claim it"

duration: about 1h 10m for Tasks 2 and 3 (12:14Z to 13:23Z), after the maintainer's approval
completed: 2026-12-15
status: complete
---

# Phase 48 Plan 12: Approve, check and record 3.1.0 Summary

**Verdict: PASS. The maintainer approved stage `b668cb2e-8771-4b17-a1b4-b5b869262655` outside the agent session. The registry shows `latest` = `3.1.0` with shasum `b1fbf86a...` matching the stage, the D-14 scratch install from the registry passed, the tarball holds every expected file, and CONTRIBUTING.md now carries the `#### 3.1.0, 2026-12-15` release record. C-28-091 holds the `v3.1.0` tag proof. What the npmjs.com page shows about provenance was not reported and stays `UNKNOWN - verify`.**

## Performance

- **Duration:** about 1h 10m for Tasks 2 and 3 (2026-12-15T12:14Z to 13:23Z); Task 1 was the maintainer's
- **Completed:** 2026-12-15
- **Tasks:** 3 (1 checkpoint:human-action, gate blocking-human; 2 auto)
- **Files modified:** 2

## Task 1: The maintainer approves 3.1.0 (human action, no commit)

- The maintainer's `npm stage list grugops` showed: id `b668cb2e-8771-4b17-a1b4-b5b869262655`, version `3.1.0`, status `staged`, tag `latest`, date staged `2026-12-15T10:40:01.194Z`, staged by "GitHub Actions (trusted automation)", shasum `b1fbf86ac67d8059f4799c093b8b81bdb306976a`, access public. An earlier listing by the orchestrator showed `status: validating`; the approval waited for `staged`.
- His `npm stage approve` inside the session failed with `EOTP`. He approved outside the session and replied, verbatim and in full: "Staged package b668cb2e-8771-4b17-a1b4-b5b869262655 approved and published successfully."
- His reply to the provenance request began "pass, all good with 3.1.0". It does not report what the npmjs.com page shows about provenance, so the record says `UNKNOWN - verify`. Neither reply ends with a typed name; both are quoted as the maintainer's replies.
- The stage id, shasum and tag match the 48-11 release run (run 49508277189, deployment 8564525679).

## Task 2: Registry checks (no repository change)

All run 2026-12-15 from the scratchpad. Log: `/tmp/claude-1000/s/555055097482/scratchpad/v310-registry-reads.log`.

| # | Command | Exit | Output |
|---|---------|------|--------|
| 1 | `npm view grugops dist-tags --json` | 0 | `{"latest": "3.1.0", "next": "3.1.0-rc.3"}` |
| 2 | `npm view grugops versions --json` | 0 | `["0.0.0-stage","3.1.0-rc.0","3.1.0-rc.1","3.1.0-rc.2","3.1.0-rc.3","3.1.0"]` |
| 3 | `npm view grugops@3.1.0 dist.shasum` | 0 | `b1fbf86ac67d8059f4799c093b8b81bdb306976a` (equals the staged shasum) |
| 4 | `npm view grugops@3.1.0 dist.attestations --json` | 0 | `url` `https://registry.npmjs.org/-/npm/v1/attestations/grugops@3.1.0`, `provenance.predicateType` `https://slsa.dev/provenance/v1` |
| 5 | `npm view grugops@3.1.0 dist.integrity` | 0 | `sha512-VCFEzFHVG67lcKePkslr9hMg+Hzq20lWCb6k4HbVxGjAojoqzc+fKTPlqaNH6LF0ppeoab7A0h6+4jhmISdYQg==` |
| 6 | `npm view grugops time --json` | 0 | `3.1.0`: 2026-12-15T12:13:45.141Z |
| 7 | `npm view grugops@3.1.0 _npmUser.approver.name` | 0 | `oeselgtech` |
| 8 | D-14 verify 1: `npx --yes grugops@3.1.0 --claude --yes` from `v310-d14/repo/sub` (scratch HOME and npm cache) | 0 | `install exit 0`; source `npm:grugops@3.1.0`; target the repository top level |
| 9 | kit and repository file check | 0 | `kit has` each of the 7 files (under `home/.grugops/agent-factory/` and `home/.grugops/docs/`); `repo has tools/grugops/upstream.js`; six `grugops-consultant{,-customer,-dynamic,-finance,-regulator,-risk}.md` adapters |
| 10 | `npx --yes grugops@3.1.0 --check` | 0 | `ALL CHECKS PASSED` |
| 11 | `npx --yes grugops@3.1.0 uninstall --claude` | 0 | `== uninstall complete ==` |
| 12 | verify 2: `git fetch -q origin tag v3.1.0` + `npm pack grugops@3.1.0 --dry-run --json` comparison (TMPDIR set to the scratchpad) | 0 | pack id `grugops@3.1.0`, shasum `b1fbf86a...`, 429 entries; added 607, packed 429, unpacked 449; `unexpected unpacked: 0` |

Environment: Node v26.14.0, npm 11.21.3. The npx cache holds `node_modules/grugops/package.json` at `3.1.0`. Scratch outputs: `/tmp/claude-1000/s/555055097482/scratchpad/v310-d14/install.out`, `check.out` and `uninstall.out` in the same directory.

**Verdict: PASS.**

## Task 3: The 3.1.0 record and C-28-091's tag proof

- Further reads for the record (all GETs, 2026-12-15T13:20Z): ci run 49508277056 (tag push) ended `completed/failure` with `test (ubuntu-latest)` and all five `packed-install` jobs `success` and `test (windows-latest)` `failure`; this replaces 48-11's `UNKNOWN - verify` for that run. Run 49498084134 (`main`) is `completed/failure` for the same reason. The `npm-release` environment holds deployment policy 68834987 (`v*`, tag) and no required reviewers; ruleset 28377435 "release tags v*" is `active`. `gh secret list` printed nothing. The registry's `_npmUser` for 3.1.0 is "GitHub Actions" with trusted publisher id `github`. The public attestation bundle's SLSA statement names `.github/workflows/release.yml` at `refs/tags/v3.1.0`, commit `f35dd658...`, run 49508277189 attempt 1 (saved as `/tmp/claude-1000/s/555055097482/scratchpad/att-310.json`).
- `git ls-remote origin refs/tags/v3.1.0` printed `f35dd6582a96e68f1777b69ecbf1e9c9132d44c7	refs/tags/v3.1.0`.
- CONTRIBUTING.md: `#### 3.1.0, 2026-12-15` added directly above `#### 3.1.0-rc.3, 2026-12-15`, with the rc.3 record's fields.
- C-28-091: the sentence "The tag `v3.1.0` is not pushed when this line is written; its existence is `UNKNOWN - verify` ..." is replaced by a `TAG PROOF 2026-12-15 (plan 48-12)` line. The verbatim block is unchanged.
- Checks: `node scripts/check-claim-anchors.js`, `node scripts/check-diff-disposition.js` and `node scripts/check-audit-register.js` each ALL CHECKS PASSED, exit 0; `npx vitest run --maxWorkers=1 scripts/check-claim-anchors.test.ts` 1 file, 57 passed, exit 0; the record check printed `record at 17718 before the rc records at 23375; missing []`, exit 0. On a clean export with the edits (export-gates.sh): vocabulary, banned claims and state paths all exit 0.

## Task Commits

1. **Task 1: The maintainer approves 3.1.0** - no commit (human action)
2. **Task 2: Registry checks and the D-14 scratch install** - no commit (read-only; evidence above)
3. **Task 3: The 3.1.0 release record and C-28-091's tag proof** - `879d306c` (docs)

**Plan metadata:** the docs commit that adds this SUMMARY, STATE.md and ROADMAP.md

## Files Created/Modified

- `CONTRIBUTING.md` - the `#### 3.1.0, 2026-12-15` release record
- `docs/audit/28-claim-registry.md` - C-28-091's tag proof for `v3.1.0`

## Decisions Made

- Verdict PASS (all of Task 2 holds).
- The approval and the later reply are quoted as the maintainer's replies, with the registry's approver field, since neither carries a typed name.
- Provenance on the npmjs.com page is `UNKNOWN - verify`; the registry entry is labelled "Attestations".

## Deviations from Plan

None - plan executed exactly as written. To fill the record's protection, secrets and attestation fields the way the rc.3 record does, the executor read the `npm-release` environment, its deployment policy, ruleset 28377435, `gh secret list`, both ci runs and the public attestation bundle. All are GETs; nothing was changed. The `npm view _npmUser` read dropped the email fields before printing, so no address reached any file.

## Issues Encountered

- `test (windows-latest)` failed on both `ci` push runs on `f35dd658`, as at rc.2 and rc.3. The release gate counts only the ubuntu job. This is a known carry and is recorded in the release record.

## Authentication Gates

The maintainer's in-session `npm stage approve` failed with `EOTP` (Task 1); he approved outside the session. Normal flow for a 2FA approval.

## User Setup Required

None.

## Next Phase Readiness

- DOC-03 is complete: `grugops@3.1.0` installs from `latest` and the release is recorded.
- Open for a human: what the npmjs.com page for `grugops@3.1.0` shows about provenance (`UNKNOWN - verify`), the `npm trust list` settings at the stage, package lockdown, and a live run of the `#v3.1.0` plugin pin.
- `next` still points at `3.1.0-rc.3`; no agent moves dist-tags.

---
*Phase: 48-feature-docs-and-the-3-1-0-release*
*Completed: 2026-12-15*

## Self-Check: PASSED

- FOUND: CONTRIBUTING.md (`#### 3.1.0, 2026-12-15` at line 282, above `#### 3.1.0-rc.3` at line 354)
- FOUND: docs/audit/28-claim-registry.md (C-28-091 TAG PROOF for `refs/tags/v3.1.0`)
- FOUND: commit 879d306c (ancestor of HEAD)
