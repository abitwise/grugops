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
// Skipped on win32: the windows-latest packed-install job runs this check (plan 46-06). W50-T100 (Phase 50): this file is
// one wrapper over scripts/packed-install-check.js, and ci.yml's `packed-install / install (windows-latest)` job runs
// that same script on the tarball users get on every push (for example job 157117321942 of ci run 50899743548, success).
// Running it here too would run the same round trip a second time on Windows; the wrapper spawns `npm` by name, which on
// Windows is npm.cmd and needs a shell. Not a capability skip: the check runs on windows-latest, in its own job.

import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { REPO_ROOT } from "./installer-paths.test-support.js";

const WIN = process.platform === "win32";
/**
 * The round-trip test's timeout (review IN-12): ten child runs of STEP_TIMEOUT_MS (150_000) in
 * scripts/packed-install-check.ts, plus one minute. spawnSync blocks the worker, so vitest can report a timeout only
 * after the child returns; this is a ceiling for a slow but passing run, not a wait. The guard below derives the
 * budget from the check script, so a new step or a new limit fails there instead of making this test flaky.
 */
const PACKED_TEST_TIMEOUT_MS = 1_560_000;
if (WIN) {
  process.stdout.write("W50-T100: SKIP install/packed-install.test.ts: the windows-latest packed-install job runs this check (plan 46-06)\n");
}

// W50-T100: the windows-latest packed-install job runs this check (see the header).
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
  }, PACKED_TEST_TIMEOUT_MS);
});

describe("the packed test's timeout covers its step budget (review IN-12)", () => {
  it("PACKED_TEST_TIMEOUT_MS is at least the child runs of scripts/packed-install-check.ts times its STEP_TIMEOUT_MS", () => {
    const src = readFileSync(join(REPO_ROOT, "scripts", "packed-install-check.ts"), "utf8");
    const limit = /^const STEP_TIMEOUT_MS = ([0-9_]+);$/m.exec(src);
    expect(limit, "premise: packed-install-check.ts declares const STEP_TIMEOUT_MS = <n>;").not.toBeNull();
    const step = Number((limit as RegExpExecArray)[1].replace(/_/g, ""));
    const runs = (src.match(/\b(?:npx|checkoutRun)\(/g) ?? []).length;
    expect(step, "premise: STEP_TIMEOUT_MS is positive").toBeGreaterThan(0);
    expect(runs, "premise: packed-install-check.ts has child-run call sites").toBeGreaterThan(0);
    expect(PACKED_TEST_TIMEOUT_MS, `${runs} child runs x ${step} ms`).toBeGreaterThanOrEqual(runs * step);
  });
});
