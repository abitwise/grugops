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
