# Phase 46 — API Coverage

> Full coverage by default. Opt-outs are explicit, reasoned decisions.

Phase 46 calls two outside services, both only from the release workflow (`.github/workflows/release.yml`), never from the installer or anything a host machine runs:

- **GitHub REST API (Actions)**, from `scripts/release-ci-gate.ts`: the release job's CI gate reads whether the `ci.yml` push run on the tagged commit passed its `test (ubuntu-latest)` job.
- **npm registry**, through the npm CLI (11.15.0 or later) in the `publish` job: trusted publishing (OIDC) and staged publishing.

The installer, the launcher and the published package open no socket (INST-06: no runtime dependencies, no lifecycle scripts). The rows below are the surface those two integrations could use, and which part this phase uses.

| capability | decision | reason |
|---|---|---|
| github.actions.list-workflow-runs (by workflow file, `head_sha`, `event=push`) | INTEGRATE | |
| github.actions.list-jobs-for-run (`filter=latest`) | INTEGRATE | |
| github.checks.list-check-runs-for-ref | OPT-OUT | the gate trusts one named job of one named workflow on push, not every check on the commit; a check run from another workflow or app must not satisfy it |
| github.statuses.combined-status-for-ref | OPT-OUT | same reason: commit statuses can be set by any integration and do not name the ci.yml push run |
| github.actions.rerun-or-dispatch-workflow | OPT-OUT | the gate only reads; it never starts, re-runs or cancels a run (a failed or missing CI run fails the release, D-07) |
| github.pagination (Link headers past 100 items) | OPT-OUT | one page of 100 runs or jobs for a single commit is the bound the gate reads (`PER_PAGE = 100`) |
| npm.trusted-publishing (OIDC token exchange) | INTEGRATE | |
| npm.stage-publish (`npm stage publish`, dist-tag `next` or `latest`) | INTEGRATE | |
| npm.provenance | INTEGRATE | produced by trusted publishing; whether it survives staging is `UNKNOWN - verify` and recorded, never claimed (D-06) |
| npm.stage-approve | OPT-OUT | a named human runs it with 2FA; no agent or workflow approves a staged version (D-03) |
| npm.token-publish (`NPM_TOKEN`, `npm publish`) | OPT-OUT | strict lockdown: no token exists anywhere, and the package refuses tokens (D-05); rc.0 was the only hand publish (D-01) |
| npm.dist-tag-edit (`npm dist-tag add/rm`) | OPT-OUT | dist-tag is chosen from the tag shape at publish time (D-03); moving tags afterwards is a human act |
| npm.unpublish-or-deprecate | OPT-OUT | versions are permanent and never reused; a bad version is replaced by the next number (D-07) |
| npm.trust-config (`npm trust` setup) | OPT-OUT | human-only setup steps written in CONTRIBUTING.md; no agent can do them (D-05) |
