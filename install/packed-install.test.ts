// install/packed-install.test.ts — the packed-tarball round trip in the vitest suite (phase 46, plan
// 46-04; INST-01, INST-02).
//
// It packs this tree with `npm pack`, then runs scripts/packed-install-check.js against the tarball:
// npx installs all six agents through the `grugops` bin, `--check` passes, and `uninstall` fetched
// into a second, empty npm cache restores the user's CLAUDE.md. The round-trip logic lives once, in
// that script, so this wrapper and the CI packed-install job (plan 46-06) run the same check.
//
// Skipped on win32: the windows-latest packed-install job runs this check (plan 46-06).

import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { REPO_ROOT } from "./installer-paths.test-support.js";

const WIN = process.platform === "win32";
if (WIN) {
  process.stdout.write("SKIP install/packed-install.test.ts: the windows-latest packed-install job runs this check (plan 46-06)\n");
}

describe.skipIf(WIN)("packed install (npm pack, then npx through the grugops bin)", () => {
  let scratch = "";
  let tarball = "";

  beforeAll(() => {
    scratch = mkdtempSync(join(tmpdir(), "grugops-pack-"));
    const r = spawnSync("npm", ["pack", "--json", "--pack-destination", scratch], {
      cwd: REPO_ROOT,
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
    });
    expect(r.status, `npm pack failed: ${r.stderr}`).toBe(0);
    const report = JSON.parse(r.stdout) as Array<{ filename: string }>;
    expect(report.length).toBe(1);
    tarball = join(scratch, report[0].filename);
  }, 120_000);

  afterAll(() => {
    if (scratch !== "") rmSync(scratch, { recursive: true, force: true });
  });

  it("installs all six agents, passes --check, and uninstalls from an empty cache", () => {
    const r = spawnSync(process.execPath, [join(REPO_ROOT, "scripts", "packed-install-check.js"), "--tarball", tarball], {
      cwd: REPO_ROOT,
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
    });
    const out = `${r.stdout}${r.stderr}`;
    expect(out, out).toContain("== packed install check: PASS ==");
    expect(r.status, out).toBe(0);
  }, 170_000);
});
