---
phase: 48-feature-docs-and-the-3-1-0-release
plan: 09
subsystem: release
tags: [release-candidate, npm-stage-approve, registry-install, d-14, claim-registry]

requires:
  - phase: 48-feature-docs-and-the-3-1-0-release
    provides: "stage 8100853a-7a45-4f19-b146-c2e751711d5d of grugops-3.1.0-rc.3.tgz under next, shasum cee3e34ae5d1a43c373b24a31ee5b292c1b96396, release run 49407516678 (48-08)"
provides:
  - "3.1.0-rc.3 published under next after the maintainer's approval; registry dist.shasum equals the staged shasum"
  - "D-14 registry install of 3.1.0-rc.3 in a scratch repository: install, --check and uninstall --claude each exit 0, with the Phase 44 to 47.1 files present"
  - "CONTRIBUTING.md release record `#### 3.1.0-rc.3, 2026-12-15` with verdict PASS"
  - "C-28-091 tag proof for v3.1.0-rc.3 (git ls-remote, 2026-12-15)"
affects: [48-10, 48-11, 48-12]

actuals:
  tokens: 2677
  tasks: 3
  commits: 1
plan_head_before: 337f4e792b6586ea7b98527cc0396b2f2bf2106a
plan_head_after: 02bcf36bcb593af41cedb5570b8b97aa56873de2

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
  - "rc.3 verdict PASS: registry shasum matches the stage, D-14 install/check/uninstall exit 0, every new kit file present, unexpected unpacked 0"
  - "The approval is quoted as the maintainer's reply, not as 'Olger stated', because the reply does not end with his typed name; the registry's _npmUser approver is cited alongside"
  - "WR-21 (trusted-publisher replacement time) stays UNKNOWN - verify in the rc.2 record: no stated time exists"
  - "The attestations bullet is labelled 'Attestations', not 'Provenance'; what the npmjs.com page shows stays UNKNOWN - verify"

patterns-established:
  - "A release record quotes the approval reply verbatim when it carries no typed name, and ties the stage to the version through the shasum match"

requirements-completed: [DOC-03]

coverage:
  - id: D1
    description: "After approval, the registry shows 3.1.0-rc.3 under next with dist.shasum equal to the staged shasum, and its attestations entry recorded as read"
    requirement: DOC-03
    verification:
      - kind: other
        ref: "npm view grugops dist-tags --json -> {latest: 3.1.0-rc.2, next: 3.1.0-rc.3}; npm view grugops@3.1.0-rc.3 dist.shasum -> cee3e34ae5d1a43c373b24a31ee5b292c1b96396 (2026-12-15T07:50:05Z), all exit 0"
        status: pass
    human_judgment: false
  - id: D2
    description: "The maintainer approved the rc.3 stage; no agent approved"
    requirement: DOC-03
    verification:
      - kind: other
        ref: "maintainer reply 'Staged package 8100853a-... approved and published successfully.'; npm view _npmUser approver oeselgtech; time 3.1.0-rc.3 2026-12-15T07:48:53.891Z"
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
        ref: "Task 2 verify 2 -> added 604, packed 429, unpacked 446; unexpected unpacked: 0; exit 0"
        status: pass
    human_judgment: false
  - id: D4
    description: "CONTRIBUTING.md rc.3 record above the rc.2 record with every field and verdict PASS; C-28-091 holds a dated ls-remote line"
    requirement: DOC-03
    verification:
      - kind: unit
        ref: "node scripts/check-claim-anchors.js && npx vitest run --maxWorkers=1 scripts/check-claim-anchors.test.ts scripts/release-workflow.test.ts (2 files, 171 passed) && record check (missing []) -> exit 0"
        status: pass
    human_judgment: false

duration: 4min
completed: 2026-12-15
status: complete
---

**Verdict: PASS.** `3.1.0-rc.3` is published under `next`, its registry `dist.shasum` equals the staged shasum, and the registry install, `--check` and `uninstall --claude` each exit 0 with every new kit file present.

# Phase 48 Plan 09: rc.3 approval, registry check and release record Summary

**The maintainer approved stage `8100853a-7a45-4f19-b146-c2e751711d5d` outside the agent session; the registry shows `3.1.0-rc.3` under `next` with shasum `cee3e34a...` matching the stage, the D-14 scratch install from the registry passed, the tarball holds every expected file, and CONTRIBUTING.md now carries the rc.3 release record with verdict PASS.**

## Performance

- **Duration:** about 4 min for Tasks 2 and 3 (07:50:05Z to 07:53Z, 2026-12-15); Task 1 was the maintainer's
- **Started:** 2026-12-15T07:50:05Z (continuation agent, after Task 1)
- **Completed:** 2026-12-15
- **Tasks:** 3 (1 checkpoint:human-action done by the maintainer, 2 auto)
- **Files modified:** 2

## Task 1: the maintainer's approval (human action, recorded by the orchestrator)

- The first `npm stage list grugops 3.1.0-rc.3` failed with E401 (expired token). The maintainer ran `npm login`; `npm whoami` then printed `oeselgtech`.
- The maintainer's `npm stage list grugops` output: id `8100853a-7a45-4f19-b146-c2e751711d5d`, package name `grugops`, version `3.1.0-rc.3`, status `staged`, tag `next`, date staged 2026-12-14T23:10:15.715Z, staged by "GitHub Actions (trusted automation)", shasum `cee3e34ae5d1a43c373b24a31ee5b292c1b96396`, access `public`. All match 48-08.
- His `npm stage approve` inside the session failed with `EOTP` (no way to answer the one-time-password prompt). He approved outside the session. His reply, verbatim: "Staged package 8100853a-7a45-4f19-b146-c2e751711d5d approved and published successfully." The reply does not end with his typed name, so the record quotes it as given and does not say "Olger stated".
- The registry's own record: `_npmUser` name "GitHub Actions", trusted publisher id `github`, approver `oeselgtech`; `3.1.0-rc.3` published 2026-12-15T07:48:53.891Z.

## Task 2: registry checks (no repository change)

All commands run 2026-12-15 from the scratchpad. Log: `/tmp/claude-1000/s/555055097482/scratchpad/rc3-registry-reads.log`.

| # | Command | Exit | Output |
|---|---------|------|--------|
| 1 | `npm view grugops dist-tags --json` | 0 | `{"latest": "3.1.0-rc.2", "next": "3.1.0-rc.3"}` |
| 2 | `npm view grugops versions --json` | 0 | `["0.0.0-stage","3.1.0-rc.0","3.1.0-rc.1","3.1.0-rc.2","3.1.0-rc.3"]` |
| 3 | `npm view grugops@3.1.0-rc.3 dist.shasum` | 0 | `cee3e34ae5d1a43c373b24a31ee5b292c1b96396` (equals the staged shasum) |
| 4 | `npm view grugops@3.1.0-rc.3 dist.attestations --json` | 0 | `url` `https://registry.npmjs.org/-/npm/v1/attestations/grugops@3.1.0-rc.3`, `provenance.predicateType` `https://slsa.dev/provenance/v1` |
| 5 | `npm view grugops@3.1.0-rc.3 dist.integrity` | 0 | `sha512-LKatlrdTC6/qafEV0XDnf9Y3WBFxr1IJO9KzkMDxv1WeGL7IBfGV3mpWr2FZJU3LtjIWk4pRD85HBTRPxAjUPA==` |
| 6 | `npm view grugops time --json` | 0 | `3.1.0-rc.3`: 2026-12-15T07:48:53.891Z |
| 7 | D-14 verify 1: `npx --yes grugops@3.1.0-rc.3 --claude --yes` from `rc3-d14/repo/sub` (scratch HOME and npm cache) | 0 | `install exit 0`; source `npm:grugops@3.1.0-rc.3`; target the repository top level; `sub/` left empty |
| 8 | kit and repository file check | 0 | `kit has` each of `workflows/19-consult.md`, `workflows/20-upstream-sources.md`, `contracts/upstream.md`, `contracts/build-request.md`, `roles/consultant.md`, `docs/upstream-sources.md`, `docs/consultant.md` (under `home/.grugops/agent-factory/` and `home/.grugops/docs/`); `repo has tools/grugops/upstream.js`; six adapters `grugops-consultant{,-customer,-dynamic,-finance,-regulator,-risk}.md` |
| 9 | `npx --yes grugops@3.1.0-rc.3 --check` | 0 | `ALL CHECKS PASSED` |
| 10 | `npx --yes grugops@3.1.0-rc.3 uninstall --claude` | 0 | `== uninstall complete ==` |
| 11 | verify 2: `git fetch -q origin tag v3.1.0-rc.3` + `npm pack grugops@3.1.0-rc.3 --dry-run --json` comparison (TMPDIR set to the scratchpad) | 0 | added 604, packed 429, unpacked 446; pack id `grugops@3.1.0-rc.3`, shasum `cee3e34a...`, 429 entries; `unexpected unpacked: 0` |

Environment: Node v26.14.0, npm 11.21.3. The npx cache shows `node_modules/grugops/package.json` version `3.1.0-rc.3`. Scratch outputs: `/tmp/claude-1000/s/555055097482/scratchpad/rc3-d14/install.out`, `check.out`, `uninstall.out` in the same directory.

After uninstall the scratch repository keeps `.grugops/` (seeded state, `factory.config.json`, `test-skips.md`), `memory-bank/` and an empty `tools/`; the uninstall output says so on purpose ("grugops owns tools/grugops/ only — the directory itself is left in place").

**Verdict: PASS.**

## Task 3: the release record and the tag proof

- `CONTRIBUTING.md` lines 282 to 346: `#### 3.1.0-rc.3, 2026-12-15`, directly above `#### 3.1.0-rc.2, 2026-12-02` (line 348). Fields: commit and tag with the maintainer's push replies ("1. pushed", "tag pushed") and the actor account; trusted publisher (`npm trust list` not read, `UNKNOWN - verify`); protection settings read 2026-12-15T07:51Z (policy 68834987 `v*` tag, ruleset 28377435 active); both CI run URLs with job conclusions; the release run, the `ci-passed` PASS line and the stage; deployment 8551659215; the approval as replied and the shasum tie; dist-tags and versions; attestations as read, with the SLSA statement's workflow, ref, commit and run; npmjs.com provenance `UNKNOWN - verify`; package lockdown not re-confirmed, `UNKNOWN - verify`; `gh secret list` empty; the D-14 commands and exit codes; plugin pin not run live; log notices; `Verdict: PASS.`
- WR-21: 48-07-SUMMARY.md records no stated time ("you can check time from npmjs.com"), and none was given in Task 1. The rc.2 record's `UNKNOWN - verify` sentence is unchanged.
- C-28-091 (docs/audit/28-claim-registry.md line 1534, the single mechanism line): the sentence "The tag `v3.1.0-rc.3` is not pushed when this line is written; its existence is `UNKNOWN - verify` until plan 48-08 reads ..." is replaced with "TAG PROOF 2026-12-15 (plan 48-09): `git ls-remote origin refs/tags/v3.1.0-rc.3` printed `b83fccdf04c8592d631292717182333357684029 refs/tags/v3.1.0-rc.3` (tab-separated), the bump commit the release run of plan 48-08 built." Read at 2026-12-15T07:50:42Z, exit 0. The verbatim block is unchanged.
- Checks: `node scripts/check-claim-anchors.js` ALL CHECKS PASSED; `node scripts/check-diff-disposition.js` ALL CHECKS PASSED; `node scripts/check-audit-register.js` ALL CHECKS PASSED; `npx vitest run --maxWorkers=1 scripts/check-claim-anchors.test.ts scripts/release-workflow.test.ts` 2 files, 171 passed; the record check printed `missing []`, exit 0. On a clean export with the edits (export-gates.sh): vocabulary, banned claims and state paths all exit 0.

## Task Commits

1. **Task 1: The maintainer approves the rc.3 stage** - no commit (human action)
2. **Task 2: Registry checks and the D-14 scratch install** - no commit (read-only; evidence above)
3. **Task 3: The rc.3 release record and C-28-091's tag proof** - `02bcf36b` (docs)

**Plan metadata:** the docs commit that adds this SUMMARY, STATE.md and ROADMAP.md

## Files Created/Modified

- `CONTRIBUTING.md` - the `#### 3.1.0-rc.3, 2026-12-15` release record
- `docs/audit/28-claim-registry.md` - C-28-091 mechanism: dated tag proof for `v3.1.0-rc.3`

## Decisions Made

- Verdict PASS (all of Task 2 holds).
- The approval is quoted as the maintainer's reply plus the registry's approver field, since the reply carries no typed name.
- WR-21 left as `UNKNOWN - verify`.
- The bullet on the attestations entry is labelled "Attestations", and provenance on the npmjs.com page stays `UNKNOWN - verify`.

## Deviations from Plan

None in substance. Two small additions, both read-only:

- The second verify command's `mktemp -d` ran with `TMPDIR` set to the scratchpad, so no temp file landed in `/tmp` outside it (the orchestrator's instruction).
- To fill the record's protection, secrets and attestation fields the way the rc.2 record does, the executor read the `npm-release` environment, its deployment policies, ruleset 28377435, `gh secret list`, the run actors and the public attestation bundle. All are GETs; nothing was changed.

## Issues Encountered

- Both `ci` push runs on `b83fccdf` ended `completed/failure` because `test (windows-latest)` failed, as at rc.2; the release gate counts only the ubuntu job, and every `packed-install` job passed. Recorded in the release record.

## Authentication Gates

- Task 1: the maintainer's npm token had expired (E401); he ran `npm login`. `npm stage approve` needs a one-time password, which the agent session could not answer (EOTP), so he approved outside the session. Normal flow, handled by the human.

## User Setup Required

None.

## Next Phase Readiness

- PASS lets plan 48-10 (the 3.1.0 bump) start.
- `latest` still points at `3.1.0-rc.2`; plans 48-11/12 make 3.1.0 `latest`. No agent moved it.
- C-28-004, C-28-005 and C-28-092 still say "the rc.3 registry install is plan 48-09's"; that install has now passed. The next re-measure (48-10) may cite this record.

---
*Phase: 48-feature-docs-and-the-3-1-0-release*
*Completed: 2026-12-15*

## Self-Check: PASSED

- FOUND: CONTRIBUTING.md (`#### 3.1.0-rc.3, 2026-12-15` at line 282, above rc.2 at 348)
- FOUND: docs/audit/28-claim-registry.md (`TAG PROOF 2026-12-15 (plan 48-09)` in C-28-091)
- FOUND commit: 02bcf36b (ancestor of HEAD)
- Commit count measured from the ledger: `git rev-list --count 337f4e79..HEAD` = 1
