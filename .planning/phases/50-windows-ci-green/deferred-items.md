# Phase 50 deferred items

## From plan 50-04

- **Node 22 `cpSync` directory copy and non-ASCII paths on Windows (out of scope for 50-04).** Node 22's C++
  directory copy (`src/node_file.cc` `CpSyncCopyDir`, v22.24.0) passes the source and destination to
  `std::filesystem` as narrow strings. Windows reads them in the ANSI code page, so a path that holds a letter
  outside ASCII lands under another name. Plan 50-04 moved the kit copy in `install/install.ts` (copyKit) onto
  Node's JS walk with a copy-everything `filter`. Two other recursive `cpSync` calls with no filter remain. Neither
  had a red in phase 50:
  - `install/install.ts` renderAdaptersInMirror (`GENERATOR_KIT_SOURCES`, source under `GRUGOPS_SRC`): a kit
    checkout whose path holds a non-ASCII letter would mirror wrongly on Windows. `UNKNOWN - verify` on a live
    Windows host.
  - `scripts/adapters-freshness.ts` (dev and CI only, checkout paths).

## Plan 50-08

- The marker reader's reason text (install/user-file.ts componentState, through install-marker.ts markerUnusableText)
  names the component path it read in the host's native spelling, so on Windows a doctor FAIL line over a linked
  `.grugops` names `C:\...\.grugops` inside the parentheses while its subject, since W50-T211, is spelled with `/`.
  Cosmetic: the line still names the right path and its remedy. Out of the plan's scope (no test reads that spelling);
  a later spelling pass may route the reader's paths through canonicalPathSpelling.

## Plan 50-10

- **Print-and-return skips outside the files plans 50-03 and 50-07 to 50-10 triaged (out of scope for 50-10).**
  Every plan of this phase found cases that print a platform-shape skip row and return, which counts as a pass and
  so never shows in `## Windows-only skips by name`. A crude scan at 8d9982cf (a `console.warn` or `console.log`
  within three lines before a `return`) still matches in test files no 50-0x plan owned, among them
  install/installer-special-files.test.ts (6), scripts/frontmatter.test.ts (14), install/ledger.test.ts (2),
  scripts/claim.test.ts (2), and one each in install/canonical-path, host-entries, installer-kit-home, record-truth
  and target-rules, scripts/adapters-freshness, check-nul-bytes, check-platform-shapes and
  nonblocking-reader-parity. (The same scan also matches in owned files that their plans read: agents-record,
  closing-claims, installer-cross-version, installer-prune and context-io.) Many matches may be ordinary output and not
  a skip; none was read here. `UNKNOWN - verify` which of them are silent skips on Windows. A later pass would read
  each and give the silent ones a W50 id and `ctx.skip`, as plans 50-07 to 50-10 did.
