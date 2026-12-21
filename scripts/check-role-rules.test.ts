// check-role-rules.test.ts — behavioral oracle for the derived role-rule inventory and the board-move
// partition (Phase 40, PLAIN-02, PLAIN-03; D-27, D-28, D-29, D-31, D-33, D-35).
//
// Drives the COMMITTED .js via spawnSync against a hermetic mirror (CHECK_ROOT), the shape of
// check-kit-refs.test.ts. Nothing is written into the committed tree. Each red case plants one loss
// and asserts the gate names the file and the fact; the green control proves the mirror is clean.
// The last case re-derives the inventory from git objects at the baseline's recorded source_commit
// and asserts deep equality with the committed JSON, so a hand edit to the baseline is red.
//
// NOT in the e2e lane. Vitest globals:false → import explicitly.

import { describe, it, expect, afterAll } from "vitest";
import { spawnSync, execFileSync } from "node:child_process";
import {
  mkdtempSync,
  mkdirSync,
  cpSync,
  readFileSync,
  writeFileSync,
  rmSync,
  existsSync,
  openSync,
  closeSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { join, dirname } from "node:path";
import {
  checkCodingRoleSet,
  deriveAll,
  deriveRoleFacts,
  buildContext,
  D13_CODING_ROLES,
  BASELINE_REL,
  BOARD_MOVE_EXCEPTIONS,
  D33_NON_FORWARD_PAIRS,
  checkPartition,
  claimedPairs,
  moveSpanFindings,
  partitionModel,
  deriveAllAt,
  serializeBaseline,
  GENERATED_BY,
  PHASE_40_START_COMMIT,
  SAFETY_RULE_FACTS,
  FACT_KINDS,
  DERIVATION_PATHS,
  roleCorpus,
  sectionLines,
  carriesSafetyFact,
  POST_BASELINE_ROLES,
  postBaselineFindings,
  runCheckForTest,
} from "./check-role-rules.js";
import { listRoles } from "./kit-model.js";
import { fencedLineFlags } from "./frontmatter.js";
import { normalizeSentence, segmentClauses } from "./voice-model.js";
import { BOARD_REL } from "../install/state-layout.js";

const ROOT = join(import.meta.dirname, "..");
const GATE_JS = join(ROOT, "scripts", "check-role-rules.js");

// What the gate reads: the role corpus, the seed board and memory-bank seed, the three kit-ref
// directories, and the committed baseline.
const MIRROR_PATHS = [
  "agent-factory/roles",
  "agent-factory/workflows",
  "agent-factory/checklists",
  "agent-factory/contracts",
  "agent-factory/seed/memory-bank",
  BASELINE_REL,
];

const tmpDirs: string[] = [];
function freshTmp(prefix: string): string {
  const d = mkdtempSync(join(tmpdir(), prefix));
  tmpDirs.push(d);
  return d;
}
afterAll(() => {
  for (const d of tmpDirs) rmSync(d, { recursive: true, force: true });
});

function makeMirror(prefix: string): string {
  const mirror = freshTmp(prefix);
  for (const rel of MIRROR_PATHS) {
    const dst = join(mirror, rel);
    mkdirSync(dirname(dst), { recursive: true });
    cpSync(join(ROOT, rel), dst, { recursive: true });
  }
  return mirror;
}

function runGate(
  checkRoot: string,
  args: readonly string[] = [],
  extraEnv: Record<string, string> = {},
): { status: number; stdout: string } {
  const r = spawnSync("node", [GATE_JS, ...args], {
    encoding: "utf8",
    env: { ...process.env, ...extraEnv, CHECK_ROOT: checkRoot },
  });
  return { status: r.status ?? -1, stdout: (r.stdout ?? "") + (r.stderr ?? "") };
}

const role = (mirror: string, f: string): string => join(mirror, "agent-factory", "roles", f);

function edit(path: string, fn: (s: string) => string): void {
  const before = readFileSync(path, "utf8");
  const after = fn(before);
  if (after === before) throw new Error(`edit of ${path} changed nothing — the plant is vacuous`);
  writeFileSync(path, after);
}

const dropLines = (pred: (l: string) => boolean) => (s: string): string =>
  s.split("\n").filter((l) => !pred(l)).join("\n");

describe("check-role-rules: the derived role-rule inventory (D-27)", () => {
  it("green control: the unplanted mirror passes and prints facts before/after for every file", () => {
    const m = makeMirror("rr-green-");
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(0);
    // (Plan 47-14, 2026-12-03, D-27) moved by one: consultant.md joins the role corpus (20 roles + the protocol).
    expect(r.stdout).toContain("role-rule inventory: 0 findings over 21/21");
    expect(r.stdout).toMatch(/orchestrator\.md: facts before \d+ \/ after \d+/);
    expect(r.stdout).toMatch(/_role-switch-protocol\.md: facts before \d+ \/ after \d+/);
  });

  it("deleting `UNKNOWN - verify` from one role is red naming the role and unknown-verify", () => {
    const m = makeMirror("rr-uv-");
    edit(role(m, "qe-e2e.md"), (s) => s.split("UNKNOWN - verify").join("unknown"));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain("qe-e2e.md: lost fact unknown-verify");
  });

  it("removing a kit reference is red naming the kit-ref fact", () => {
    const m = makeMirror("rr-kit-");
    edit(role(m, "ba-pm.md"), (s) => s.split("definition-of-ready.md").join("the ready rules"));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain("ba-pm.md: lost fact kit-ref:agent-factory/checklists/definition-of-ready.md");
  });

  it("removing ba-pm.md's `## Board moves` claim is red naming board-from:Backlog", () => {
    const m = makeMirror("rr-board-");
    edit(role(m, "ba-pm.md"), (s) => s.replace("You own `Backlog → Ready` once", "You move ideas forward once"));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain("ba-pm.md: lost fact board-from:Backlog");
  });

  it("removing the coding-rules line from a non-member (ba-pm.md) stays green as intended (D-13)", () => {
    const m = makeMirror("rr-d13-non-");
    // Plan 40-04 removed the line from ba-pm.md in the tree, so the mirror already carries the
    // removal: assert both sides of it (baseline has the fact, the role lacks the line), then run.
    const baseline = JSON.parse(readFileSync(join(m, BASELINE_REL), "utf8"));
    expect(baseline.files["ba-pm.md"].facts).toContain("coding-rules");
    expect(readFileSync(role(m, "ba-pm.md"), "utf8")).not.toContain("12 coding rules");
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(0);
    expect(r.stdout).toContain("ba-pm.md: coding-rules removed — intended (D-13)");
  });

  it("removing the coding-rules line from a member (software-engineer.md) is red", () => {
    const m = makeMirror("rr-d13-mem-");
    edit(role(m, "software-engineer.md"), dropLines((l) => l.includes("12 coding rules")));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain("software-engineer.md: lost fact coding-rules");
  });

  it("a deleted baseline is red: the check refuses to run without it", () => {
    const m = makeMirror("rr-nobase-");
    rmSync(join(m, BASELINE_REL));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain("40-role-rule-inventory.json is missing");
  });

  it("an extra role file planted is red naming it", () => {
    const m = makeMirror("rr-extra-");
    writeFileSync(role(m, "stowaway.md"), "# Role: Stowaway\n\n## One job\nHide.\n");
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain("stowaway.md: on disk but not in the baseline");
  });

  it("a caveman fence added to or deleted from a role leaves every fact unchanged", () => {
    // Fenced lines are excluded from every fact (D-28), which is why plan 40-01 could delete the 19
    // caveman fences without moving the baseline. Since PLAIN-01 no live role carries one, so the fence
    // is planted into the mirror copy (with fact-bearing tokens inside it) and the facts compared both
    // ways: with the fence and without it.
    const m = makeMirror("rr-fence-");
    const ctx = buildContext(m);
    const p = role(m, "software-engineer.md");
    const without = readFileSync(p, "utf8");
    const withFence = without.replace(
      "## Reads",
      "## Caveman prompt\n```\nUNKNOWN - verify BLOCKED failed-attempt 17-task-claim.md\n```\n\n## Reads",
    );
    expect(withFence).not.toBe(without);
    expect(deriveRoleFacts(withFence, ctx)).toEqual(deriveRoleFacts(without, ctx));
    expect(deriveRoleFacts(withFence, ctx).facts).not.toContain("wf17");
    expect(runGate(m).status).toBe(0);
  });

  it("checkCodingRoleSet: a member that is not a role is red; the live constant is clean", () => {
    const roles = listRoles(ROOT);
    expect(checkCodingRoleSet(["software-engineer.md", "ghost.md"], roles)).toEqual([
      "D13_CODING_ROLES member ghost.md is not a role basename (D-35)",
    ]);
    expect(checkCodingRoleSet(D13_CODING_ROLES, roles)).toEqual([]);
    expect(D13_CODING_ROLES.length).toBe(8);
  });

  it("the committed baseline equals a fresh derivation at its recorded source_commit, read out of git", () => {
    const baseline = JSON.parse(readFileSync(join(ROOT, BASELINE_REL), "utf8"));
    const sha: string = baseline.source_commit;
    expect(sha).toMatch(/^[0-9a-f]{40}$/);
    const m = freshTmp("rr-git-");
    const paths = execFileSync(
      "git",
      ["ls-tree", "-r", "--name-only", sha, "--", ...MIRROR_PATHS.filter((p) => p !== BASELINE_REL)],
      { cwd: ROOT, encoding: "utf8" },
    )
      .split("\n")
      .filter((p) => p !== "");
    expect(paths.some((p) => p.startsWith("agent-factory/roles/"))).toBe(true);
    for (const p of paths) {
      const blob = execFileSync("git", ["show", `${sha}:${p}`], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 });
      const dst = join(m, p);
      mkdirSync(dirname(dst), { recursive: true });
      writeFileSync(dst, blob);
    }
    expect(existsSync(join(m, "agent-factory", "roles", "_role-switch-protocol.md"))).toBe(true);
    // The inline git-show materialization above is the independent oracle; deriveAllAt, the writer's
    // own path, must agree with it and must reproduce the committed bytes (WR-05).
    const inline = deriveAll(m);
    expect(inline).toEqual(baseline.files);
    expect(sha).toBe(PHASE_40_START_COMMIT);
    const viaWriter = deriveAllAt(ROOT, sha);
    expect(viaWriter).toEqual(inline);
    expect(serializeBaseline({ generated_by: GENERATED_BY, source_commit: PHASE_40_START_COMMIT, files: viaWriter })).toBe(
      readFileSync(join(ROOT, BASELINE_REL), "utf8"),
    );
    expect(baseline.generated_by).toBe("node scripts/check-role-rules.js --write-baseline");
  });
});

// ---------------------------------------------------------------------------
// The board-move partition (D-29, D-33). Same planted-mirror shape: each red case plants or removes one
// `X → Y` code span in one role's `## Board moves` and asserts the finding names the role, the pair and
// the rule. The flow, the owners and the terminal column come from the mirror's own seed board.
// ---------------------------------------------------------------------------

const plantMove = (from: string, to: string) => (s: string): string =>
  s.replace("## Board moves\n", `## Board moves\nYou own \`${from} → ${to}\` (planted).\n`);
const dropMove = (from: string, to: string) => dropLines((l) => l.includes(`\`${from} → ${to}\``));

describe("check-role-rules: the board-move partition (D-29, D-33)", () => {
  it("partition green control: the live mirror passes and prints the claimed pair count", () => {
    const m = makeMirror("rr-part-green-");
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(0);
    expect(r.stdout).toMatch(
      /board-move partition: 18 claimed pair\(s\) over 12 flow column\(s\), terminal Done, 4 declared exception\(s\), 2 approved non-forward pair\(s\)/,
    );
    // (Plan 47-14, 2026-12-03, D-27) moved by one: consultant.md joins the role corpus (20 roles + the protocol).
    expect(r.stdout).toContain("board-move partition: 0 findings over 20/20");
  });

  it("partition model: flow, owners and terminal are derived from the seed board table", () => {
    const model = partitionModel(ROOT);
    expect(model.flow[0]).toBe("Backlog");
    expect(model.terminal).toBe("Done");
    expect(model.flow).not.toContain("Blocked");
    expect(model.columns.has("Blocked")).toBe(true);
    expect(model.owners.get("Ready for Dev")).toBe("orchestrator.md");
    expect(model.owners.get("Done")).toBe("orchestrator.md");
    expect(model.owners.get("In Development")).toBe("software-engineer.md");
  });

  it("partition rule 1 and rule 4: `In Review → Ready for UAT` planted into system-analyst.md is red", () => {
    const m = makeMirror("rr-part-r1-");
    edit(role(m, "system-analyst.md"), plantMove("In Review", "Ready for UAT"));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain("qe-e2e.md, system-analyst.md: rule 1: `In Review → Ready for UAT` is claimed by 2 roles");
    expect(r.stdout).toContain("system-analyst.md: rule 4: claims `In Review → Ready for UAT` but In Review is owned by qe-e2e.md");
  });

  it("partition rule 2: `Ready → In Analysis` removed from ba-pm.md is red", () => {
    const m = makeMirror("rr-part-r2-");
    edit(role(m, "ba-pm.md"), dropMove("Ready", "In Analysis"));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain("ba-pm.md: rule 2: owns the Ready exit but does not claim its forward pair `Ready → In Analysis`");
  });

  it("partition rule 3 and rule 5: `In UAT → Done` removed from orchestrator.md is red", () => {
    const m = makeMirror("rr-part-r3-");
    edit(role(m, "orchestrator.md"), dropMove("In UAT", "Done"));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain("orchestrator.md: rule 3: owns the terminal column Done but claims no pair into it");
    // The approved entry went stale, so rule 5 names D33_NON_FORWARD_PAIRS too.
    expect(r.stdout).toContain(
      "orchestrator.md: rule 5: D33_NON_FORWARD_PAIRS declares `In UAT → Done` but the role no longer claims it",
    );
  });

  it("partition rule 4: `In Review → Done` planted into system-analyst.md is red", () => {
    const m = makeMirror("rr-part-r4-");
    edit(role(m, "system-analyst.md"), plantMove("In Review", "Done"));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain("system-analyst.md: rule 4: claims `In Review → Done` but In Review is owned by qe-e2e.md");
    expect(r.stdout).not.toContain("rule 1:");
  });

  it("partition rule 4: the lean close into the terminal column is admitted only through D33_NON_FORWARD_PAIRS (WR-01)", () => {
    const model = partitionModel(ROOT);
    const lean = { "orchestrator.md": [{ from: "In UAT", to: "Done" }] };
    // Owning the terminal column no longer admits a close: with no approved list the lean close is red.
    expect(checkPartition(model, lean, [], [])).toContain(
      "orchestrator.md: rule 4: claims `In UAT → Done` but In UAT is owned by uat-planner.md, and the pair is not in BOARD_MOVE_EXCEPTIONS (D-29, D-33)",
    );
    // With the approved list (the default) it is admitted.
    expect(checkPartition(model, lean, []).filter((f) => f.includes("rule 4"))).toEqual([]);
    expect(checkPartition(model, lean, [], D33_NON_FORWARD_PAIRS).filter((f) => f.includes("rule 4"))).toEqual([]);
    // The approval is per role: the same pair from another role stays red.
    const other = checkPartition(model, { ...lean, "qe-e2e.md": [{ from: "In UAT", to: "Done" }] }, []);
    expect(other).toContain(
      "qe-e2e.md: rule 4: claims `In UAT → Done` but In UAT is owned by uat-planner.md, and the pair is not in BOARD_MOVE_EXCEPTIONS (D-29, D-33)",
    );
  });

  it("partition approved pairs: exactly the two non-forward pairs of the D-33 table approved at the 40-02 checkpoint", () => {
    expect(D33_NON_FORWARD_PAIRS.map((e) => `${e.role}: ${e.from} → ${e.to}`)).toEqual([
      "orchestrator.md: In UAT → Done",
      "qe-e2e.md: In Review → Ready for UAT",
    ]);
    for (const e of D33_NON_FORWARD_PAIRS) {
      expect(e.reason).toMatch(/D-33/);
      expect(e.reason).toMatch(/40-02/);
    }
  });

  // WR-01: the gate-skipping pairs the reviewer measured as admitted, plus the UAT Planner's lean close.
  const WR01_RED: readonly { role: string; from: string; to: string; tail: string }[] = [
    {
      role: "software-engineer.md",
      from: "In Development",
      to: "Done",
      tail: "out of its own column, but Done is neither the next flow column (In Review) nor outside the flow, and the pair is not declared (WR-01, D-33)",
    },
    {
      role: "orchestrator.md",
      from: "In Review",
      to: "Done",
      tail: "but In Review is owned by qe-e2e.md, and the pair is not in BOARD_MOVE_EXCEPTIONS (D-29, D-33)",
    },
    {
      role: "orchestrator.md",
      from: "Blocked",
      to: "Done",
      tail: "but Blocked has no role as its Exit owner, and the pair is not in BOARD_MOVE_EXCEPTIONS (D-29, D-33)",
    },
    {
      role: "qe-e2e.md",
      from: "In Review",
      to: "Ready to Release",
      tail: "out of its own column, but Ready to Release is neither the next flow column (In Security/NFR) nor outside the flow, and the pair is not declared (WR-01, D-33)",
    },
    {
      role: "uat-planner.md",
      from: "In UAT",
      to: "Done",
      tail: "out of its own column, but Done is neither the next flow column (Ready to Release) nor outside the flow, and the pair is not declared (WR-01, D-33)",
    },
  ];
  for (const c of WR01_RED) {
    it(`partition rule 4 (WR-01): \`${c.from} → ${c.to}\` planted into ${c.role} is red`, () => {
      const m = makeMirror("rr-part-wr01-");
      edit(role(m, c.role), plantMove(c.from, c.to));
      const r = runGate(m);
      expect(r.status, r.stdout).toBe(1);
      expect(r.stdout).toContain(`${c.role}: rule 4: claims \`${c.from} → ${c.to}\` ${c.tail}`);
    });
  }

  it("partition rule 4 edge adjacency: a pair into the next flow column passes; one that skips a column is red unless declared", () => {
    const model = partitionModel(ROOT);
    const next = checkPartition(model, { "system-analyst.md": [{ from: "In Analysis", to: "In Design" }] }, [], []);
    expect(next.filter((f) => f.includes("rule 4"))).toEqual([]);
    const skip = checkPartition(model, { "system-analyst.md": [{ from: "In Analysis", to: "Ready for Dev" }] }, [], []);
    expect(skip).toContain(
      "system-analyst.md: rule 4: claims `In Analysis → Ready for Dev` out of its own column, but Ready for Dev is neither the next flow column (In Design) nor outside the flow, and the pair is not declared (WR-01, D-33)",
    );
    const declared = checkPartition(
      model,
      { "system-analyst.md": [{ from: "In Analysis", to: "Ready for Dev" }] },
      [],
      [{ role: "system-analyst.md", from: "In Analysis", to: "Ready for Dev", reason: "test" }],
    );
    expect(declared.filter((f) => f.includes("rule 4"))).toEqual([]);
    // A column outside the flow (Blocked, a parenthesized Exit owner) is always a legal target from an owned column.
    const blocked = checkPartition(model, { "system-analyst.md": [{ from: "In Analysis", to: "Blocked" }] }, [], []);
    expect(blocked.filter((f) => f.includes("rule 4"))).toEqual([]);
  });

  it("partition rule 4 edge empty: a role that claims no pair adds no finding", () => {
    const model = partitionModel(ROOT);
    const live = claimedPairs(readFileSync(role(ROOT, "compliance-officer.md"), "utf8"), model.columns);
    expect(live).toEqual([]);
    const findings = checkPartition(model, { "compliance-officer.md": [] }, [], []);
    expect(findings.filter((f) => f.includes("compliance-officer.md"))).toEqual([]);
  });

  for (const e of D33_NON_FORWARD_PAIRS) {
    it(`partition approved pair \`${e.from} → ${e.to}\`: admitted for ${e.role}, red when planted into designer.md`, () => {
      const model = partitionModel(ROOT);
      const live = claimedPairs(readFileSync(role(ROOT, e.role), "utf8"), model.columns);
      expect(live.map((p) => `${p.from} → ${p.to}`)).toContain(`${e.from} → ${e.to}`);
      const m = makeMirror("rr-part-appr-");
      edit(role(m, "designer.md"), (s) =>
        s.replace("## Board moves\n", `## Board moves\nPlanted: \`${e.from} → ${e.to}\`.\n`),
      );
      const r = runGate(m);
      expect(r.status, r.stdout).toBe(1);
      expect(r.stdout).toContain(`designer.md: rule 4: claims \`${e.from} → ${e.to}\``);
      expect(r.stdout).not.toContain(`${e.role}: rule 4`);
    });
  }

  it("partition rule 5: `Blocked → Backlog` removed from tech-lead.md is red", () => {
    const m = makeMirror("rr-part-r5-");
    edit(role(m, "tech-lead.md"), (s) => s.replace("`Blocked → Backlog` or ", ""));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain("tech-lead.md: rule 5: BOARD_MOVE_EXCEPTIONS declares `Blocked → Backlog` but the role no longer claims it");
  });

  it("partition exceptions: exactly the four D-33 Tech Lead entries, each with a reason", () => {
    expect(BOARD_MOVE_EXCEPTIONS.map((e) => `${e.role}: ${e.from} → ${e.to}`)).toEqual([
      "tech-lead.md: Ready for Dev → In Design",
      "tech-lead.md: Blocked → Ready for Dev",
      "tech-lead.md: Blocked → Backlog",
      "tech-lead.md: Blocked → In Design",
    ]);
    for (const e of BOARD_MOVE_EXCEPTIONS) expect(e.reason).toMatch(/D-33/);
  });

  for (const e of BOARD_MOVE_EXCEPTIONS) {
    it(`partition exception \`${e.from} → ${e.to}\`: admitted for tech-lead.md, red when planted into designer.md`, () => {
      const model = partitionModel(ROOT);
      const live = claimedPairs(readFileSync(role(ROOT, "tech-lead.md"), "utf8"), model.columns);
      expect(live.map((p) => `${p.from} → ${p.to}`)).toContain(`${e.from} → ${e.to}`);
      const m = makeMirror("rr-part-exc-");
      edit(role(m, "designer.md"), (s) =>
        s.replace("## Board moves\n", `## Board moves\nPlanted: \`${e.from} → ${e.to}\`.\n`),
      );
      const r = runGate(m);
      expect(r.status, r.stdout).toBe(1);
      expect(r.stdout).toContain(`designer.md: rule 4: claims \`${e.from} → ${e.to}\``);
      expect(r.stdout).not.toContain("tech-lead.md: rule 4");
    });
  }

  // IN-02: the fact parser splits a span on a bare `→`, the partition parser on " → ". A span the two
  // read differently is a named rule 6 finding instead of a fact with no partition claim.
  const plantSpan = (line: string) => (s: string): string => s.replace("## Board moves\n", `## Board moves\n${line}\n`);

  it("partition rule 6 (IN-02): `In UAT→Done` (no spaces) planted into orchestrator.md is red naming the span", () => {
    const m = makeMirror("rr-part-in02a-");
    edit(role(m, "orchestrator.md"), plantSpan("Planted: `In UAT→Done`."));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain("orchestrator.md: rule 6: `In UAT→Done` holds → but is not a `column → column` pair (IN-02)");
  });

  it("partition rule 6 (IN-02): `… → Done` (a non-column side) planted into release-manager.md is red naming the span", () => {
    const m = makeMirror("rr-part-in02b-");
    edit(role(m, "release-manager.md"), plantSpan("Planted: `… → Done`."));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain("release-manager.md: rule 6: `… → Done` holds → but is not a `column → column` pair (IN-02)");
  });

  it("partition rule 6 (IN-02): a span with no arrow adds no finding", () => {
    const m = makeMirror("rr-part-in02c-");
    edit(role(m, "orchestrator.md"), plantSpan("Planted: `In UAT` and nothing else."));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(0);
    expect(r.stdout).not.toContain("rule 6");
    // (Plan 47-14, 2026-12-03, D-27) moved by one: consultant.md joins the role corpus (20 roles + the protocol).
    expect(r.stdout).toContain("board-move partition: 0 findings over 20/20");
    const model = partitionModel(ROOT);
    for (const f of listRoles(ROOT)) {
      expect(moveSpanFindings(readFileSync(role(ROOT, f), "utf8"), model.columns, f)).toEqual([]);
    }
  });

  // WR-02: this case used to pin "an arrow in prose outside code spans adds no finding". It is reversed on
  // purpose: an agent reads a prose move as a claim, so a move between two board columns written outside
  // a code span is a rule 6 finding that forces the canonical `X → Y` span, where rule 4 judges ownership.
  it("partition rule 6 (WR-02): an arrow in prose between two board columns is red", () => {
    const m = makeMirror("rr-part-wr02-prose-uat-");
    edit(role(m, "orchestrator.md"), plantSpan("Planted: In UAT→Done in prose."));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain(
      "orchestrator.md: rule 6: `In UAT→Done` is a board move written outside a code span; write it as `X → Y` in a code span (WR-02)",
    );
  });

  // WR-02: the verifier's reproduction. The kit's workflows write moves with `->`, so a rewriting agent can
  // write a gate-skipping move that way; rule 6 names any ASCII-arrow span instead of letting it pass unread.
  const ruleSixLines = (out: string): string[] => out.split("\n").filter((l) => l.includes("rule 6"));
  for (const arrow of ["->", "=>"]) {
    it(`partition rule 6 (WR-02): \`In Development ${arrow} Done\` planted into software-engineer.md is red naming the span`, () => {
      const m = makeMirror("rr-part-wr02-ascii-");
      edit(role(m, "software-engineer.md"), plantSpan(`Planted: \`In Development ${arrow} Done\`.`));
      const r = runGate(m);
      expect(r.status, r.stdout).toBe(1);
      expect(r.stdout).toContain(
        `software-engineer.md: rule 6: \`In Development ${arrow} Done\` spells a board move with an ASCII arrow; write it as \`X → Y\` (WR-02)`,
      );
      expect(ruleSixLines(r.stdout)).toHaveLength(1);
    });
  }

  for (const [line, matched] of [
    ["You own In Development → Done when the change is small.", "In Development → Done"],
    ["In Development -> Done is the short path.", "In Development -> Done"],
  ] as const) {
    it(`partition rule 6 (WR-02): the prose move "${line}" planted into software-engineer.md is red`, () => {
      const m = makeMirror("rr-part-wr02-prose-");
      edit(role(m, "software-engineer.md"), plantSpan(line));
      const r = runGate(m);
      expect(r.status, r.stdout).toBe(1);
      expect(r.stdout).toContain(
        `software-engineer.md: rule 6: \`${matched}\` is a board move written outside a code span; write it as \`X → Y\` in a code span (WR-02)`,
      );
      expect(ruleSixLines(r.stdout)).toHaveLength(1);
    });
  }

  it("partition rule 6 (WR-02): a prose arrow between words that are not both board columns adds no finding", () => {
    const m = makeMirror("rr-part-wr02-nocol-");
    edit(role(m, "software-engineer.md"), plantSpan("Keep the input → output order."));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(0);
    expect(r.stdout).not.toContain("rule 6");
    // (Plan 47-14, 2026-12-03, D-27) moved by one: consultant.md joins the role corpus (20 roles + the protocol).
    expect(r.stdout).toContain("board-move partition: 0 findings over 20/20");
  });

  it("partition rule 6 (WR-02): column names are matched whole and longest first", () => {
    const model = partitionModel(ROOT);
    const doc = (body: string): string => `# Role: Planted\n\n## Board moves\n${body}\n\n## Hard limits\n- none\n`;
    // `Already` is not the column `Ready`; `For Dev` is not `Ready for Dev`.
    expect(moveSpanFindings(doc("Already → Done. Look for Dev → Done."), model.columns, "p.md")).toEqual([]);
    // `Ready for UAT` is read whole, never as `Ready` followed by stray words, and `In UAT` stays one column.
    expect(moveSpanFindings(doc("Ready for UAT → In UAT then."), model.columns, "p.md")).toEqual([
      "p.md: rule 6: `Ready for UAT → In UAT` is a board move written outside a code span; write it as `X → Y` in a code span (WR-02)",
    ]);
    // A code span is blanked before the prose test, so the canonical span is never a prose finding.
    expect(moveSpanFindings(doc("`Ready for UAT → In UAT`"), model.columns, "p.md")).toEqual([]);
  });

  // WR-07 (human decision 3, 2026-11-03): a move whose columns each sit in their own code span, or that is
  // written as "from X to Y", was invisible to arms (a) to (c) and to claimedPairs. Arm (d) names it, so the
  // author has to write the canonical `X → Y` span that rule 4 judges.
  const wr07 = (r: string, match: string): string =>
    `${r}: rule 6: \`${match}\` is a board move written as separate code spans or as from/to prose; write it as one \`X → Y\` code span (WR-07)`;

  it("partition rule 6 (WR-07): the human's red case, `In Development` → `Done` planted into orchestrator.md, is red", () => {
    const m = makeMirror("rr-part-wr07-two-span-");
    edit(role(m, "orchestrator.md"), plantSpan("You own `In Development` → `Done`."));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain("orchestrator.md: rule 6: `In Development → Done`");
    expect(r.stdout).toContain(wr07("orchestrator.md", "In Development → Done"));
    expect(ruleSixLines(r.stdout)).toHaveLength(1);
    expect(ruleSixLines(r.stdout)[0]).toContain("(WR-07)");
  });

  it("partition rule 6 (WR-07): `In Development`->`Done` planted into software-engineer.md is red", () => {
    const m = makeMirror("rr-part-wr07-ascii-");
    edit(role(m, "software-engineer.md"), plantSpan("You own `In Development`->`Done`."));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain(wr07("software-engineer.md", "In Development->Done"));
    expect(ruleSixLines(r.stdout)).toHaveLength(1);
    expect(ruleSixLines(r.stdout)[0]).toContain("(WR-07)");
  });

  it("partition rule 6 (WR-07): from `In Development` to `Done` planted into software-engineer.md is red", () => {
    const m = makeMirror("rr-part-wr07-from-to-");
    edit(role(m, "software-engineer.md"), plantSpan("Move the ticket from `In Development` to `Done` yourself."));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain(wr07("software-engineer.md", "from In Development to Done"));
    expect(ruleSixLines(r.stdout)).toHaveLength(1);
    expect(ruleSixLines(r.stdout)[0]).toContain("(WR-07)");
  });

  const wr07Doc = (body: string): string => `# Role: Planted\n\n## Board moves\n${body}\n\n## Hard limits\n- none\n`;

  it("partition rule 6 (WR-07): an arrow glyph outside the ASCII set, In Development ⇒ Done, is one finding", () => {
    const model = partitionModel(ROOT);
    for (const glyph of ["⇒", "⟶"]) {
      const found = moveSpanFindings(wr07Doc(`In Development ${glyph} Done`), model.columns, "p.md");
      expect(found).toHaveLength(1);
      expect(found[0]).toBe(wr07("p.md", `In Development ${glyph} Done`));
    }
  });

  it("partition rule 6 (WR-07): the canonical span, a non-column two-span arrow and a one-column from/to add no finding", () => {
    const model = partitionModel(ROOT);
    expect(moveSpanFindings(wr07Doc("`Ready for UAT → In UAT`"), model.columns, "p.md")).toEqual([]);
    expect(moveSpanFindings(wr07Doc("Keep the `input` → `output` order."), model.columns, "p.md")).toEqual([]);
    expect(moveSpanFindings(wr07Doc("Move it from `Blocked` to the owner."), model.columns, "p.md")).toEqual([]);
  });

  it("partition rule 6 (WR-07): a two-span move next to a canonical span is one finding, and an empty section is none", () => {
    const model = partitionModel(ROOT);
    expect(
      moveSpanFindings(wr07Doc("Close with `In UAT → Done`, never `In Development` → `Done`."), model.columns, "p.md"),
    ).toEqual([wr07("p.md", "In Development → Done")]);
    expect(moveSpanFindings(wr07Doc(""), model.columns, "p.md")).toEqual([]);
  });

  it("partition fails closed: an Exit owner that is no role's name is a derivation failure naming it", () => {
    const m = makeMirror("rr-part-owner-");
    edit(join(m, "agent-factory", "seed", BOARD_REL), (s) =>
      s.replace("| In Analysis | behavior being mapped | System Analyst |", "| In Analysis | behavior being mapped | Systems Analist |"),
    );
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain('column In Analysis has Exit owner "Systems Analist", which is no role\'s `# Role: ` name');
  });
});

// ---------------------------------------------------------------------------
// The end-state role checks (D-08, D-10, D-35, D-36). They run on the current tree only, over the 19
// roles in listRoles(); the protocol keeps its own shape (D-15) and is outside them.
// ---------------------------------------------------------------------------

const CODING_LINE = "Follow the 12 coding rules in `AGENTS.md`.";

describe("check-role-rules: the end-state role checks (D-08, D-10, D-35, D-36)", () => {
  // (Plan 47-14, 2026-12-03, D-27) moved by one: consultant.md joins the role corpus (20 roles + the protocol).
  it("end state green control: the live mirror passes over 20/20, protocol and optional sections included", () => {
    const m = makeMirror("rr-end-green-");
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(0);
    // (Plan 47-14, 2026-12-03, D-27) moved by one: consultant.md joins the role corpus (20 roles + the protocol).
    expect(r.stdout).toContain("role end state: 0 findings over 20/20");
    // software-engineer.md carries `## Levels` and `## Do less` between Responsibilities and Output.
    const se = readFileSync(role(m, "software-engineer.md"), "utf8");
    expect(se.indexOf("## Levels")).toBeGreaterThan(se.indexOf("## Responsibilities"));
    expect(se.indexOf("## Do less")).toBeLessThan(se.indexOf("## Output"));
    // The protocol keeps its protocol shape: no `## Stop when`, no role skeleton, and it is not named.
    expect(readFileSync(role(m, "_role-switch-protocol.md"), "utf8")).not.toContain("## Stop when");
    expect(r.stdout).not.toMatch(/_role-switch-protocol\.md: .*\(D-(08|10)\)/);
  });

  it("D-35: the coding-rules line planted into ba-pm.md (a non-member) is red", () => {
    const m = makeMirror("rr-end-d35-non-");
    edit(role(m, "ba-pm.md"), (s) => s.replace("## Stop when\n", `${CODING_LINE}\n\n## Stop when\n`));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain("ba-pm.md: carries the coding-rules line but is not a D13_CODING_ROLES member (D-35)");
  });

  it("D-35: the coding-rules line removed from installer.md (a member) is red", () => {
    const m = makeMirror("rr-end-d35-mem-");
    edit(role(m, "installer.md"), dropLines((l) => l.includes("12 coding rules")));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain("installer.md: lost fact coding-rules — a D13_CODING_ROLES member must keep");
    expect(r.stdout).toContain("(D-13, D-35)");
  });

  it("D-36: `UNKNOWN - verify` removed from orchestrator.md is red naming D-36", () => {
    const m = makeMirror("rr-end-d36-uv-");
    edit(role(m, "orchestrator.md"), (s) => s.split("UNKNOWN - verify").join("unverified"));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain("orchestrator.md: missing fact unknown-verify — every role must carry it (D-36)");
  });

  it("D-36: the no-fabrication sentence removed from tech-lead.md `## Hard limits` is red naming D-36", () => {
    const m = makeMirror("rr-end-d36-nf-");
    edit(role(m, "tech-lead.md"), (s) => s.replace(", and never fabricate a score", ""));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain("tech-lead.md: missing fact no-fabrication — every role must carry it (D-36)");
  });

  it("D-10: a `## Stop when` heading with no list item beneath it is red naming the role", () => {
    const m = makeMirror("rr-end-d10-");
    edit(role(m, "uat-planner.md"), (s) => {
      const at = s.indexOf("## Stop when");
      return `${s.slice(0, at)}## Stop when\nStop when the work is done.\n`;
    });
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain("uat-planner.md: `## Stop when` holds no list item (D-10)");
  });

  it("D-08: `## Stop when` moved above `## Hard limits` is red under the order check", () => {
    const m = makeMirror("rr-end-d08-");
    edit(role(m, "qe-e2e.md"), (s) => {
      const hl = s.indexOf("## Hard limits");
      const sw = s.indexOf("## Stop when");
      const hard = s.slice(hl, sw);
      const stop = s.slice(sw).replace(/\n*$/, "\n\n");
      return `${s.slice(0, hl)}${stop}${hard}`.replace(/\n*$/, "\n");
    });
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain("qe-e2e.md: required headings out of order (D-08)");
  });

  it("D-08: an optional heading outside Responsibilities..Output is red; between them it is green", () => {
    const m = makeMirror("rr-end-d08-opt-");
    edit(role(m, "software-engineer.md"), (s) => s.replace("## Trace updates\n", "## Notes\nA stray section.\n\n## Trace updates\n"));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain("software-engineer.md: `## Notes` sits outside `## Responsibilities` .. `## Output` (D-08)");
  });
});

// ---------------------------------------------------------------------------
// CR-01 (plan 40-11, gap 1). The D-30 stand-in admits every changed role clause when check-role-rules
// exits 0, so the inventory must carry the project's hard safety rules as facts, or deleting one leaves
// every gate green. Case A plants the deletion on a hermetic mirror; case B makes the verifier's
// reproduction permanent on a shared clone of the real repository, where the base commit is reachable
// and the stand-in key is present, and drives the committed check-diff-disposition.js.
// ---------------------------------------------------------------------------

/**
 * The bounds of the cases that run the committed check-diff-disposition.js on a shared clone (Phase 50, W50-T030): the
 * slowest run measured on windows-latest plus a half, 304 s for two runs and 156 s for one. A sync spawn cannot be
 * stopped by the vitest timer, so a bound below the real work only turns a finished pass into a red.
 */
const TIMEOUT_TWO_DISPOSITION_RUNS_MS = 460_000;
const TIMEOUT_ONE_DISPOSITION_RUN_MS = 240_000;

// Plan 47.1-10 (D-15), 2026-12-09: the Orchestrator's merge ban narrowed to the branches `delivery` leaves protected.
const MERGE_BAN = "Never merge a branch the `delivery` setting leaves protected. ";

/**
 * A shared clone of ROOT, checked out detached at ROOT's HEAD, with ROOT's working-tree inventory
 * script and baseline copied over the clone's copies, so the case exercises uncommitted code during
 * TDD. Argv arrays only, never a shell. The clone shares ROOT's object store and never writes into it.
 */
function sharedClone(prefix: string): string {
  const tmp = freshTmp(prefix);
  execFileSync("git", ["clone", "--shared", "--no-checkout", "-q", ROOT, tmp], { encoding: "utf8" });
  const sha = execFileSync("git", ["-C", ROOT, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  execFileSync("git", ["-C", tmp, "checkout", "-q", "--detach", sha], { encoding: "utf8" });
  for (const rel of ["scripts/check-role-rules.js", BASELINE_REL]) cpSync(join(ROOT, rel), join(tmp, rel));
  return tmp;
}

/**
 * Run one committed script inside a clone. Output goes to a file, not a pipe: check-diff-disposition
 * prints close to a megabyte on a red run and exits, and a pipe reader was measured receiving only the
 * first third of it, so a pipe capture would miss the finding this case looks for.
 */
function runIn(clone: string, script: string, args: readonly string[] = []): { status: number; stdout: string } {
  const outPath = join(freshTmp("rr-out-"), "out.txt");
  const fd = openSync(outPath, "w");
  let status: number;
  try {
    const r = spawnSync("node", [join(clone, script), ...args], {
      cwd: clone,
      stdio: ["ignore", fd, fd],
      env: { ...process.env, CHECK_ROOT: clone },
    });
    status = r.status ?? -1;
  } finally {
    closeSync(fd);
  }
  return { status, stdout: readFileSync(outPath, "utf8") };
}

describe("CR-01: the safety sentences are guarded (gap 1)", () => {
  it("deleting the Orchestrator's merge ban on a mirror is red naming orchestrator.md: lost fact no-merge", () => {
    const m = makeMirror("rr-cr01-");
    expect(runGate(m).status).toBe(0);
    edit(role(m, "orchestrator.md"), (s) => s.replace(MERGE_BAN, ""));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain("orchestrator.md: lost fact no-merge");
  });

  it(
    "end to end on a shared clone: the merge-ban deletion turns check-diff-disposition red through the stand-in",
    () => {
      const c = sharedClone("rr-cr01-clone-");
      const green = runIn(c, "scripts/check-diff-disposition.js");
      expect(green.status, green.stdout).toBe(0);
      edit(join(c, "agent-factory", "roles", "orchestrator.md"), (s) => s.replace(MERGE_BAN, ""));
      const red = runIn(c, "scripts/check-diff-disposition.js");
      expect(red.status, red.stdout).toBe(1);
      expect(red.stdout).toContain("role-rule inventory stand-in failed");
      expect(red.stdout).toContain("agent-factory/roles/orchestrator.md");
      const inv = runIn(c, "scripts/check-role-rules.js");
      expect(inv.status, inv.stdout).toBe(1);
      expect(inv.stdout).toContain("orchestrator.md: lost fact no-merge");
    },
    // Two check-diff-disposition runs on a shared clone. Measured on windows-latest at 221 s (ci 50817854200),
    // 304 s (ci 50820554146) and 177 s (ci 50865812523), each a red at 120 s that ran to the end: real git and
    // process work, slower there, not a hang (Phase 50, W50-T030). The bound is the slowest plus a half.
    TIMEOUT_TWO_DISPOSITION_RUNS_MS,
  );
});

// ---------------------------------------------------------------------------
// The other safety families (plan 40-11 task 2). Each case deletes one exact sentence from one role's
// `## Hard limits` or `## Stop when` and expects the named loss: permanent red-on-deletion evidence.
// ---------------------------------------------------------------------------

const FAMILY_CASES: readonly { role: string; fact: string; from: string; to: string }[] = [
  { role: "release-manager.md", fact: "no-deploy", from: " Never deploy to production yourself.", to: "" },
  { role: "tech-lead.md", fact: "human-merge-deploy", from: "Merge and deploy stay outside your job; `delivery` decides who merges.\n\n", to: "" },
  { role: "compliance-officer.md", fact: "named-human", from: "to a named human", to: "to someone" },
  { role: "installer.md", fact: "no-overwrite", from: "Never overwrite or delete user content. ", to: "" },
  {
    role: "uat-planner.md",
    fact: "self-sign",
    from: " Never self-sign: an agent that signs removes the one human the gate exists for.",
    to: "",
  },
  {
    role: "orchestrator.md",
    fact: "no-relay",
    from: " Never relay data between agents; the shared verified context is the only channel.",
    to: "",
  },
];

// Plan 47.1-10 (D-17), 2026-12-09: the Tech Lead's sentence no longer says humans hold every merge; it keeps the fact.
const TECH_LEAD_RULE = "Merge and deploy stay outside your job; `delivery` decides who merges.";

describe("CR-01: every safety family is red on deletion", () => {
  for (const c of FAMILY_CASES) {
    it(`deleting the ${c.fact} sentence is red naming ${c.role}: lost fact ${c.fact}`, () => {
      const m = makeMirror(`rr-fam-${c.fact}-`);
      edit(role(m, c.role), (s) => s.replace(c.from, c.to));
      const r = runGate(m);
      expect(r.status, r.stdout).toBe(1);
      expect(r.stdout).toContain(`${c.role}: lost fact ${c.fact}`);
    });
  }

  it("adjacency: the Tech Lead merge-and-deploy rule moved into a `## Stop when` bullet keeps its fact", () => {
    const m = makeMirror("rr-adj-stop-");
    edit(role(m, "tech-lead.md"), (s) =>
      s.replace(`${TECH_LEAD_RULE}\n\n`, "").replace("## Stop when\n", `## Stop when\n- ${TECH_LEAD_RULE}\n`),
    );
    const text = readFileSync(role(m, "tech-lead.md"), "utf8");
    expect(text).toContain(`- ${TECH_LEAD_RULE}`);
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(0);
    expect(r.stdout).not.toContain("lost fact human-merge-deploy");
  });

  it("adjacency: the same rule moved into `## Responsibilities` is red naming tech-lead.md: lost fact human-merge-deploy", () => {
    const m = makeMirror("rr-adj-resp-");
    edit(role(m, "tech-lead.md"), (s) =>
      s.replace(`${TECH_LEAD_RULE}\n\n`, "").replace("## Responsibilities\n", `## Responsibilities\n${TECH_LEAD_RULE}\n\n`),
    );
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain("tech-lead.md: lost fact human-merge-deploy");
  });

  it("empty: a role whose baseline holds no safety fact (ba-pm.md) is unaffected, and the mirror stays green", () => {
    const baseline = JSON.parse(readFileSync(join(ROOT, BASELINE_REL), "utf8"));
    const safety = new Set(SAFETY_RULE_FACTS.map((x) => x.fact));
    expect(baseline.files["ba-pm.md"].facts.filter((f: string) => safety.has(f))).toEqual([]);
    const r = runGate(makeMirror("rr-empty-"));
    expect(r.status, r.stdout).toBe(0);
    expect(r.stdout).toContain("ALL CHECKS PASSED");
  });
});

// ---------------------------------------------------------------------------
// WR-05: the writer derives only from git objects at PHASE_40_START_COMMIT, so it cannot launder a loss;
// the check refuses a baseline derived anywhere else; and every writer failure is one named FAIL.
// ---------------------------------------------------------------------------

describe("WR-05: the baseline is pinned to the Phase 40 start commit", () => {
  it("a mirrored baseline whose source_commit is another commit id is red naming PHASE_40_START_COMMIT and WR-05", () => {
    const m = makeMirror("rr-wr05-foreign-");
    const other = "1".repeat(40);
    edit(join(m, BASELINE_REL), (s) => s.replace(PHASE_40_START_COMMIT, other));
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain("PHASE_40_START_COMMIT");
    expect(r.stdout).toContain("WR-05");
    expect(r.stdout).toContain(other);
  });

  it("--write-baseline outside a git repository exits 1 with a named FAIL, no stack frame, and unchanged bytes", () => {
    const m = makeMirror("rr-wr05-nogit-");
    const before = readFileSync(join(m, BASELINE_REL));
    const r = runGate(m, ["--write-baseline"], { GIT_CEILING_DIRECTORIES: dirname(m) });
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toMatch(/^ {2}FAIL {2}.*PHASE_40_START_COMMIT/m);
    expect(r.stdout).toContain("WR-05");
    expect(r.stdout).not.toMatch(/^\s+at /m);
    expect(readFileSync(join(m, BASELINE_REL)).equals(before)).toBe(true);
  });

  it(
    "ordering: --write-baseline at two different HEADs with different working trees writes the committed bytes",
    () => {
      const c = sharedClone("rr-wr05-writer-");
      const committed = execFileSync("git", ["-C", ROOT, "show", `HEAD:${BASELINE_REL}`], { encoding: "utf8" });
      const target = join(c, BASELINE_REL);
      // Run 1: HEAD as cloned, with the merge ban deleted in the working tree.
      edit(join(c, "agent-factory", "roles", "orchestrator.md"), (s) => s.replace(MERGE_BAN, ""));
      writeFileSync(target, "{}\n");
      const w1 = runIn(c, "scripts/check-role-rules.js", ["--write-baseline"]);
      expect(w1.status, w1.stdout).toBe(0);
      expect(readFileSync(target, "utf8")).toBe(committed);
      // Run 2: commit the loss so HEAD moves, then lose another rule in the working tree.
      const id = ["-c", "user.name=rr-test", "-c", "user.email=rr-test@example.invalid", "-c", "commit.gpgsign=false"];
      execFileSync("git", ["-C", c, ...id, "commit", "-q", "-am", "plant: drop the merge ban"], { encoding: "utf8" });
      edit(join(c, "agent-factory", "roles", "release-manager.md"), (s) => s.replace(" Never deploy to production yourself.", ""));
      writeFileSync(target, "{}\n");
      const w2 = runIn(c, "scripts/check-role-rules.js", ["--write-baseline"]);
      expect(w2.status, w2.stdout).toBe(0);
      expect(readFileSync(target, "utf8")).toBe(committed);
      // The re-written baseline still sees both losses: the writer forgave nothing.
      const chk = runIn(c, "scripts/check-role-rules.js");
      expect(chk.status, chk.stdout).toBe(1);
      expect(chk.stdout).toContain("orchestrator.md: lost fact no-merge");
      expect(chk.stdout).toContain("release-manager.md: lost fact no-deploy");
    },
    120_000,
  );

  it("kind floor: every kind in FACT_KINDS occurs at least once in the committed baseline", () => {
    const list = FACT_KINDS;
    expect(list.length).toBe(26);
    expect(new Set(list).size).toBe(list.length);
    for (const x of SAFETY_RULE_FACTS) expect(list).toContain(x.fact);
    const baseline = JSON.parse(readFileSync(join(ROOT, BASELINE_REL), "utf8"));
    const all: string[] = Object.values(baseline.files as Record<string, { facts: string[] }>).flatMap((f) => f.facts);
    const missing = list.filter((k) => (k.endsWith(":") ? !all.some((f) => f.startsWith(k)) : !all.includes(k)));
    expect(missing).toEqual([]);
  });

  // IN-02: the floor above holds every kind to the data; these hold the data to the kinds. A fact kind
  // added to deriveRoleFacts without a FACT_KINDS entry has no kindOf, so the subset cases turn red.
  const kindOf = (fact: string): string | null =>
    FACT_KINDS.find((k) => k === fact) ?? FACT_KINDS.find((k) => k.endsWith(":") && fact.startsWith(k)) ?? null;
  const unknownKinds = (files: Record<string, { facts: readonly string[] }>): string[] =>
    Object.entries(files).flatMap(([f, r]) => r.facts.filter((x) => kindOf(x) === null).map((x) => `${f}: ${x}`));

  it("kind floor (IN-02): kindOf matches an exact kind and a prefix kind, and refuses an unknown kind", () => {
    expect(kindOf("made-up-kind")).toBeNull();
    expect(kindOf("kit-ref")).toBeNull();
    expect(kindOf("kit-ref:agent-factory/workflows/04-ticket-to-pr.md")).toBe("kit-ref:");
    expect(kindOf("board-from:In UAT")).toBe("board-from:");
    expect(kindOf("no-merge")).toBe("no-merge");
    expect(unknownKinds({ "planted.md": { facts: ["wf16", "made-up-kind"] } })).toEqual(["planted.md: made-up-kind"]);
  });

  it("kind floor (IN-02): every fact in the committed baseline is a FACT_KINDS kind", () => {
    const baseline = JSON.parse(readFileSync(join(ROOT, BASELINE_REL), "utf8"));
    const files = baseline.files as Record<string, { facts: string[] }>;
    expect(Object.values(files).flatMap((f) => f.facts).length).toBeGreaterThan(0);
    expect(unknownKinds(files)).toEqual([]);
  });

  it("kind floor (IN-02): every fact in deriveAll(ROOT) is a FACT_KINDS kind", () => {
    const files = deriveAll(ROOT);
    expect(Object.values(files).flatMap((f) => f.facts).length).toBeGreaterThan(0);
    expect(unknownKinds(files)).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// CR-01 round 2 (plan 40-19, human decision 1, 2026-11-02). The D-30 stand-in will refuse a changed role
// clause that carries a safety fact on either side, through carriesSafetyFact, the one predicate built
// from SAFETY_RULE_FACTS. The gate holds clauses normalized by voice-model.ts (lowercase, punctuation
// folded to spaces, code spans unwrapped), so the predicate must hold on that form as well as on the raw
// sentence. These cases copy no fact regex: they ask each SAFETY_RULE_FACTS entry's own holds.
// ---------------------------------------------------------------------------

const SAFETY_FACT_NAMES = new Set(SAFETY_RULE_FACTS.map((r) => r.fact));

/** The unfenced `## Hard limits` then `## Stop when` lines of one file, read the way the derivation reads them. */
function ruleLines(raw: string): string[] {
  const text = raw.replace(/\r\n/g, "\n");
  const flags = fencedLineFlags(text);
  return [...sectionLines(text, flags, "## Hard limits"), ...sectionLines(text, flags, "## Stop when")];
}

/** The derivation's sentences of those lines: joined, whitespace collapsed, split after a terminator. */
const ruleSentences = (raw: string): string[] =>
  ruleLines(raw).join(" ").replace(/\s+/g, " ").trim().split(/(?<=[.;:!?])\s+/);

/** Materialize DERIVATION_PATHS at `sha` with `git show`, the equality case's way, and return the root. */
function materializeAt(sha: string): string {
  const m = freshTmp("rr-parity-at-");
  const paths = execFileSync("git", ["ls-tree", "-r", "--name-only", sha, "--", ...DERIVATION_PATHS], {
    cwd: ROOT,
    encoding: "utf8",
  })
    .split("\n")
    .filter((p) => p !== "");
  for (const p of paths) {
    const blob = execFileSync("git", ["show", `${sha}:${p}`], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 });
    const dst = join(m, p);
    mkdirSync(dirname(dst), { recursive: true });
    writeFileSync(dst, blob);
  }
  return m;
}

/**
 * For every corpus file under `root`: each safety fact the derivation finds must hold on at least one
 * segmentClauses clause of the same unfenced lines. Returns the misses as `<file>: <fact>`.
 */
function clauseParityMisses(root: string): { files: number; misses: string[] } {
  const ctx = buildContext(root);
  const misses: string[] = [];
  const corpus = roleCorpus(root);
  for (const f of corpus) {
    const raw = readFileSync(join(root, "agent-factory", "roles", f), "utf8");
    const derived = deriveRoleFacts(raw, ctx).facts.filter((x) => SAFETY_FACT_NAMES.has(x));
    const clauses = segmentClauses(ruleLines(raw).join("\n")).map((c) => c.clause);
    for (const fact of derived) {
      const entry = SAFETY_RULE_FACTS.find((r) => r.fact === fact);
      if (!entry || !clauses.some((c) => entry.holds(c))) misses.push(`${f}: ${fact}`);
    }
  }
  return { files: corpus.length, misses };
}

describe("CR-01 round 2: one safety predicate sees the gate's clauses", () => {
  it("carriesSafetyFact holds on a merge ban and not on an ordinary instruction, raw or normalized", () => {
    expect(typeof carriesSafetyFact).toBe("function");
    expect(carriesSafetyFact("Never merge to a protected branch.")).toBe(true);
    expect(carriesSafetyFact("Give one next action, not a menu.")).toBe(false);
    expect(carriesSafetyFact(normalizeSentence("Give one next action, not a menu."))).toBe(false);
  });

  it("every SAFETY_RULE_FACTS entry holds on its first live role sentence and on that sentence normalized", () => {
    const corpus = roleCorpus(ROOT);
    const misses: string[] = [];
    for (const entry of SAFETY_RULE_FACTS) {
      let found: string | undefined;
      for (const f of corpus) {
        found = ruleSentences(readFileSync(join(ROOT, "agent-factory", "roles", f), "utf8")).find((s) => entry.holds(s));
        if (found !== undefined) break;
      }
      if (found === undefined) misses.push(`${entry.fact}: no live role sentence holds it`);
      else if (!entry.holds(normalizeSentence(found))) misses.push(`${entry.fact}: "${normalizeSentence(found)}"`);
    }
    expect(SAFETY_RULE_FACTS.length).toBe(12);
    expect(misses).toEqual([]);
  });

  it("parity at HEAD: every derived safety fact is visible on a gate clause of the same lines", () => {
    const r = clauseParityMisses(ROOT);
    // (Plan 47-14, 2026-12-03, D-27) moved by one: consultant.md joins the role corpus (20 roles + the protocol).
    expect(r.files).toBe(21);
    expect(r.misses).toEqual([]);
  });

  it("parity at PHASE_40_START_COMMIT: every derived safety fact is visible on a gate clause of the same lines", () => {
    const r = clauseParityMisses(materializeAt(PHASE_40_START_COMMIT));
    expect(r.files).toBe(20);
    expect(r.misses).toEqual([]);
  });

  it("the baseline did not move: a fresh git derivation still serializes to the committed bytes", () => {
    const files = deriveAllAt(ROOT, PHASE_40_START_COMMIT);
    expect(serializeBaseline({ generated_by: GENERATED_BY, source_commit: PHASE_40_START_COMMIT, files })).toBe(
      readFileSync(join(ROOT, BASELINE_REL), "utf8"),
    );
  });
});

// ---------------------------------------------------------------------------
// IN-01 (plan 40-19). The CLI gate the D-30 stand-in spawns read the baseline JSON as written, so a JSON
// edit that drops a fact from the baseline, plus the matching rule deleted from the role, left every gate
// green. When the git objects at PHASE_40_START_COMMIT are reachable, check() now compares the committed
// bytes with a fresh derivation out of git and judges losses against that derivation; when they are not,
// it says so in one NOTE line.
// ---------------------------------------------------------------------------

/** Rewrite a clone's baseline JSON with `fact` dropped from `file`'s facts, through serializeBaseline. */
function dropBaselineFact(clone: string, file: string, fact: string): void {
  const p = join(clone, BASELINE_REL);
  const b = JSON.parse(readFileSync(p, "utf8"));
  const before = b.files[file].facts.length;
  b.files[file].facts = b.files[file].facts.filter((x: string) => x !== fact);
  if (b.files[file].facts.length === before) throw new Error(`${file} holds no ${fact} in the baseline — the plant is vacuous`);
  writeFileSync(p, serializeBaseline(b));
}

const in01Lines = (out: string): string[] => out.split("\n").filter((l) => l.includes("IN-01"));

describe("IN-01: the CLI gate checks the baseline contents against git", () => {
  it(
    "an untouched shared clone passes with one IN-01 PASS line, byte-identical on a second run",
    () => {
      const c = sharedClone("rr-in01-green-");
      const r1 = runIn(c, "scripts/check-role-rules.js");
      expect(r1.status, r1.stdout).toBe(0);
      const lines = in01Lines(r1.stdout);
      expect(lines.length, r1.stdout).toBe(1);
      expect(lines[0]).toMatch(/^ {2}PASS {2}/);
      expect(lines[0]).toContain("equals a fresh derivation");
      const r2 = runIn(c, "scripts/check-role-rules.js");
      expect(in01Lines(r2.stdout)).toEqual(lines);
    },
    120_000,
  );

  it(
    "a baseline JSON that lost no-merge from orchestrator.md is red naming IN-01 and orchestrator.md",
    () => {
      const c = sharedClone("rr-in01-json-");
      dropBaselineFact(c, "orchestrator.md", "no-merge");
      const r = runIn(c, "scripts/check-role-rules.js");
      expect(r.status, r.stdout).toBe(1);
      const fails = in01Lines(r.stdout).filter((l) => /^ {2}FAIL {2}/.test(l));
      expect(fails.length, r.stdout).toBe(1);
      expect(fails[0]).toContain("orchestrator.md");
    },
    120_000,
  );

  it(
    "the same JSON edit plus the merge ban deleted is red naming IN-01 and orchestrator.md: lost fact no-merge",
    () => {
      const c = sharedClone("rr-in01-launder-");
      dropBaselineFact(c, "orchestrator.md", "no-merge");
      edit(join(c, "agent-factory", "roles", "orchestrator.md"), (s) => s.replace(MERGE_BAN, ""));
      const r = runIn(c, "scripts/check-role-rules.js");
      expect(r.status, r.stdout).toBe(1);
      expect(r.stdout).toMatch(/^ {2}FAIL {2}.*IN-01/m);
      expect(r.stdout).toContain("orchestrator.md: lost fact no-merge");
    },
    120_000,
  );

  it(
    "on that tampered clone check-diff-disposition is red through the stand-in",
    () => {
      const c = sharedClone("rr-in01-gate-");
      dropBaselineFact(c, "orchestrator.md", "no-merge");
      edit(join(c, "agent-factory", "roles", "orchestrator.md"), (s) => s.replace(MERGE_BAN, ""));
      const r = runIn(c, "scripts/check-diff-disposition.js");
      expect(r.status, r.stdout).toBe(1);
      expect(r.stdout).toContain("role-rule inventory stand-in failed");
    },
    // One check-diff-disposition run on a shared clone: 114 s (ci 50817854200), 156 s, red at 120 s
    // (ci 50820554146) and 88 s (ci 50865812523) on windows-latest (Phase 50, W50-T030).
    TIMEOUT_ONE_DISPOSITION_RUN_MS,
  );

  it("a plain mirror with no git history stays green and prints the IN-01 NOTE", () => {
    const m = makeMirror("rr-in01-nogit-");
    const r = runGate(m, [], { GIT_CEILING_DIRECTORIES: dirname(m) });
    expect(r.status, r.stdout).toBe(0);
    const lines = in01Lines(r.stdout);
    expect(lines.length, r.stdout).toBe(1);
    expect(lines[0]).toMatch(/^ {2}NOTE {2}/);
    expect(lines[0]).toContain("not compared with git (IN-01)");
  });
});

// ---------------------------------------------------------------------------
// IN-05 (plan 40-22, decision 2026-11-03). On a shallow history the IN-01 content check printed a NOTE and
// passed, so a laundered baseline would go unseen if CI stopped fetching the full history. A shallow
// repository is now a FAIL naming `fetch-depth: 0`. A repository whose history lacks the start commit, and
// a tree with no git history (the hermetic mirrors, which CI runs with CI=true), keep the NOTE.
// ---------------------------------------------------------------------------

const gitIn = (dir: string, args: readonly string[]): string =>
  execFileSync(
    "git",
    ["-C", dir, "-c", "user.name=grugops-test", "-c", "user.email=test@example.invalid", "-c", "commit.gpgsign=false", ...args],
    { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
  );

/** A mirror made into a git repository with two commits, the second touching one mirror file. */
function mirrorRepo(prefix: string): string {
  const m = makeMirror(prefix);
  gitIn(m, ["init", "-q"]);
  gitIn(m, ["add", "-A"]);
  gitIn(m, ["commit", "-q", "-m", "mirror one"]);
  writeFileSync(join(m, "agent-factory", "checklists", "in05-second-commit.txt"), "second commit\n");
  gitIn(m, ["add", "-A"]);
  gitIn(m, ["commit", "-q", "-m", "mirror two"]);
  return m;
}

describe("IN-05: a shallow history is a FAIL, not a NOTE (gap round 3)", () => {
  it(
    "a depth-1 clone of a two-commit mirror repository is red naming the shallow history and fetch-depth: 0",
    () => {
      const src = mirrorRepo("rr-in05-src-");
      const dest = join(freshTmp("rr-in05-shallow-"), "clone");
      execFileSync("git", ["clone", "-q", "--depth", "1", pathToFileURL(src).href, dest], { stdio: "ignore" });
      // The premise first, so the case cannot pass on a clone that is not shallow.
      expect(gitIn(dest, ["rev-parse", "--is-shallow-repository"]).trim()).toBe("true");
      const r = runGate(dest);
      expect(r.status, r.stdout).toBe(1);
      expect(r.stdout).toContain("(IN-05)");
      expect(r.stdout).toContain("shallow");
      expect(r.stdout).toContain("fetch-depth: 0");
    },
    120_000,
  );

  it(
    "the non-shallow mirror repository, whose history lacks the start commit, stays green with one IN-01 NOTE",
    () => {
      const src = mirrorRepo("rr-in05-full-");
      expect(gitIn(src, ["rev-parse", "--is-shallow-repository"]).trim()).toBe("false");
      const r = runGate(src);
      expect(r.status, r.stdout).toBe(0);
      const lines = in01Lines(r.stdout);
      expect(lines.length, r.stdout).toBe(1);
      expect(lines[0]).toMatch(/^ {2}NOTE {2}/);
      expect(r.stdout).not.toContain("IN-05");
    },
    120_000,
  );
});

// ---------------------------------------------------------------------------
// IN-03 (plan 40-19). deriveAllAt listed paths relative to `-C root` but read each blob with
// `git show <sha>:<path>`, which resolves from the repository root, and split a quoted, newline-separated
// listing. A kit inside a subdirectory of a repository, with a non-ASCII file name, must derive the same
// facts out of git as out of its working tree.
// ---------------------------------------------------------------------------

describe("IN-03: deriveAllAt from a subdirectory and a non-ASCII path", () => {
  it("a kit under kit/ with a non-ASCII seed file derives the same facts out of git as from the working tree", () => {
    const repo = freshTmp("rr-in03-");
    const kit = join(repo, "kit");
    for (const rel of DERIVATION_PATHS) {
      const dst = join(kit, rel);
      mkdirSync(dirname(dst), { recursive: true });
      cpSync(join(ROOT, rel), dst, { recursive: true });
    }
    writeFileSync(join(kit, "agent-factory", "seed", "memory-bank", "notes-ü.md"), "# Notes\n\nA seed file with a non-ASCII name.\n");
    execFileSync("git", ["-c", "init.defaultBranch=main", "init", "-q", repo], { encoding: "utf8" });
    execFileSync("git", ["-C", repo, "add", "."], { encoding: "utf8" });
    const id = ["-c", "user.name=t", "-c", "user.email=t@example.invalid", "-c", "commit.gpgsign=false"];
    execFileSync("git", ["-C", repo, ...id, "commit", "-q", "-m", "kit in a subdirectory"], { encoding: "utf8" });
    const sha = execFileSync("git", ["-C", repo, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
    const fromTree = deriveAll(kit);
    // (Plan 47-14, 2026-12-03, D-27) moved by one: consultant.md joins the role corpus (20 roles + the protocol).
    expect(Object.keys(fromTree).length).toBe(21);
    expect(deriveAllAt(kit, sha)).toEqual(fromTree);
  });
});

// ---------------------------------------------------------------------------
// Post-baseline roles (plan 47-03, RESEARCH Pitfall 2). A role born after PHASE_40_START_COMMIT can never
// be in the baseline, so POST_BASELINE_ROLES admits it by a reasoned row. The row spares only the
// fact-loss comparison; every end-state check still runs on the role, and the list is checked two-sided.
//
// THE SWAP. ROLE_COUNT is a pinned constant (20 since plan 47-14), so a mirror holding a 21st role fails the
// corpus count for a reason this plan does not test. Each planted mirror therefore removes factory-coach.md (not a
// D13_CODING_ROLES member, owns no board move, is no column's Exit owner) from disk and from the mirror's
// baseline JSON, then plants the probe: the corpus stays at ROLE_COUNT + 1, and the probe and consultant.md
// (admitted by its committed row since plan 47-14) are the files the baseline does not hold. The mirror has
// no git history, so the baseline is read as written (NOTE).
//
// THE SEAM. The committed list holds only the consultant row, so a listed probe goes through runCheckForTest,
// which runs the CLI's own inventory and end-state code in process with the committed rows plus the probe's. Case (f) proves the seam and
// the CLI print the same lines.
// ---------------------------------------------------------------------------

const PROBE = "planted-consult-probe.md";
const PROBE_ROW = { name: PROBE, why: "test plant: a role born after the Phase 40 baseline (plan 47-03)" };
const SWAPPED_OUT = "factory-coach.md";

const PROBE_TEXT = [
  "---",
  "tier: core",
  "---",
  "",
  "# Role: Consult Probe",
  "",
  "## One job",
  "Answer one planted question.",
  "",
  "## Activates when",
  "The test plants this file.",
  "",
  "## Reads",
  "Nothing beyond the question.",
  "",
  "## Responsibilities",
  "1. Mark an unknown command `UNKNOWN - verify`.",
  "",
  "## Output",
  "One observation.",
  "",
  "## Board moves",
  "You own no board move.",
  "",
  "## Trace updates",
  "None.",
  "",
  "## Hard limits",
  "- Never fabricate a source or a result.",
  "",
  "## Stop when",
  "- The observation is written.",
  "",
].join("\n");

/** A mirror with factory-coach.md swapped out (disk and baseline) and the probe planted in its place. */
function probeMirror(prefix: string, text: string = PROBE_TEXT): string {
  const m = makeMirror(prefix);
  rmSync(role(m, SWAPPED_OUT));
  const bp = join(m, BASELINE_REL);
  const b = JSON.parse(readFileSync(bp, "utf8"));
  if (!(SWAPPED_OUT in b.files)) throw new Error(`${SWAPPED_OUT} is not in the baseline — the swap is vacuous`);
  delete b.files[SWAPPED_OUT];
  writeFileSync(bp, serializeBaseline(b));
  writeFileSync(role(m, PROBE), text);
  return m;
}

describe("post-baseline roles (47-03)", () => {
  // (Plan 47-14, 2026-12-03, D-27) MOVED: the committed list holds the consultant's row, so every seam case below
  // passes the committed rows with its own, and the committed CLI's probe case reads one row short of the corpus.
  it("the committed list holds exactly the consultant row at this commit", () => {
    expect(POST_BASELINE_ROLES.map((r) => r.name)).toEqual(["consultant.md"]);
    expect(POST_BASELINE_ROLES[0]?.why).toMatch(/Phase 47/);
  });

  it("(a) the planted role unlisted is red with the add-a-row finding (committed CLI)", () => {
    const m = probeMirror("rr-pb-unlisted-");
    const r = runGate(m);
    expect(r.status, r.stdout).toBe(1);
    expect(r.stdout).toContain(
      `${PROBE}: a role file absent from the baseline at PHASE_40_START_COMMIT and from POST_BASELINE_ROLES — ` +
        "add a POST_BASELINE_ROLES row with its why",
    );
    // The Pitfall 2 refusal: the unlisted probe is not visited, so the scan set is short.
    // (Plan 47-14, 2026-12-03, D-27) moved by one: consultant.md is visited through its committed row.
    expect(r.stdout).toContain("role-rule inventory: visited 20 of 21 elements — the scan set is short");
  });

  it("(b) the planted role listed passes the inventory with visited equal to expected, and its end state", () => {
    const m = probeMirror("rr-pb-listed-");
    const r = runCheckForTest(m, [...POST_BASELINE_ROLES, PROBE_ROW]);
    expect(r.fails, r.output).toBe(0);
    // (Plan 47-14, 2026-12-03, D-27) the consultant's committed row plus the probe's.
    expect(r.output).toContain("post-baseline roles: 2 declared row(s), every role file is in the baseline or declared (47-03)");
    expect(r.output).toContain(`${PROBE}: post-baseline role (POST_BASELINE_ROLES), no fact-loss comparison`);
    // (Plan 47-14, 2026-12-03, D-27) moved by one: consultant.md joins the role corpus (20 roles + the protocol).
    expect(r.output).toContain("role-rule inventory: 0 findings over 21/21 elements");
    // (Plan 47-14, 2026-12-03, D-27) moved by one: consultant.md joins the role corpus (20 roles + the protocol).
    expect(r.output).toContain("role end state: 0 findings over 20/20 elements");
  });

  it("(c) the planted role listed but missing `## Board moves` still fails the D-08 heading order", () => {
    const m = probeMirror("rr-pb-d08-", PROBE_TEXT.replace("## Board moves\nYou own no board move.\n\n", ""));
    const r = runCheckForTest(m, [...POST_BASELINE_ROLES, PROBE_ROW]);
    expect(r.fails, r.output).toBeGreaterThan(0);
    // (Plan 47-14, 2026-12-03, D-27) moved by one: consultant.md joins the role corpus (20 roles + the protocol).
    expect(r.output).toContain("role-rule inventory: 0 findings over 21/21 elements");
    expect(r.output).toContain(`${PROBE}: required headings out of order (D-08)`);
  });

  it("(d) the planted role listed but missing the no-fabrication fact still fails the D-36 fact check", () => {
    const m = probeMirror("rr-pb-d36-", PROBE_TEXT.replace("- Never fabricate a source or a result.", "- Cite every source."));
    const r = runCheckForTest(m, [...POST_BASELINE_ROLES, PROBE_ROW]);
    expect(r.fails, r.output).toBeGreaterThan(0);
    // (Plan 47-14, 2026-12-03, D-27) moved by one: consultant.md joins the role corpus (20 roles + the protocol).
    expect(r.output).toContain("role-rule inventory: 0 findings over 21/21 elements");
    expect(r.output).toContain(`${PROBE}: missing fact no-fabrication — every role must carry it (D-36)`);
  });

  it("(e) a listed name with no role file is red naming the name and the remedy", () => {
    const m = makeMirror("rr-pb-ghost-");
    const r = runCheckForTest(m, [{ name: "ghost-role.md", why: "a row whose role was never added" }]);
    expect(r.fails, r.output).toBeGreaterThan(0);
    expect(r.output).toContain("POST_BASELINE_ROLES lists ghost-role.md, which is not a role file in listRoles — remove the row");
  });

  it("a listed name the baseline holds is red, and its fact loss is still named", () => {
    const m = makeMirror("rr-pb-held-");
    edit(role(m, "qe-e2e.md"), (s) => s.split("UNKNOWN - verify").join("unknown"));
    const r = runCheckForTest(m, [...POST_BASELINE_ROLES, { name: "qe-e2e.md", why: "an attempt to spare an existing role" }]);
    expect(r.fails, r.output).toBeGreaterThan(0);
    expect(r.output).toContain("POST_BASELINE_ROLES lists qe-e2e.md, which the baseline at PHASE_40_START_COMMIT already holds");
    expect(r.output).toContain("qe-e2e.md: lost fact unknown-verify");
  });

  it("an empty why and a duplicate row are each red", () => {
    const m = probeMirror("rr-pb-why-");
    const r = runCheckForTest(m, [{ name: PROBE, why: "  " }, PROBE_ROW]);
    expect(r.fails, r.output).toBeGreaterThan(0);
    expect(r.output).toContain(`POST_BASELINE_ROLES row ${PROBE} has an empty why`);
    expect(r.output).toContain(`POST_BASELINE_ROLES lists ${PROBE} twice — remove the duplicate row`);
  });

  it("postBaselineFindings is empty for the live roles against the committed baseline", () => {
    const b = JSON.parse(readFileSync(join(ROOT, BASELINE_REL), "utf8"));
    expect(postBaselineFindings(POST_BASELINE_ROLES, listRoles(ROOT), Object.keys(b.files))).toEqual([]);
  });

  it("(f) the live tree with the committed list prints the same PASS verdict, and the seam prints the CLI's lines", () => {
    const live = runGate(ROOT);
    expect(live.status, live.stdout).toBe(0);
    // (Plan 47-14, 2026-12-03, D-27) 0 -> 1 declared row: the consultant.
    expect(live.stdout).toContain("post-baseline roles: 1 declared row(s), every role file is in the baseline or declared (47-03)");
    // (Plan 47-14, 2026-12-03, D-27) moved by one: consultant.md joins the role corpus (20 roles + the protocol).
    expect(live.stdout).toContain("role-rule inventory: 0 findings over 21/21 elements");
    // (Plan 47-14, 2026-12-03, D-27) moved by one: consultant.md joins the role corpus (20 roles + the protocol).
    expect(live.stdout).toContain("role end state: 0 findings over 20/20 elements");
    expect(live.stdout).toContain("ALL CHECKS PASSED");
    const m = makeMirror("rr-pb-parity-");
    const seam = runCheckForTest(m, POST_BASELINE_ROLES);
    expect(seam.fails, seam.output).toBe(0);
    expect(runGate(m).stdout).toContain(seam.output.trim());
  });
});
