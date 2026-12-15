# Phase 46 deferred items

Out-of-scope discoveries logged during execution. Not fixed by the plan that found them.

## Found during 46-01

- **`install/installer-fs-census.test.ts` fails on Node 26.12.1** (pre-existing, not caused by 46-01):
  the case "every node:fs export whose name may mark a content read is classified, two-sided, in
  CONTENT_READER or NOT_CONTENT_READER" reports `UNCLASSIFIED node:fs export openAsBlobSync`. Node 26
  added `fs.openAsBlobSync`; the census lists the live `node:fs` exports, so the new export has no
  classification yet. Measured 2026-11-28: the case fails the same way with
  `install/package-manifest.test.ts` moved aside. Remedy (for a later plan): read what
  `openAsBlobSync` does and add it to CONTENT_READER (it opens a file's bytes as a Blob) with its reason.
  status: acknowledged
