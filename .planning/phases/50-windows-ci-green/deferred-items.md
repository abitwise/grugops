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
