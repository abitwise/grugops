// install/packed-install.test.ts — the packed-tarball round trip in the vitest suite (phase 46, plans
// 46-04 and 46-05; INST-01, INST-02, INST-05).
//
// It packs this tree with `npm pack`, then runs scripts/packed-install-check.js against the tarball:
// through the `grugops` bin, npx previews and installs all six agents, installs again with no byte
// changed, passes `--check`, `--update` and `--migrate`, builds the same kit home and repository as a
// checkout install, previews the uninstall, and `uninstall` fetched into a second, empty npm cache
// leaves what a checkout uninstall leaves. No step prints an npm cache path. The round-trip logic
// lives once, in that script, so this wrapper and the CI packed-install job (plan 46-06) run the same
// check.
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

  it("previews, installs twice, checks, updates, migrates, matches a checkout install, and uninstalls from an empty cache", () => {
    const r = spawnSync(process.execPath, [join(REPO_ROOT, "scripts", "packed-install-check.js"), "--tarball", tarball], {
      cwd: REPO_ROOT,
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
    });
    const out = `${r.stdout}${r.stderr}`;
    expect(out, out).toContain("== packed install check: PASS ==");
    expect(r.status, out).toBe(0);
    // Plan 46-05: the tarball preflight and the nine steps each print one PASS line, in order.
    const steps = out.split("\n").filter((l) => l.startsWith("PASS ")).map((l) => l.slice(5).split(" ")[0]);
    expect(steps).toEqual(["tarball", "dry-run", "install", "reinstall", "check", "update", "migrate", "twin", "uninstall-dry-run", "uninstall"]);
  }, 170_000);
});
