---
status: complete
phase: 48-feature-docs-and-the-3-1-0-release
source: [48-VERIFICATION.md]
started: 2026-12-15T14:41:11Z
updated: 2026-12-15T15:22:41.133Z
---

## Current Test

[testing complete]

## Tests

### 1. Confirm who ran `git tag v3.1.0 f35dd658...` and `git push origin v3.1.0`
expected: The maintainer typed both commands himself (for example through the session's direct-shell input), so the plan prohibition 'MUST NOT push a tag' and the Who-does-what rule held; or, if an agent ran them on his instruction, record the deviation next to the 3.1.0 PASS verdict
result: pass
source: transcript evidence, checked by the agent (2026-12-15)
note: "Session f7c21a38-6039-40d4-9bdc-61cdc10598ec (the /gsd-execute-phase 48 session) records both commands as `<bash-input>` user entries, which is the `!` direct-shell prefix only the maintainer can type: `git tag v3.1.0 f35dd6582a96e68f1777b69ecbf1e9c9132d44c7` at 2026-12-15T09:29:38Z and `git push origin v3.1.0` at 09:29:49Z. The agent had asked him to run them (`run ! git push origin v3.1.0`). A scan of every assistant Bash tool call in that session finds no `git tag v...` or tag push. The push output reads `Bypassed rule violations for refs/tags/v3.1.0: Cannot create ref due to creations being restricted`, so ruleset 28377435 held and the maintainer's own bypass let the tag through. The prohibition 'MUST NOT push a tag' held; WR-05 is answered and no deviation needs recording."

### 2. Accept, or close, the four items left `UNKNOWN - verify` by design (D-06)
expected: A person records either acceptance or a later check of: the provenance panel on the npmjs.com page for grugops@3.1.0, the trusted-publisher settings (`npm trust list` needs a one-time password), package lockdown, and a live run of `/plugin marketplace add abitwise/grugops#v3.1.0`
result: pass
progress: |
  Checked on 2026-12-15 by the agent and the maintainer:
  - Live marketplace add: CLOSED. On Claude Code 2.1.347 with an isolated CLAUDE_CONFIG_DIR in the scratchpad, `claude plugin marketplace add 'abitwise/grugops#v3.1.0'` exited 0 (clone at ref v3.1.0, HEAD f35dd6582a96e68f1777b69ecbf1e9c9132d44c7, `git describe --exact-match` = v3.1.0), and `claude plugin install grugops@grugops` exited 0. `claude plugin list` showed grugops@grugops Version 3.1.0, enabled, with the skills gate, grugops, map, plan, release, ticket and uat. This used the CLI form of the command, not the `/plugin` slash command inside a session. The probe directory was removed afterwards.
  - Provenance panel on npmjs.com: CLOSED by the maintainer on 2026-12-15. His reply: "I see the badge green and Built and signed on GitHub Actions". (A headless browser had got HTTP 403 and a bot-check page; the registry also carries a SLSA v1 provenance attestation, 48-VERIFICATION.)
  - Trusted-publisher settings: CLOSED by the maintainer on 2026-12-15. He pasted the `npm trust list` result: type github, id fca762cc-d62b-4b21-8b69-ed244813901d, file release.yml, repository abitwise/grugops, environment npm-release, permissions "stage publish". This agrees with the registry (`_npmUser` "GitHub Actions", trusted publisher id `github`; stage "staged by GitHub Actions (trusted automation)"; `gh secret list` empty, 48-12).
  - Package lockdown (publishing access): CLOSED by the maintainer on 2026-12-15. He reported the npmjs.com setting as "Require two-factor authentication and disallow bypass 2fa tokens (recommended)", the strictest option npm offers and the setting the 2026-12-02 UAT already matched to D-05's "disallow tokens".
  All four D-06 items are now checked; none is left `UNKNOWN - verify`.

## Summary

total: 2
passed: 2
issues: 0
pending: 0
skipped: 0
blocked: 0

## Gaps
