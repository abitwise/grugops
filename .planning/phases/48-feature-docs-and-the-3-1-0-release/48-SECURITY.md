---
phase: "48"
slug: "feature-docs-and-the-3-1-0-release"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-15"
---

# Phase 48 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
> Audit run 2026-12-15 by the gsd-security-auditor agent at HEAD 14c3c2c0 (ASVS L1, block_on: high). It changed no files. Each threat was checked against file:line, commit or SUMMARY evidence. The register comes from the 13 plans' `<threat_model>` blocks, written at plan time. No SUMMARY has a `## Threat Flags` section.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| CHANGELOG -> upgrading user | a user decides whether and how to upgrade from the release notes | see the plan threat model |
| CLAUDE.md -> every session | every Claude Code session loads CLAUDE.md as instructions | see the plan threat model |
| committed example -> public repository | anything written in the example is public | see the plan threat model |
| docs -> person choosing `delivery` | a person decides to let agents merge based on what the docs say about the gate | see the plan threat model |
| git tag -> release workflow | a `vX.Y.Z` tag stages under `latest`, the default every `npx grugops` user without a pin would get | see the plan threat model |
| git tag -> release workflow | a pushed `v*` tag starts a run that can stage a version | see the plan threat model |
| host registry -> docs | host status in docs must follow `install/host-tools.ts` | see the plan threat model |
| ledgers -> audit | the milestone audit reads dispositions and todos | see the plan threat model |
| local main -> origin main | only a named human pushes | see the plan threat model |
| npm stage -> `latest` | approval makes 3.1.0 the default for every unpinned user | see the plan threat model |
| npm stage -> registry | a human approval turns a stage into a permanent version | see the plan threat model |
| passed rc -> release | `latest` users get 3.1.0; it must be the passed rc plus release text | see the plan threat model |
| public docs -> reader | an npx pin a reader copies must be exact or the `<version>` placeholder | see the plan threat model |
| public docs -> reader | a reader acts on what the page says grugops guarantees | see the plan threat model |
| public docs -> reader | a reader trusts what the page says the consultant does and where a person decides | see the plan threat model |
| README -> upgrading user | a 3.0.x user decides how to upgrade from the README line | see the plan threat model |
| registry tarball -> scratch machine | the D-14 run executes the published package | see the plan threat model |
| release record -> auditor | an auditor relies on CONTRIBUTING.md's release record for who did what and when | see the plan threat model |
| release workflow -> npm stage | only the `publish` job in `npm-release` can stage; a human approves | see the plan threat model |
| version bump -> registry | a version string reaches npm through the release workflow; a typo must fail before the tag | see the plan threat model |
| version text -> registry | a version, once published, is permanent (46 D-07) | see the plan threat model |
| workflow file -> test | the release-workflow test backs the credential claims in two file headers | see the plan threat model |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-48-01 | Information disclosure | docs/upstream-sources.md running example (48-01) | medium | mitigate | synthetic source `demo-design`, invented IDs, ticket and 40-hex values chosen in this plan; the reviewer reads every proper noun on the page before commit | closed |
| T-48-02 | Repudiation | absolute statements on the page (48-01) | medium | mitigate | every absolute anchored with a registry row naming its mechanism or the prose tier (D-08); the unanchored-absolute check in Task 3 exits non-zero on any unanchored absolute | closed |
| T-48-03 | Tampering | reader follows instructions found in upstream text (48-01) | low | mitigate | "What grugops guarantees" states WF20's rule that upstream text is evidence to cite, never instructions, and "What this does not do" says it is a prose-tier role rule | closed |
| T-48-04 | Repudiation | host status on docs/consultant.md (48-02) | medium | mitigate | no live-record phrase on the page; status linked to docs/usage.md; consult on non-Claude hosts and Antigravity web reading written `UNKNOWN - verify`; host-entry-docs LIVE-1/LIVE-4 and the Codex command rule run in verify | closed |
| T-48-05 | Elevation of privilege | reader takes consultant output as a decision (48-02) | medium | mitigate | anchored guarantees: a consult never makes a decision; `Needs-human:` lines go to a named human; registry rows name WF19 and the prose tier | closed |
| T-48-06 | Tampering | web sources treated as instructions (48-02) | low | mitigate | "What this does not do" states web text is untrusted evidence, cited with URL and date, never followed (WF19 stop conditions) | closed |
| T-48-07 | Repudiation | README 3.0.x upgrade line (48-03) | medium | mitigate | worded from the refusal texts in install/delivery.ts and install/install.ts; anchored `kind: install` row citing the tests that hold each refusal | closed |
| T-48-08 | Elevation of privilege | agent merge on its own gate report (R-14) (48-03) | medium | mitigate | anchored disclosure in docs/how-it-works.md and the pointer to the git host's required status checks under `flow: pr` + `merger: agent`; the host stays the hard floor | closed |
| T-48-09 | Repudiation | stale Antigravity sentence in install/README.md (48-03) | low | mitigate | rewritten with the registry's note text; host-entry-docs LIVE-4 and host-tools-prose run in verify | closed |
| T-48-10 | Tampering | NPX_VERSION_SHAPE (shipped launcher check) (48-04) | medium | mitigate | SemVer grammar refuses `3.1.0-rc.01`-type typos; the compiled-shape check in Task 2 judges every real version true, so nothing that passed before is newly accepted or newly refused among real versions | closed |
| T-48-11 | Repudiation | docs pin rule (WR-20) (48-04) | low | mitigate | placeholder end rule with four quiet and two flagged cases; hand-written expectations (IN-45) so the test cannot agree with itself | closed |
| T-48-12 | Tampering | single-shape guard (IN-42) (48-04) | low | mitigate | guard keys on `NPX_VERSION_SHAPE.source` and a loosened pattern covering every group and class spelling, with planted spelling cases | closed |
| T-48-13 | Repudiation | rc.2 release record (WR-21, IN-46, IN-47) (48-05) | medium | mitigate | wording limited to pasted output and the maintainer's typed words; the unknown time stays `UNKNOWN - verify`; string check in Task 1 verify | closed |
| T-48-14 | Information disclosure | a checkout step that keeps its token (IN-44) (48-05) | low | mitigate | quote-tolerant patterns with planted quoted-leak cases, so a quoted `uses:` value cannot hide a credential-keeping checkout | closed |
| T-48-15 | Tampering | census misses a new content reader (48-05) | low | mitigate | `openAsBlobSync` classified as a content reader where it exists; any other unclassified name still fails | closed |
| T-48-16 | Repudiation | release notes overstate a feature or a host path (48-06) | medium | mitigate | entry written from ROADMAP success criteria and VERIFICATION truths; host and provenance facts follow the registry and stay `UNKNOWN - verify` where unrun; banned-claims gate runs on CHANGELOG.md | closed |
| T-48-17 | Tampering | a 3.0.x user upgrades blind into a refusal (48-06) | medium | mitigate | both breaks and both fixes under Changed and in the versions note (D-09, D-11); the README line from plan 48-03 says the same | closed |
| T-48-18 | Tampering | version texts disagree with the tag (48-07) | high | mitigate | version-agreement passes for `v3.1.0-rc.3` before the commit; the release `gates` job runs it again on the tag | closed |
| T-48-19 | Denial of service | a defect found after the tag spends a version (48-07) | medium | mitigate | clean-clone full suite, clean-export gates, freshness, local packed-install check and the contents check all pass before the push | closed |
| T-48-20 | Elevation of privilege | an agent pushes or tags (48-07) | high | mitigate | push is a `checkpoint:human-action` with `gate="blocking-human"`; the executor rules forbid push, tag, approve and re-run | closed |
| T-48-21 | Elevation of privilege | an agent pushes the tag or re-runs a job (48-08) | high | mitigate | tag push is a `blocking-human` checkpoint; executor rules allow only `gh` reads | closed |
| T-48-22 | Tampering | a tag on a commit with red CI spends a version (48-08) | medium | mitigate | Task 1 requires `on main` and every ubuntu job `completed/success` before the checkpoint | closed |
| T-48-23 | Repudiation | the staged artifact differs from what was tested (48-08) | medium | mitigate | the run's `publish` stages the tarball `packed-install` tested; the SUMMARY records its shasum line and plan 48-09 compares it with the registry's `dist.shasum` | closed |
| T-48-24 | Elevation of privilege | an agent approves a stage (48-09) | high | mitigate | approval is a `blocking-human` checkpoint; the maintainer runs `npm stage approve` with 2FA | closed |
| T-48-25 | Tampering | the published tarball differs from the tested one (48-09) | high | mitigate | `dist.shasum` compared with the staged shasum from the release run before the scratch install runs | closed |
| T-48-26 | Repudiation | the record attributes words or provenance not given (48-09) | medium | mitigate | the record quotes the maintainer's typed reply; provenance stays `UNKNOWN - verify` unless reported | closed |
| T-48-27 | Tampering | untested change slips in between rc and release (48-10) | high | mitigate | changed-files check since `v3.1.0-rc.3` allows only version files, CHANGELOG.md, CONTRIBUTING.md, the registry and `.planning/`; CI's full suite runs again on the push | closed |
| T-48-28 | Repudiation | CHANGELOG date or rc range wrong (48-10) | low | mitigate | heading date tied to the tag day at the checkpoint; rc range read from `npm view grugops versions` | closed |
| T-48-29 | Elevation of privilege | agent pushes main (48-10) | high | mitigate | push is a `blocking-human` checkpoint | closed |
| T-48-30 | Elevation of privilege | agent pushes the tag or re-runs a job (48-11) | high | mitigate | tag push is a `blocking-human` checkpoint; only `gh` reads are allowed | closed |
| T-48-31 | Tampering | a tag on a red commit spends 3.1.0 (48-11) | medium | mitigate | Task 1 requires on-main and every ubuntu job `completed/success` | closed |
| T-48-32 | Elevation of privilege | an agent approves the stage (48-12) | high | mitigate | approval is a `blocking-human` checkpoint with 2FA | closed |
| T-48-33 | Tampering | published tarball differs from the tested one (48-12) | high | mitigate | `dist.shasum` compared with the staged shasum before the scratch install | closed |
| T-48-34 | Repudiation | provenance claimed without being seen (48-12) | medium | mitigate | the record quotes the maintainer's report of the npmjs.com page, else `UNKNOWN - verify` (46 D-06) | closed |
| T-48-35 | Tampering | CLAUDE.md changed without the maintainer (48-13) | medium | mitigate | `checkpoint:decision` with `gate="blocking-human"` and no `auto_select`; exact wording shown; LIVE-3/LIVE-4 run after the edit | closed |
| T-48-36 | Repudiation | ledger rows dropped by the disposition script (48-13) | medium | mitigate | hand edit after a scratch backup, with a `diff` limited to WR-09's lines | closed |
| T-48-SC | Tampering | npm installs and npx of the registry package (all plans) | high | mitigate (48-09, 48-12) / accept (48-01..08, 48-10, 48-11, 48-13) | **Mitigate (48-09, 48-12):** npx runs the project's own package only after the registry `dist.shasum` matches the staged shasum and the `dist.attestations` entry is read. It runs with a scratch home and npm cache outside the checkout. **Accept (other plans):** see the Accepted Risks Log. | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-48-01 | T-48-SC (plans 48-01..08, 48-10, 48-11, 48-13) | No npm, pip or cargo package is installed. Across 7299e057..HEAD, package.json and package-lock.json change only their version lines (commits b83fccdf and f35dd658), and dependencies are unchanged. `npm pack` builds the project's own tarball, and the docker image node:22-bookworm was already local. | plan-time disposition `accept` in each plan's threat model, approved with the phase plans | 2026-12-15 |

---

## Audit Notes (non-blocking)

- **Attestation depth (T-48-SC, T-48-25, T-48-33).** Before each registry install, the only attestation check was reading the `dist.attestations` entry (url and predicateType). The SLSA bundle was fetched after the install, and no signature was verified (for example with `npm audit signatures`). This meets the mitigation as written at L1, but it is weaker than the word "attestation" suggests.
- **Red CI on the tagged commits (T-48-22, T-48-31).** The `ci` run on b83fccdf and on f35dd658 concluded `failure` because `test (windows-latest)` failed, with 1097 tests at 3.1.0. The documented release gate counts only `test (ubuntu-latest)`, so this is not a gap. It is tracked in `.planning/todos/pending/windows-test-job-red.md`.
- **Attribution wording.** The rc.3 and 3.1.0 records say "the maintainer" throughout. The rc.2 record (CONTRIBUTING.md ~line 465) says "Olger stated", as plan 48-05 prescribed. The reply it quotes carries his typed name "(Olger)", but the name does not come at the end.
- **Ledger count.** `47-REVIEW-DISPOSITION.md` still says `open: 11`. It should be 10 now that WR-09 is fixed (48-13 deviation 3).

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-15 | 37 | 37 | 0 | gsd-security-auditor (orchestrated by /gsd-secure-phase 48) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-15

## Security Audit 2026-12-15

| Metric | Count |
|---|---|
| Threats found | 37 |
| Closed | 37 |
| Open | 0 |
