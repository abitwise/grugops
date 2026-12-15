---
created: 2026-12-02T13:30:00Z
title: Fix Phase 46 deferred review findings WR-20, WR-21, IN-45 to IN-47
area: release
severity: minor
files:
  - scripts/install-docs.test.ts
  - scripts/version-agreement.test.ts
  - CONTRIBUTING.md
---

Deferred by the maintainer on 2026-12-02 ("close it") to stop the Phase 46 review/verify loop. Details and suggested fixes are in `.planning/phases/46-one-command-install-and-install-migrate-docs/46-REVIEW.md` (review of quick task 261202-hv5).

- WR-20: `inexactPinFindings` (scripts/install-docs.test.ts:84-91) now flags the `<version>` placeholder when punctuation or markup follows it (`npx grugops@<version>.`, `**...<version>**`, `<code>...</code>`, `<version>, then`). Fails closed. Suggested: `PLACEHOLDER_PIN_RE = /^<version>(?:$|\.$|[^0-9A-Za-z.+-])/` plus tests.
- WR-21: the CONTRIBUTING.md 3.1.0-rc.2 record (around lines 290, 416, 451) says step 4 (trusted publisher requires `npm-release`) was done before the tag. No maintainer statement gives the time. Ask the maintainer; otherwise write `UNKNOWN - verify`.
- IN-45: the WR-17 table test computes its expected docs-rule result with the rule's own expression, so it cannot fail; the test title at scripts/version-agreement.test.ts:174 claims agreement where the docs rule is quiet.
- IN-46: the approval line (CONTRIBUTING.md:325-327) ties stage id `c91857e5...` to Olger's statement, which named only the version. Say it was the only stage for 3.1.0-rc.2.
- IN-47: step 3 was done before step 1's tag rule and step 2, against "in the order below"; the record does not say so.

Also open from the earlier rounds (deferred): IN-40 to IN-44; IN-43 (`NPX_VERSION_SHAPE` accepts a trailing `.`) is the one with behavior. And: `install/installer-fs-census.test.ts` fails on Node 26 because `openAsBlobSync` is an unclassified `node:fs` export.

## Closed by phase 48

Closed on 2026-12-15 by plan 48-13. Each item names the plan and commit that fixed it.

- WR-20 and IN-45: plan 48-04, commit `e392e5fe` (IN-45's table row updated in `1e079db4`).
- IN-43 and IN-42: plan 48-04, commit `1e079db4`.
- IN-40: plan 48-04, commit `1f23c82a`.
- IN-41: plan 48-07, commit `b83fccdf` (the rc.3 RE-MEASURED lines), then plan 48-10, commit `f35dd658` (the 3.1.0 RE-MEASURED lines).
- WR-21, IN-46 and IN-47: plan 48-05, commit `a112eb28`. WR-21 is fixed in the `UNKNOWN - verify` form: no stated time for the trusted-publisher replacement exists (plans 48-07 and 48-09 asked and found none), so the rc.2 record leaves that order as `UNKNOWN - verify`.
- IN-44 and the Node 26 census (`openAsBlobSync`): plan 48-05, commit `3a6f60a4`.
