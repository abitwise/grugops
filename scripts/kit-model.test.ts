// kit-model.test.ts — KIT-01 oracle for the kit-set derivation authority (scripts/kit-model.ts).
//
// kit-model is the single answer to "which roles and workflows exist". Every guard, validator and
// generator in this phase is measured against it, so its three properties have to be pinned by
// tests that fail if any one is weakened:
//
//   (1) FILTERS — roles are `.md` and NOT `_`-prefixed (that single rule is what makes the count 17
//       and not 18: `_role-switch-protocol.md` is the sole exclusion); workflows are `NN-*.md`.
//   (2) ORDERING — both lists are `.sort()`ed, so two runs over the same tree yield identical arrays
//       and no derived consumer's output ordering can depend on readdirSync order.
//   (3) VACUITY REFUSAL (D-21 tier 1) — an unreadable or empty kit directory THROWS naming the
//       directory. It never returns []. An empty scan set passes every downstream guard, which is
//       exactly the fully-green-suite-over-a-broken-tree defect this milestone exists to delete.
//
// The failure paths CANNOT be exercised against the live tree — the live tree is exactly 17/19 and
// perfectly well-formed. So every throw case builds a throwaway kit root with mkdtempSync and plants
// the defect there. NOTHING outside the temp dir is read or mutated by those cases. Only the two
// live-tree cases at the end touch the real kit, and they are read-only.
//
// Drives the COMMITTED compiled scripts/kit-model.js (never the .ts) — the repo idiom, and the
// artifact every consumer actually imports.

import { describe, it, expect, afterAll } from "vitest";
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  rmSync,
  symlinkSync,
  chmodSync,
  readdirSync,
  readFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";

import {
  listRoles,
  listWorkflows,
  listRoleDisplayNames,
  listWorkflowDisplayNames,
  listAgentAdapters,
  listSkillAdapters,
  listPackagingTemplates,
  listPluginSkillAdapters,
  listPluginDefaultComponentFiles,
  listPluginExemptComponentFiles,
  pluginForbiddenComponentKeys,
  partitionPluginComponentClaims,
  pluginForbiddenComponentSubpaths,
  spawnGrantScan,
  spawnGrantScanPrefix,
  SPAWN_GRANT_SCAN_PARTS,
  PLUGIN_MANIFEST_COMPONENT_SCHEMA,
  PLUGIN_MANIFEST_COMPONENT_COUNT,
  PLUGIN_COMPONENT_COVERED_ELSEWHERE,
  PLUGIN_COMPONENT_EXEMPT,
  PLUGIN_COMPONENT_COVERED_ELSEWHERE_COUNT,
  PLUGIN_COMPONENT_EXEMPT_COUNT,
  ROLE_COUNT,
  WORKFLOW_COUNT,
  SKILL_ADAPTER_COUNT,
  PLUGIN_SKILL_ADAPTER_COUNT,
  SPAWN_GRANT_SCAN_COUNT,
  MAX_WALK_ENTRIES,
  INVARIANT,
  AGENT_ADAPTER_PREFIX,
  LEVELED_ROLE_COUNT,
  LENS_ROLE_COUNT,
  LENS_ADAPTER_COUNT,
  listAgentAdapterSpecs,
  listAgentAdapterNames,
} from "./kit-model.js";
// A test may import the state-layout authority; only the hand-mirrored production modules may not
// (36-RESEARCH Pitfall 8). The every-carrier case below holds each copy of the clause to it.
import {
  LEGACY_FALLBACK_CLAUSE,
  LEGACY_STATE_ROOT_REL,
  STATE_ROOT_REL,
} from "../install/state-layout.js";

const tmpDirs: string[] = [];
afterAll(() => {
  for (const d of tmpDirs) rmSync(d, { recursive: true, force: true });
});

// Build a throwaway kit root. `roles`/`workflows` are the filenames to plant; passing `null` means
// "do not create that directory at all" (the unreadable-directory case), and `[]` means "create it
// empty" (the vacuous-set case). The two are DIFFERENT failure modes and both must throw.
function kitRoot(roles: string[] | null, workflows: string[] | null): string {
  const root = mkdtempSync(join(tmpdir(), "grugops-kit-model-"));
  tmpDirs.push(root);
  for (const [sub, files] of [
    ["agent-factory/roles", roles],
    ["agent-factory/workflows", workflows],
  ] as const) {
    if (files === null) continue;
    const dir = join(root, sub);
    mkdirSync(dir, { recursive: true });
    for (const f of files) writeFileSync(join(dir, f), "# placeholder\n");
  }
  return root;
}

// Build a throwaway root carrying ONLY `.claude/agents`. Entries are relative paths, so a nested
// plant is written as `extra/rogue.md` and the parent directories are created for it. `null` means
// "do not create the directory at all" (unreadable), `[]` means "create it empty" (vacuous).
function adapterRoot(agents: string[] | null): string {
  const root = mkdtempSync(join(tmpdir(), "grugops-kit-model-adapters-"));
  tmpDirs.push(root);
  if (agents !== null) {
    const dir = join(root, ".claude/agents");
    mkdirSync(dir, { recursive: true });
    for (const rel of agents) {
      const file = join(dir, rel);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, "---\nname: fixture\n---\nplaceholder\n");
    }
  }
  return root;
}

// Same shape for `.claude/skills`. Entries are relative paths, so `a/SKILL.md` is a normal skill and
// `a/b/SKILL.md` is a nested one.
function skillRoot(skills: string[] | null): string {
  const root = mkdtempSync(join(tmpdir(), "grugops-kit-model-skills-"));
  tmpDirs.push(root);
  if (skills !== null) {
    const dir = join(root, ".claude/skills");
    mkdirSync(dir, { recursive: true });
    for (const rel of skills) {
      const file = join(dir, rel);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, "---\nname: fixture\n---\nplaceholder\n");
    }
  }
  return root;
}

// makeSymlinkDag — the WR-01 shape: a CROSS-LINKED DIRECTORY DAG WITH NO CYCLE ANYWHERE.
//
// `d0 .. dn` are real sibling directories under `dir`; each `di` holds TWO forward symlinks (`a`
// and `b`) pointing at `d(i+1)`, and `dn` holds one leaf `.md` file. Every link points FORWARD, so
// no directory ever repeats on a recursion path and the per-path ancestor stack correctly answers
// "no cycle" at every single step. The number of DISTINCT RELATIVE PATHS to the leaf nevertheless
// DOUBLES with each added directory. That is the entire WR-01 argument in one fixture: a correct
// cycle answer is not a work bound, and only a separate work bound bounds this.
//
// install/install.test.ts carries a helper of the same name and shape. The two test files share no
// helper module today; adding one is out of scope for this round.
function makeSymlinkDag(dir: string, n: number): void {
  for (let i = 0; i <= n; i++) mkdirSync(join(dir, `d${i}`), { recursive: true });
  for (let i = 0; i < n; i++) {
    symlinkSync(join("..", `d${i + 1}`), join(dir, `d${i}`, "a"));
    symlinkSync(join("..", `d${i + 1}`), join(dir, `d${i}`, "b"));
  }
  writeFileSync(join(dir, `d${n}`, "leaf.md"), "---\nname: leaf\n---\n");
}

describe("kit-model (KIT-01 kit-set derivation authority)", () => {
  // ── (1) filters ──────────────────────────────────────────────────────────────────────────────
  it("listRoles keeps only non-underscore .md entries (the `_` rule is what makes the count 17)", () => {
    const root = kitRoot(
      [
        "orchestrator.md",
        "ba-pm.md",
        "_role-switch-protocol.md",
        "_draft.md",
        "README.txt",
        "notes",
      ],
      ["00-a.md"],
    );
    expect(listRoles(root)).toEqual(["ba-pm.md", "orchestrator.md"]);
  });

  it("listRoles returns filenames WITH the .md extension (the pinned return shape)", () => {
    const root = kitRoot(["orchestrator.md"], ["00-a.md"]);
    expect(listRoles(root)).toEqual(["orchestrator.md"]);
  });

  it("listWorkflows keeps only two-digit-prefixed .md entries", () => {
    const root = kitRoot(
      ["orchestrator.md"],
      [
        "00-bootstrap.md",
        "18-compaction.md",
        "bootstrap.md",
        "1-single-digit.md",
        "README.md",
        "07-refinement.txt",
      ],
    );
    expect(listWorkflows(root)).toEqual(["00-bootstrap.md", "18-compaction.md"]);
  });

  // ── (2) ordering — sorted and repeatable, so readdirSync order never leaks to a consumer ──────
  it("listRoles is sorted and two calls on the same directory are deeply equal (ordering edge)", () => {
    // Planted in deliberately non-alphabetical order so an unsorted implementation would differ.
    const root = kitRoot(
      ["uat-planner.md", "agents-md-scribe.md", "orchestrator.md", "ba-pm.md"],
      ["00-a.md"],
    );
    const first = listRoles(root);
    const second = listRoles(root);
    expect(first).toEqual([
      "agents-md-scribe.md",
      "ba-pm.md",
      "orchestrator.md",
      "uat-planner.md",
    ]);
    expect(second).toEqual(first);
    expect(first).toEqual([...first].sort());
  });

  it("listWorkflows is sorted and two calls on the same directory are deeply equal", () => {
    const root = kitRoot(
      ["orchestrator.md"],
      ["12-release.md", "00-bootstrap.md", "09-daily-sweep.md"],
    );
    const first = listWorkflows(root);
    const second = listWorkflows(root);
    expect(first).toEqual([
      "00-bootstrap.md",
      "09-daily-sweep.md",
      "12-release.md",
    ]);
    expect(second).toEqual(first);
  });

  // ── (3) vacuity refusal (D-21 tier 1) — throws, NEVER returns [] ──────────────────────────────
  it("listRoles THROWS naming the directory when the roles directory is empty (never returns [])", () => {
    const root = kitRoot([], ["00-a.md"]);
    expect(() => listRoles(root)).toThrow(join(root, "agent-factory/roles"));
    expect(() => listRoles(root)).toThrow(/refusing to return an empty set/);
  });

  it("listRoles THROWS naming the directory when the roles directory does not exist", () => {
    const root = kitRoot(null, ["00-a.md"]);
    expect(() => listRoles(root)).toThrow(join(root, "agent-factory/roles"));
    expect(() => listRoles(root)).toThrow(/cannot read kit directory/);
  });

  it("listRoles THROWS when the roles directory holds only excluded entries (filtered to empty)", () => {
    // The directory is readable and non-empty, but EVERY entry is filtered out. A naive "did readdir
    // succeed?" check would pass here and hand a consumer an empty scan set.
    const root = kitRoot(["_role-switch-protocol.md", "README.txt"], ["00-a.md"]);
    expect(() => listRoles(root)).toThrow(/refusing to return an empty set/);
  });

  it("listWorkflows THROWS naming the directory when the workflows directory is empty", () => {
    const root = kitRoot(["orchestrator.md"], []);
    expect(() => listWorkflows(root)).toThrow(
      join(root, "agent-factory/workflows"),
    );
    expect(() => listWorkflows(root)).toThrow(/refusing to return an empty set/);
  });

  it("listWorkflows THROWS naming the directory when the workflows directory does not exist", () => {
    const root = kitRoot(["orchestrator.md"], null);
    expect(() => listWorkflows(root)).toThrow(
      join(root, "agent-factory/workflows"),
    );
    expect(() => listWorkflows(root)).toThrow(/cannot read kit directory/);
  });

  it("listWorkflows THROWS when the workflows directory holds only unprefixed entries", () => {
    const root = kitRoot(["orchestrator.md"], ["README.md", "notes.md"]);
    expect(() => listWorkflows(root)).toThrow(/refusing to return an empty set/);
  });

  // ── exported constants + the live tree ────────────────────────────────────────────────────────
  it("exports the exact expected cardinalities (ROLE_COUNT 20 / WORKFLOW_COUNT 22)", () => {
    // (Plan 39-05, 2026-10-29) 17 -> 18: the Tech Lead role (TIER-01).
    // (Plan 39-06, 2026-10-29) 18 -> 19: the Designer role (TIER-05).
    // (Plan 44-07, 2026-11-25) WORKFLOW_COUNT 19 -> 20: Workflow 20, upstream sources (UP-02 to UP-05).
    // (Plan 47-14, 2026-12-03, D-27) 19 -> 20: the Consultant role; WORKFLOW_COUNT 20 -> 21: Workflow 19, consult.
    // (Plan 51-08, 2026-12-27, D-24) WORKFLOW_COUNT 21 -> 22: Workflow 21, integration branch (BRANCH-04).
    expect(ROLE_COUNT).toBe(20);
    expect(WORKFLOW_COUNT).toBe(22);
  });

  it("the live kit derives exactly ROLE_COUNT roles and WORKFLOW_COUNT workflows", () => {
    // Read-only over the real tree, and the forcing function that keeps the constants honest: land
    // role #18 without walking the derived consumers and this case goes red.
    expect(listRoles().length).toBe(ROLE_COUNT);
    expect(listWorkflows().length).toBe(WORKFLOW_COUNT);
  });

  it("the live kit excludes _role-switch-protocol.md by the `_` rule", () => {
    const roles = listRoles();
    expect(roles).not.toContain("_role-switch-protocol.md");
    expect(roles).toContain("orchestrator.md");
    expect(roles).toEqual([...roles].sort());
  });
});

// ─────────────────────────────────────────────────────────────────────────────────────────────────
// D-40 — the DISPLAY-NAME derivations.
//
// D-13 said "derive the Technical Names from listRoles()/listWorkflows()". Those return FILENAMES,
// and the Technical Names the governed prose uses are DISPLAY names (`BA/PM`, not `ba-pm.md`). A
// filename-derived set would match nothing in the corpus, so the consumer would report a clean run
// over a set it structurally could never hit. These cases pin the correction's three properties:
//
//   (1) the display name is read off the heading, and the ORDER tracks the filename lister's;
//   (2) a file with no heading THROWS NAMING THE FILE — never a silently short array, because a
//       short array is the vacuous set arriving one element at a time;
//   (3) an empty roles/workflows directory reuses the EXISTING refusal wording rather than
//       inventing a second one, because membership is enumerated through the existing lister.
// ─────────────────────────────────────────────────────────────────────────────────────────────────

// A kit root whose files carry real headings. `roles`/`workflows` are `[filename, displayName]`
// pairs; a `null` display name plants a file with NO heading (the throw case).
function displayKitRoot(
  roles: [string, string | null][],
  workflows: [string, string | null][],
): string {
  const root = mkdtempSync(join(tmpdir(), "grugops-kit-model-display-"));
  tmpDirs.push(root);
  for (const [sub, prefix, files] of [
    ["agent-factory/roles", "# Role: ", roles],
    ["agent-factory/workflows", "# Workflow: ", workflows],
  ] as const) {
    const dir = join(root, sub);
    mkdirSync(dir, { recursive: true });
    for (const [f, display] of files) {
      const body =
        display === null
          ? "---\nkind: fixture\n---\n# Untitled\n\nno heading here\n"
          : `---\nkind: fixture\n---\n${prefix}${display}\n\nbody\n`;
      writeFileSync(join(dir, f), body);
    }
  }
  return root;
}

describe("kit-model display-name derivations (D-40)", () => {
  it("listRoleDisplayNames reads the `# Role: ` heading and tracks listRoles() order", () => {
    // Planted out of alphabetical order: the display names must come back in the order the FILENAME
    // lister sorts to, not in the order they were written.
    const root = displayKitRoot(
      [
        ["qe-e2e.md", "QE/E2E"],
        ["ba-pm.md", "BA/PM"],
        ["architect-design.md", "Architect/Design"],
        ["_draft.md", "Ignored Draft"],
      ],
      [["00-a.md", "Bootstrap greenfield"]],
    );
    expect(listRoles(root)).toEqual([
      "architect-design.md",
      "ba-pm.md",
      "qe-e2e.md",
    ]);
    expect(listRoleDisplayNames(root)).toEqual([
      "Architect/Design",
      "BA/PM",
      "QE/E2E",
    ]);
    // The `_` exclusion is INHERITED, not restated: the excluded draft contributes no display name.
    expect(listRoleDisplayNames(root)).not.toContain("Ignored Draft");
  });

  it("listWorkflowDisplayNames reads the `# Workflow: ` heading and tracks listWorkflows() order", () => {
    const root = displayKitRoot(
      [["orchestrator.md", "Orchestrator"]],
      [
        ["12-release.md", "Release"],
        ["00-bootstrap.md", "Bootstrap greenfield"],
        ["README.md", "Not A Workflow"],
      ],
    );
    expect(listWorkflows(root)).toEqual(["00-bootstrap.md", "12-release.md"]);
    expect(listWorkflowDisplayNames(root)).toEqual([
      "Bootstrap greenfield",
      "Release",
    ]);
  });

  it("listRoleDisplayNames THROWS NAMING THE FILE when one heading is missing (never a short array)", () => {
    // The load-bearing case. A `continue` here would return two names for three files, and every
    // downstream consumer would read that set as complete — the vacuous-set defect arriving one
    // element at a time rather than all at once.
    const root = displayKitRoot(
      [
        ["architect-design.md", "Architect/Design"],
        ["ba-pm.md", null],
        ["qe-e2e.md", "QE/E2E"],
      ],
      [["00-a.md", "Bootstrap greenfield"]],
    );
    expect(() => listRoleDisplayNames(root)).toThrow(
      join(root, "agent-factory/roles", "ba-pm.md"),
    );
    expect(() => listRoleDisplayNames(root)).toThrow(
      /carries no non-empty `# Role: ` heading/,
    );
    expect(() => listRoleDisplayNames(root)).toThrow(
      /display name cannot be invented/,
    );
  });

  it("listWorkflowDisplayNames THROWS NAMING THE FILE when one heading is missing", () => {
    const root = displayKitRoot(
      [["orchestrator.md", "Orchestrator"]],
      [
        ["00-bootstrap.md", "Bootstrap greenfield"],
        ["12-release.md", null],
      ],
    );
    expect(() => listWorkflowDisplayNames(root)).toThrow(
      join(root, "agent-factory/workflows", "12-release.md"),
    );
    expect(() => listWorkflowDisplayNames(root)).toThrow(
      /carries no non-empty `# Workflow: ` heading/,
    );
  });

  it("a heading present but EMPTY is refused exactly like an absent one", () => {
    // `# Role: ` with nothing after it is not a display name; returning "" would put an empty string
    // into a Technical Names set, which matches at every position in every line.
    const root = mkdtempSync(join(tmpdir(), "grugops-kit-model-display-"));
    tmpDirs.push(root);
    mkdirSync(join(root, "agent-factory/roles"), { recursive: true });
    mkdirSync(join(root, "agent-factory/workflows"), { recursive: true });
    writeFileSync(join(root, "agent-factory/roles/ba-pm.md"), "# Role:    \n");
    writeFileSync(
      join(root, "agent-factory/workflows/00-a.md"),
      "# Workflow: Bootstrap greenfield\n",
    );
    expect(() => listRoleDisplayNames(root)).toThrow(
      /carries no non-empty `# Role: ` heading/,
    );
  });

  it("an EMPTY roles directory reuses listRoles()' existing refusal, never a second wording", () => {
    // Membership is enumerated THROUGH listRoles(), so the D-21 tier-1 refusal is inherited. If this
    // case ever started reporting a new message, the derivation would have grown a second membership
    // rule — which is how two derivations come to disagree about what a role is.
    const root = kitRoot([], ["00-a.md"]);
    expect(() => listRoleDisplayNames(root)).toThrow(
      join(root, "agent-factory/roles"),
    );
    expect(() => listRoleDisplayNames(root)).toThrow(
      /refusing to return an empty set/,
    );
    const root2 = kitRoot(["orchestrator.md"], []);
    expect(() => listWorkflowDisplayNames(root2)).toThrow(
      /refusing to return an empty set/,
    );
  });

  it("the live kit derives exactly ROLE_COUNT role and WORKFLOW_COUNT workflow display names", () => {
    // Read-only over the real tree. The two-sided pin itself lives in guard_kit_counts (the split
    // kit-model.ts records); this is the forcing function that keeps the derivation honest.
    const roles = listRoleDisplayNames();
    const workflows = listWorkflowDisplayNames();
    expect(roles.length).toBe(ROLE_COUNT);
    expect(workflows.length).toBe(WORKFLOW_COUNT);
    // DISPLAY names, not filenames — the whole point of D-40.
    expect(roles).toContain("BA/PM");
    expect(roles).toContain("QE/E2E");
    expect(roles).toContain("Architect/Design");
    expect(roles.some((r) => r.endsWith(".md"))).toBe(false);
    expect(workflows.some((w) => w.endsWith(".md"))).toBe(false);
  });

  it("records the one-term-per-concept defect the workflow derivation surfaces (WP-09, for 29-08..10)", () => {
    // NOT a fix — an OBSERVATION pinned so the rewrite plans meet it rather than rediscover it.
    // Three of the nineteen workflow display names are lowercase while sixteen are sentence-case.
    // The heading IS the kit prose those plans rewrite, so the correction belongs there.
    // (Plan 44-07, 2026-11-25) Four of twenty: Workflow 20's display name `upstream sources` is the
    // name decision D-08 recorded, lowercase in the style of 16 to 18, so the observation grows by one.
    const lower = listWorkflowDisplayNames().filter(
      (w) => w[0] === w[0].toLowerCase() && w[0] !== w[0].toUpperCase(),
    );
    // (Plan 47-14, 2026-12-03, D-27) Five of twenty-one: Workflow 19's display name `consult` is
    // lowercase in the same style, so the observation grows by one.
    // (Plan 51-08, 2026-12-27, D-24) Six of twenty-two: Workflow 21's display name `integration branch` is
    // lowercase in the same style, so the observation grows by one.
    // In listWorkflows() order — 16-context-read-write, 17-task-claim, 18-context-compaction,
    // 19-consult, 20-upstream-sources, 21-integration-branch.
    expect(lower).toEqual([
      "context read/write",
      "task claim + schedule",
      "context compaction",
      "consult",
      "upstream sources",
      "integration branch",
    ]);
  });
});

// ─────────────────────────────────────────────────────────────────────────────────────────────────
// KIT-02 — the ADAPTER authority. The property that matters here is RECURSION, and it is not a
// stylistic preference: Claude Code discovers `.claude/agents/` recursively and takes agent identity
// only from frontmatter, so a file one directory deeper IS LOADED BY THE PLATFORM. Four separate
// non-recursive derivations could not see it, and a live coordinator planted there was reproduced
// passing the entire guard suite (27-REVIEW.md § CR-01). These cases pin the derivation that closes
// it: nested entries are members, nesting distinguishes members, and a vacuous set throws.
// ─────────────────────────────────────────────────────────────────────────────────────────────────
describe("kit-model listAgentAdapters (KIT-02 adapter derivation authority)", () => {
  it("returns a NESTED .md entry as a forward-slash relative path (the CR-01 bypass)", () => {
    const root = adapterRoot(["grugops-orchestrator.md", "extra/rogue.md"]);
    expect(listAgentAdapters(root)).toEqual([
      "extra/rogue.md",
      "grugops-orchestrator.md",
    ]);
  });

  it("keeps only .md entries, at any depth", () => {
    const root = adapterRoot([
      "grugops-ba-pm.md",
      "README.txt",
      "nested/notes.txt",
      "nested/deeper/grugops-rogue.md",
    ]);
    expect(listAgentAdapters(root)).toEqual([
      "grugops-ba-pm.md",
      "nested/deeper/grugops-rogue.md",
    ]);
  });

  it("two adapter paths differing ONLY by nesting are DISTINCT members, never merged", () => {
    // The same basename at two depths. A derivation that compared basenames — or that deduplicated
    // on the file name — would report one member here and silently lose the planted one.
    const root = adapterRoot([
      "grugops-orchestrator.md",
      "extra/grugops-orchestrator.md",
    ]);
    const got = listAgentAdapters(root);
    expect(got).toEqual([
      "extra/grugops-orchestrator.md",
      "grugops-orchestrator.md",
    ]);
    expect(got.length).toBe(2);
  });

  it("is sorted by FULL relative path and two calls on the same tree are deeply equal", () => {
    // Planted in deliberately non-alphabetical order so an unsorted implementation would differ, and
    // mixing depths so the specified order covers nested-vs-top-level rather than leaving it to
    // readdirSync.
    const root = adapterRoot([
      "z-last.md",
      "extra/deep/a.md",
      "a-first.md",
      "extra/b.md",
    ]);
    const first = listAgentAdapters(root);
    const second = listAgentAdapters(root);
    expect(first).toEqual([
      "a-first.md",
      "extra/b.md",
      "extra/deep/a.md",
      "z-last.md",
    ]);
    expect(second).toEqual(first);
    expect(first).toEqual([...first].sort());
  });

  it("THROWS naming the directory when the agents directory does not exist", () => {
    const root = adapterRoot(null);
    expect(() => listAgentAdapters(root)).toThrow(join(root, ".claude/agents"));
    expect(() => listAgentAdapters(root)).toThrow(/cannot read kit directory/);
  });

  it("THROWS naming the directory when the agents directory is empty (never returns [])", () => {
    const root = adapterRoot([]);
    expect(() => listAgentAdapters(root)).toThrow(join(root, ".claude/agents"));
    expect(() => listAgentAdapters(root)).toThrow(
      /refusing to return an empty set/,
    );
  });

  it("THROWS when the agents directory holds only non-markdown entries (filtered to empty)", () => {
    // Readable and non-empty, but every entry is filtered out — including a nested one, so the
    // recursion cannot rescue a naive "did readdir return something?" check.
    const root = adapterRoot(["README.txt", "nested/notes.json"]);
    expect(() => listAgentAdapters(root)).toThrow(
      /refusing to return an empty set/,
    );
    expect(() => listAgentAdapters(root)).toThrow(join(root, ".claude/agents"));
  });

  // ── D-29 / CR-03: the cycle answer bounds recursion; it must NOT narrow the set ──────────────
  //
  // These two cases attack the ancestor stack from both sides, because the two sites that answer
  // "have I already walked this real path?" previously failed in OPPOSITE directions: the
  // installer's twin (install/kit-source.ts srcNestedAdapterFiles) carried a GLOBAL visited set
  // that DROPPED a legitimate member, and this walk carried NO guard and recursed until the host
  // stopped it. A treatment that fixes only one direction fails one of these two cases.
  //
  // Run on every OS (Phase 50, plan 50-07): the symlink and cycle cases returned early on win32 for
  // the SeCreateSymbolicLink privilege; with the return removed they ran and passed on
  // windows-latest (windows-probe run 50919900829), where symlinkSync makes the link.

  it("a directory reachable by TWO paths contributes BOTH members — the guard bounds recursion, it does not narrow the set (CR-03)", () => {
    const root = adapterRoot(["real/x.md"]);
    const agents = join(root, ".claude/agents");
    // `alias` and `real` are ONE physical directory reached two ways. Members are reported at
    // RELATIVE paths, so these are TWO distinct members — and each is a member the installer must
    // be able to refuse BY NAME. A global visited set reports whichever readdirSync returned first
    // and silently drops the other, which is exactly the defect CR-03 reproduced in the twin.
    symlinkSync(join(agents, "real"), join(agents, "alias"));

    const got = listAgentAdapters(root);
    expect(got).toEqual(["alias/x.md", "real/x.md"]);
    expect(got.length).toBe(2);
    expect(got).toEqual([...got].sort());
  });

  // AMENDED BY D-36 (WR-04), DELIBERATELY. This case previously asserted that a cycle "yields the
  // REAL member set" — i.e. that the walk terminated and returned the members it could still see.
  // D-36 amends D-29's half of kit-model: termination that says NOTHING is this module's own
  // fail-closed posture inverted. Every other arm here that cannot fully account for a directory
  // throws naming it (readDirOrThrow, refuseEmpty, MAX_WALK_ENTRIES); the cycle arm was the one that
  // quietly returned a SHORTER set, and a short scan set passes every downstream guard exactly the
  // way a vacuous one does. The asserted OUTCOME therefore changes from a returned member set to a
  // NAMED THROW.
  //
  // WHAT THE ORIGINAL CASE WAS PINNING IS PRESERVED IN FULL, and that is why the shape below is
  // unchanged: the MANNER of termination belongs to this module and not to the host's
  // symlink-resolution limit or to the call stack. That is why both the one-link and the two-link
  // shapes are still exercised — pre-fix they failed DIFFERENTLY (ELOOP vs. RangeError), so a single
  // shape would pin only one of them — and why the time bound is still here.
  //
  // Do NOT weaken this to a returned set to make the old assertion pass again; that reverses D-36.
  it("a symlink CYCLE throws a NAMED error carrying the declined relative path, at one link and at two (D-36 amends D-29)", () => {
    // The time bound exists to make NON-TERMINATION A TEST FAILURE rather than a hung suite: a
    // regression that removes the ancestor stack must go red here, not stall CI until it is killed.
    //
    // Measured against the pre-D-29 walk on darwin / node v24: ONE `loop -> ..` link over this
    // one-adapter fixture returned THIRTY-TWO aliased members, terminating only because the
    // operating system's symlink-resolution limit made statSync throw ELOOP; TWO links threw
    // `RangeError: Maximum call stack size exceeded`. Both shapes are covered because they produced
    // DIFFERENT pre-fix behaviours, and a single shape would pin only one of them.
    for (const links of [1, 2]) {
      const root = adapterRoot(["real-adapter.md"]);
      const agents = join(root, ".claude/agents");
      // `loop -> ..` points at `.claude`, whose `agents` entry is the directory we are standing in:
      // a genuine cycle, not a mere alias. The declined path is therefore `loopN/agents` — asserted
      // by pattern rather than by a fixed N because readdirSync order decides which link is reached
      // first, and pinning the order would pin the filesystem rather than the contract.
      for (let i = 0; i < links; i++) symlinkSync("..", join(agents, `loop${i}`));

      // NAMED, not merely thrown: the message must carry the relative path the walk declined, or
      // the member set has disappeared without a name and WR-04 is back.
      expect(() => listAgentAdapters(root)).toThrow(/symlink cycle at loop\d\/agents/);
      // ...and it must be THIS module's error, not the host's ELOOP or a RangeError from the stack.
      expect(() => listAgentAdapters(root)).toThrow(/^kit-model: /);
      let caught: unknown;
      try {
        listAgentAdapters(root);
      } catch (e) {
        caught = e;
      }
      expect(caught).toBeInstanceOf(Error);
      expect((caught as Error).message).not.toMatch(/ELOOP|Maximum call stack/);
    }
  }, 15_000);

  // ── D-35 / WR-01: the WORK bound is a SEPARATE mechanism, pinned on BOTH sides of its threshold ─
  //
  // The ancestor stack above answers "is this a cycle on THIS path" and answers nothing about cost.
  // A symlink DAG has NO cycle and still yields exponentially many distinct relative paths — 15
  // directories each holding two forward links to their successor measured 32,767 members in 12.2
  // seconds against the pre-fix walk. This walk runs inside check-foundation-guards.js in CI, where
  // an unbounded walk HANGS the gate rather than failing it.
  //
  // Both fixtures below are sized FROM the imported MAX_WALK_ENTRIES constant, never from a
  // restated number: a later change to the bound must move these fixtures with it rather than leave
  // them asserting against a stale threshold.

  it(`a walk examining EXACTLY MAX_WALK_ENTRIES (${MAX_WALK_ENTRIES}) entries succeeds — the bound does not narrow membership (D-35)`, () => {
    // Exactly at the bound: the Nth entry examined is still under it. One entry fewer than the
    // refusal case below, so the two cases straddle the threshold with nothing between them.
    const root = adapterRoot([]);
    const dir = join(root, ".claude/agents");
    for (let i = 0; i < MAX_WALK_ENTRIES; i++) {
      writeFileSync(join(dir, `a${String(i).padStart(6, "0")}.md`), "---\nname: f\n---\n");
    }
    const got = listAgentAdapters(root);
    expect(got.length).toBe(MAX_WALK_ENTRIES);
    expect(got).toEqual([...got].sort());
  }, 60_000);

  it(`a walk examining ONE entry beyond MAX_WALK_ENTRIES (${MAX_WALK_ENTRIES + 1}) refuses BY NAME (D-35)`, () => {
    const root = adapterRoot([]);
    const dir = join(root, ".claude/agents");
    for (let i = 0; i < MAX_WALK_ENTRIES + 1; i++) {
      writeFileSync(join(dir, `a${String(i).padStart(6, "0")}.md`), "---\nname: f\n---\n");
    }
    // The refusal NAMES the bound and the directory. A silent truncation to MAX_WALK_ENTRIES
    // members would pass every downstream guard, which is the whole reason this throws.
    expect(() => listAgentAdapters(root)).toThrow(
      new RegExp(`examined more than MAX_WALK_ENTRIES=${MAX_WALK_ENTRIES}`),
    );
    expect(() => listAgentAdapters(root)).toThrow(dir);
  }, 60_000);

  it("the work bound refuses a CYCLE-FREE cross-linked DAG in bounded time, and the DAG is genuinely cycle-free (D-35, WR-01)", () => {
    // makeSymlinkDag builds the exact WR-01 shape. Its links all point FORWARD, so no directory
    // ever repeats on a recursion path: the ancestor stack correctly reports "no cycle" at every
    // step, which is precisely why the cycle answer cannot be what bounds this walk. Proof that the
    // two mechanisms are separate: this refusal must be the OVERFLOW error, never the cycle error.
    const root = adapterRoot([]);
    makeSymlinkDag(join(root, ".claude/agents"), 14);
    const t0 = Date.now();
    expect(() => listAgentAdapters(root)).toThrow(/examined more than MAX_WALK_ENTRIES/);
    expect(() => listAgentAdapters(root)).not.toThrow(/symlink cycle/);
    // Pre-fix this fixture enumerated 32,767 members in 12.2s and grew by a factor of two per added
    // directory. The wall-clock assertion is deliberately generous — it pins BOUNDEDNESS, not a
    // performance number that would go flaky on a loaded runner. Phase 50, W50-T118 (plan 50-10): the two walks took
    // 26 s, 33 s and 43 s on windows-latest in the full ci runs 50936617004, 50942475321 and 50948194116, where the
    // first bound of 30 s turned the last two red; the bound is the slowest plus a half. The walk is still bounded by
    // the MAX_WALK_ENTRIES overflow asserted above, which no wall clock decides.
    expect(Date.now() - t0).toBeLessThan(65_000);
  }, 130_000);

  it("the live tree derives one adapter per derived adapter name, all top-level and sorted", () => {
    // Read-only over the real tree. Deliberately NOT asserted against a separate adapter-count
    // constant: the KIT-03 oracle owns that number by comparing against the role corpus, and a second
    // constant asserting the same fact would be a second authority for it. (Plan 39-07) With one
    // leveled role the count is the derivation's, not ROLE_COUNT: one role yields three adapters.
    const adapters = listAgentAdapters();
    expect(adapters.length).toBe(listAgentAdapterNames().length);
    expect(adapters).toEqual([...adapters].sort());
    expect(adapters.every((rel) => !rel.includes("/"))).toBe(true);
    expect(adapters).toContain("grugops-orchestrator.md");
  });
});

describe("kit-model listSkillAdapters (KIT-02 skill derivation authority)", () => {
  it("keeps only files NAMED SKILL.md — the rule is the file name, not the depth", () => {
    const root = skillRoot([
      "grugops/SKILL.md",
      "grugops/README.md",
      "grugops-gate/SKILL.md",
      "not-a-skill/notes.md",
    ]);
    expect(listSkillAdapters(root)).toEqual([
      "grugops-gate/SKILL.md",
      "grugops/SKILL.md",
    ]);
  });

  it("returns a NESTED SKILL.md — a skill one level deeper is still a skill and is still seen", () => {
    const root = skillRoot(["grugops/SKILL.md", "vendor/extra/SKILL.md"]);
    expect(listSkillAdapters(root)).toEqual([
      "grugops/SKILL.md",
      "vendor/extra/SKILL.md",
    ]);
  });

  it("is sorted by full relative path and two calls on the same tree are deeply equal", () => {
    const root = skillRoot([
      "z-skill/SKILL.md",
      "a-skill/SKILL.md",
      "a-skill/deeper/SKILL.md",
    ]);
    const first = listSkillAdapters(root);
    const second = listSkillAdapters(root);
    expect(first).toEqual([
      "a-skill/SKILL.md",
      "a-skill/deeper/SKILL.md",
      "z-skill/SKILL.md",
    ]);
    expect(second).toEqual(first);
  });

  it("THROWS naming the directory when the skills directory does not exist", () => {
    const root = skillRoot(null);
    expect(() => listSkillAdapters(root)).toThrow(join(root, ".claude/skills"));
    expect(() => listSkillAdapters(root)).toThrow(/cannot read kit directory/);
  });

  it("THROWS naming the directory when the skills directory is empty (never returns [])", () => {
    const root = skillRoot([]);
    expect(() => listSkillAdapters(root)).toThrow(join(root, ".claude/skills"));
    expect(() => listSkillAdapters(root)).toThrow(
      /refusing to return an empty set/,
    );
  });

  it("THROWS when every skill directory holds no SKILL.md (filtered to empty)", () => {
    const root = skillRoot(["one/notes.md", "two/index.md"]);
    expect(() => listSkillAdapters(root)).toThrow(
      /refusing to return an empty set/,
    );
    expect(() => listSkillAdapters(root)).toThrow(join(root, ".claude/skills"));
  });

  it("a skill directory reachable by TWO paths contributes BOTH members (CR-03, the skill half)", () => {
    // Both exported callers share walkFilesRelative, so a regression in the cycle answer would be
    // invisible on this half if only the agent half were covered. Runs on every OS, as the agent-side
    // case.
    const root = skillRoot(["real/SKILL.md"]);
    const skills = join(root, ".claude/skills");
    symlinkSync(join(skills, "real"), join(skills, "alias"));

    const got = listSkillAdapters(root);
    expect(got).toEqual(["alias/SKILL.md", "real/SKILL.md"]);
    expect(got.length).toBe(2);
    expect(got).toEqual([...got].sort());
  });

  it("exports SKILL_ADAPTER_COUNT and the live tree derives exactly that many", () => {
    // The forcing function for the ONE derived set the KIT-03 oracle cannot cover: a skill adapter
    // has no role to compare against, so deleting a skill directory would otherwise just shrink the
    // set in silence.
    expect(SKILL_ADAPTER_COUNT).toBe(7);
    expect(listSkillAdapters().length).toBe(SKILL_ADAPTER_COUNT);
  });
});

// ---------------------------------------------------------------------------
// The PLUGIN-FORM skill lister (plan 27-34, closing CR-03's named instance).
//
// `skills/<n>/SKILL.md` at the repository root is what Claude Code loads for every `/plugin install`
// user. It sat in no derivation and no scan set at all, while guard_wr05's pass line asserted "no
// non-coordinator holds the spawn grant" over it.
// ---------------------------------------------------------------------------

// Build a throwaway root carrying ONLY the plugin-form `skills` tree. `null` means "do not create the
// directory at all" (unreadable), `[]` means "create it empty" (vacuous).
function pluginSkillRoot(skills: string[] | null): string {
  const root = mkdtempSync(join(tmpdir(), "grugops-kit-model-plugin-"));
  tmpDirs.push(root);
  if (skills !== null) {
    const dir = join(root, "skills");
    mkdirSync(dir, { recursive: true });
    for (const rel of skills) {
      const file = join(dir, rel);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, "---\nname: fixture\n---\nplaceholder\n");
    }
  }
  return root;
}

describe("kit-model listPluginSkillAdapters (the plugin-form distribution surface)", () => {
  it("returns the derived member set over a fixture — the rule is the FILE NAME, at any depth", () => {
    const root = pluginSkillRoot([
      "plan/SKILL.md",
      "plan/README.md",
      "gate/SKILL.md",
      "vendor/nested/SKILL.md",
      "not-a-skill/notes.md",
    ]);
    const got = listPluginSkillAdapters(root);
    expect(got).toEqual([
      "gate/SKILL.md",
      "plan/SKILL.md",
      "vendor/nested/SKILL.md",
    ]);
    // Sorted, so the scan order and every message built from it are byte-identical across runs and
    // platforms.
    expect(got).toEqual([...got].sort());
  });

  it("THROWS naming the directory when the plugin skills directory does not exist", () => {
    const root = pluginSkillRoot(null);
    expect(() => listPluginSkillAdapters(root)).toThrow(join(root, "skills"));
    expect(() => listPluginSkillAdapters(root)).toThrow(/cannot read kit directory/);
  });

  it("THROWS naming the directory when it is empty (never returns [])", () => {
    const root = pluginSkillRoot([]);
    expect(() => listPluginSkillAdapters(root)).toThrow(join(root, "skills"));
    expect(() => listPluginSkillAdapters(root)).toThrow(
      /refusing to return an empty set/,
    );
  });

  it("THROWS when the directory reads fine but the shape rule FILTERS it to empty", () => {
    // A vacuous scan set passes every downstream guard. The refusal is what keeps an empty plugin
    // tree from being read as "no plugin skills, therefore nothing to check".
    const root = pluginSkillRoot(["one/notes.md", "two/index.md"]);
    expect(() => listPluginSkillAdapters(root)).toThrow(
      /refusing to return an empty set/,
    );
    expect(() => listPluginSkillAdapters(root)).toThrow(join(root, "skills"));
  });

  it("exports PLUGIN_SKILL_ADAPTER_COUNT and the live tree derives exactly that many, both directions", () => {
    // The plugin tree has NO role corpus for the KIT-03 oracle to cross-check and no freshness gate,
    // so this count is its only deletion signal — the same argument SKILL_ADAPTER_COUNT makes, on a
    // surface with even less around it.
    expect(PLUGIN_SKILL_ADAPTER_COUNT).toBe(7);
    const live = listPluginSkillAdapters();
    expect(live.length).toBe(PLUGIN_SKILL_ADAPTER_COUNT);
    expect(live.length).not.toBe(PLUGIN_SKILL_ADAPTER_COUNT - 1);
    expect(live.length).not.toBe(PLUGIN_SKILL_ADAPTER_COUNT + 1);
  });
});

// ---------------------------------------------------------------------------
// THE PLUGIN-MANIFEST COMPONENT SCHEMA, ITS BUCKET PARTITION AND THE `hooks/` EXEMPTION
// (plan 27-37, D-46)
// ---------------------------------------------------------------------------
//
// WHAT THESE CASES REPLACE. Round 5 pinned this surface with three cases built over the hand-written
// two-element literal `["agents", "commands"]` — including a live-tree case asserting "both
// plugin-default component directories are absent". Its problem was never that it was wrong; it was
// TAUTOLOGICAL over the very literal under test, so it could only ever confirm the literal and never
// the class the floor's comment claimed to close. A case built over the thing under test proves the
// thing under test exists.
//
// The replacements are built over the DERIVED set and over the PARTITION, so they fail when the claim
// is broken rather than when the literal is edited.
describe("kit-model plugin-manifest component schema (D-46: derived, counted two-sided, partitioned)", () => {
  it("the schema's cardinality equals its constant, and the constant is 9", () => {
    // The two-sided FLOOR that makes this constant mean something lives in guard_kit_counts and is
    // exercised in scripts/check-foundation-guards.test.ts against scratch builds with an entry
    // removed and an entry added. This case pins the agreement; that one pins that the floor fires.
    expect(PLUGIN_MANIFEST_COMPONENT_COUNT).toBe(9);
    expect(PLUGIN_MANIFEST_COMPONENT_SCHEMA.length).toBe(
      PLUGIN_MANIFEST_COMPONENT_COUNT,
    );
    expect(PLUGIN_MANIFEST_COMPONENT_SCHEMA.length).not.toBe(
      PLUGIN_MANIFEST_COMPONENT_COUNT - 1,
    );
    expect(PLUGIN_MANIFEST_COMPONENT_SCHEMA.length).not.toBe(
      PLUGIN_MANIFEST_COMPONENT_COUNT + 1,
    );
  });

  it("the schema's keys are exactly the component-path fields CLAUDE.md documents as DIRECTORIES", () => {
    // Written out here as an INDEPENDENT reading of CLAUDE.md's "Format Schemas §1" field
    // enumeration, not by mapping over the schema — a corpus derived from the thing under test
    // confirms only that the thing exists. The eleven-field list minus `userConfig` (a configuration
    // schema) and `dependencies` (a dependency list); neither names a directory of loadable files.
    expect(PLUGIN_MANIFEST_COMPONENT_SCHEMA.map((e) => e.manifestKey)).toEqual([
      "agents",
      "commands",
      "skills",
      "hooks",
      "mcpServers",
      "lspServers",
      "outputStyles",
      "experimental.themes",
      "experimental.monitors",
    ]);
    // Every probe path is a FIXED LITERAL (ASVS V12) — non-empty, relative, and free of any traversal
    // segment, so joining it onto a supplied root can never escape that root.
    for (const entry of PLUGIN_MANIFEST_COMPONENT_SCHEMA) {
      expect(entry.probeDirs.length, entry.manifestKey).toBeGreaterThan(0);
      for (const d of entry.probeDirs) {
        expect(d, entry.manifestKey).not.toMatch(/(^\/)|(^\.\.)|(\/\.\.)|(^~)/);
        expect(d.length, entry.manifestKey).toBeGreaterThan(0);
      }
    }
    // The two `experimental.` keys probe BOTH candidate spellings, because the platform's default
    // directory name for them is an `UNKNOWN - verify` in this repository. Probing an absent
    // directory costs nothing; missing a loaded one is the defect class this schema closes.
    expect(
      PLUGIN_MANIFEST_COMPONENT_SCHEMA.find(
        (e) => e.manifestKey === "experimental.themes",
      )!.probeDirs,
    ).toEqual(["themes", "experimental/themes"]);
    expect(
      PLUGIN_MANIFEST_COMPONENT_SCHEMA.find(
        (e) => e.manifestKey === "experimental.monitors",
      )!.probeDirs,
    ).toEqual(["monitors", "experimental/monitors"]);
  });

  it("the three buckets PARTITION the schema — set identities, NEVER three counts summing to nine", () => {
    // WHY SET IDENTITIES AND NOT A COUNT IDENTITY, recorded in the case because it is the whole
    // reason the case is shaped this way: `|forbidden| + |covered| + |exempt| === |schema|` passes
    // while one member is claimed by TWO buckets and another by NONE. That is the same
    // within-part-substitution failure the spawn-grant composition's per-part SET equality exists to
    // catch, one level up, and a count would be blind to it in exactly the same way.
    const schemaKeys = PLUGIN_MANIFEST_COMPONENT_SCHEMA.map(
      (e) => e.manifestKey,
    );
    const forbidden = pluginForbiddenComponentKeys();
    const covered = PLUGIN_COMPONENT_COVERED_ELSEWHERE.map((c) => c.manifestKey);
    const exempt = PLUGIN_COMPONENT_EXEMPT.map((e) => e.manifestKey);

    // (1) the union of the three buckets IS the schema's key set — nothing unclaimed, nothing foreign
    expect([...forbidden, ...covered, ...exempt].sort()).toEqual(
      [...schemaKeys].sort(),
    );
    // (2) all three pairwise intersections are empty
    expect(forbidden.filter((k) => covered.includes(k))).toEqual([]);
    expect(forbidden.filter((k) => exempt.includes(k))).toEqual([]);
    expect(covered.filter((k) => exempt.includes(k))).toEqual([]);
    // (3) the forbidden set is exactly schema minus the other two, over the REAL values
    expect(forbidden).toEqual(
      schemaKeys.filter((k) => !covered.includes(k) && !exempt.includes(k)),
    );
    expect(forbidden).toEqual([
      "agents",
      "commands",
      "mcpServers",
      "lspServers",
      "outputStyles",
      "experimental.themes",
      "experimental.monitors",
    ]);
  });

  // ── (Plan 27-42, D-50, closing IN-03) THE PARTITION FLOOR'S THIRD ARM, MADE FALSIFIABLE ────────
  //
  // Two of the guard's three partition arms are falsifiable from the live code and do fail closed.
  // The third — a schema key claimed by NOBODY — is provably empty for every possible input to
  // today's code, because `pluginForbiddenComponentKeys()` computes `schema \ (covered U exempt)`.
  // The guard discloses that, correctly. What it could not do was EXERCISE the arm, so nobody knew
  // whether it would fire when the later hand-edit it exists for arrives. A future-proofing arm
  // nobody can test is a promise, not a floor.
  //
  // The predicate is therefore a pure function of four key-lists, and these cases hand it claim sets
  // it cannot receive in production. Every argument below is HAND-WRITTEN and names no derivation, so
  // the cases cannot follow the module if the module moves.

  it("the extracted partition predicate is PURE BY CONSTRUCTION — no filesystem call, no module-level derived constant", () => {
    // Source-inspected on the FUNCTION THAT ACTUALLY RUNS (the compiled .js this suite imports),
    // never on the .ts. Purity is what lets a case reach the arm production cannot; if the body ever
    // grows a read or reaches for a module constant, the arm stops being reachable from a case and
    // the floor quietly reverts to a promise.
    const body = partitionPluginComponentClaims.toString();
    for (const forbidden of [
      "readdirSync",
      "readFileSync",
      "statSync",
      "existsSync",
      "realpathSync",
      "process.",
      "import.meta",
      "PLUGIN_MANIFEST_COMPONENT_SCHEMA",
      "PLUGIN_COMPONENT_COVERED_ELSEWHERE",
      "PLUGIN_COMPONENT_EXEMPT",
      "pluginForbiddenComponentKeys",
      "DEFAULT_KIT_ROOT",
    ]) {
      expect(body, forbidden).not.toContain(forbidden);
    }
    // …and it is deterministic: same arguments, same answer, twice.
    const args = [
      ["a", "b", "c"],
      ["a"],
      ["b"],
      ["c"],
    ] as const;
    expect(partitionPluginComponentClaims(...args)).toEqual(
      partitionPluginComponentClaims(...args),
    );
  });

  // ── (27-50, IN-01 / D-56 item 5) THE MARKDOWN FACT HAS ONE STATEMENT, AND THE COUNT IS DERIVED ──

  it("IN-01 — the markdown-extension literal appears EXACTLY ONCE in kit-model.ts, in the constant's own declaration", () => {
    // WHAT THIS ENUMERATES, stated so the number is checkable rather than authoritative-sounding:
    // the occurrences of the EXACT four-character token `".md"` — quote, dot, m, d, quote — in this
    // module's source with COMMENT LINES REMOVED. Comments are excluded because a comment narrating
    // the fact (including the one directly above the declaration) would otherwise invalidate its own
    // assertion, which is the self-defeating shape this repository has already paid for once.
    //
    // The token is deliberately QUOTED on both sides, so `"SKILL.md"`, `".frontmatter.md"`,
    // `".template.md"` and isNumberedWorkflowFile's expression are OUTSIDE this set. Those are
    // different facts — a file name, two template suffixes and a shape rule — and folding them into
    // this constant would be one statement of four facts, the mirror image of the defect IN-01
    // names.
    //
    // TWO-SIDED, AND THAT IS THE POINT. `toBe(1)` fails when a new spelling of the literal appears
    // AND when the declaration itself is renamed away. A one-sided `toBeLessThan(2)` would pass on a
    // module that had deleted the constant entirely — an anti-drift device whose assertion goes
    // green precisely when the device is gone.
    const src = readFileSync(
      join(import.meta.dirname, "kit-model.ts"),
      "utf8",
    );
    const code = src
      .split("\n")
      .filter((l) => !l.trimStart().startsWith("//"))
      .join("\n");
    const LITERAL = '".md"';
    const occurrences = code.split(LITERAL).length - 1;
    expect(
      occurrences,
      `the markdown extension must be spelled exactly once — in \`const MARKDOWN_EXT = ".md";\` — and every rule must reach it through the constant`,
    ).toBe(1);
    // …and that one occurrence is the declaration, not some other site that happens to be alone.
    expect(code).toContain('const MARKDOWN_EXT = ".md";');
    // The three rules that turn on it are each present and each reach it through the constant, so
    // the corrected comment's enumeration is asserted rather than narrated.
    for (const site of [
      "f.endsWith(MARKDOWN_EXT) && !f.startsWith",
      "rel.endsWith(MARKDOWN_EXT)",
      "probe.files.filter((f) => f.endsWith(MARKDOWN_EXT))",
    ]) {
      expect(code, site).toContain(site);
    }
    // Non-vacuity: the derivation really does find occurrences of this token in this file, so a
    // typo in `LITERAL` cannot make the assertion pass by finding nothing anywhere.
    expect(src.split(LITERAL).length - 1).toBeGreaterThan(0);
  });

  // ── (round 6, IN-01 / plan 29-54) THE WORKFLOW MEMBERSHIP RULE HAS ONE STATEMENT ─────────────

  it("IN-01 — the numbered-workflow expression appears EXACTLY ONCE across scripts/*.ts, in isNumberedWorkflowFile", () => {
    // WHAT THIS ENUMERATES, so the number is checkable rather than authoritative-sounding: the
    // occurrences of the exact expression text `/^\d{2}-.+\.md$/` across EVERY `.ts` file in
    // scripts/, with comment lines removed. Comments are excluded for the reason the MARKDOWN_EXT
    // case above gives: a comment narrating the rule would otherwise invalidate its own assertion.
    //
    // WHY THE SCAN IS REPOSITORY-WIDE AND NOT MODULE-LOCAL. The finding IN-01 names is not "this
    // module states the rule twice" — it is that THREE files stated it, and each copy was in a
    // different file, so a module-local count would have reported one occurrence in each and been
    // green in all three. The unit of the property is the SCRIPTS TREE, so that is the unit scanned.
    //
    // THE SCAN SET IS DERIVED, AND ITS SIZE IS FLOORED. Reading the directory rather than listing
    // filenames is the point: a fourth copy typed into a NEW script is the case this exists to
    // catch, and a hand-listed set would not scan the file it arrived in. The floor is the guard
    // against the empty-denominator green — a readdir that returned nothing would otherwise report
    // zero occurrences and pass the wrong assertion for the right-looking reason.
    const scriptsDir = import.meta.dirname;
    const tsFiles = readdirSync(scriptsDir)
      .filter((f) => f.endsWith(".ts"))
      .sort();
    expect(
      tsFiles.length,
      "the scripts directory yielded no .ts files at all — the scan set is empty",
    ).toBeGreaterThan(10);

    const EXPRESSION = "/^\\d{2}-.+\\.md$/";
    const hits: string[] = [];
    for (const f of tsFiles) {
      const code = readFileSync(join(scriptsDir, f), "utf8")
        .split("\n")
        .filter((l) => !l.trimStart().startsWith("//"))
        .join("\n");
      const n = code.split(EXPRESSION).length - 1;
      for (let i = 0; i < n; i += 1) hits.push(f);
    }
    // TWO-SIDED, AND THAT IS THE POINT. `toEqual([...])` fails when a second copy appears anywhere in
    // the tree AND when the declaration itself is renamed or deleted — a one-sided "at most one"
    // would go green on the tree that had lost the rule entirely.
    expect(
      hits,
      "the numbered-workflow expression must be written exactly once, in isNumberedWorkflowFile in scripts/kit-model.ts, and every consumer must reach it through that predicate",
    ).toEqual(["kit-model.ts"]);
    // …and that one occurrence is the declaration itself, not some other site that happens to be alone.
    const modelCode = readFileSync(join(scriptsDir, "kit-model.ts"), "utf8");
    expect(modelCode).toContain(
      "export function isNumberedWorkflowFile(filename: string): boolean {",
    );
    // The three consumers each reach it through the predicate, so the declaration's comment
    // enumerates a checked set rather than a remembered one.
    for (const [file, site] of [
      ["kit-model.ts", ".filter(isNumberedWorkflowFile)"],
      ["generate-catalog.ts", "readdirSync(WORKFLOWS_DIR).filter(isNumberedWorkflowFile).sort()"],
      [
        "generate-catalog.test.ts",
        "readdirSync(join(ROOT, WORKFLOWS_SUBPATH)).filter(isNumberedWorkflowFile)",
      ],
    ] as const) {
      expect(readFileSync(join(scriptsDir, file), "utf8"), `${file}: ${site}`).toContain(site);
    }
    // Non-vacuity: the expression really is found somewhere by this spelling, so a typo in
    // `EXPRESSION` cannot make the assertion pass by finding nothing anywhere.
    expect(modelCode.split(EXPRESSION).length - 1).toBeGreaterThan(0);
  });

  it("the live schema and the live claims partition cleanly — three empty arms", () => {
    const result = partitionPluginComponentClaims(
      PLUGIN_MANIFEST_COMPONENT_SCHEMA.map((e) => e.manifestKey),
      pluginForbiddenComponentKeys(),
      PLUGIN_COMPONENT_COVERED_ELSEWHERE.map((c) => c.manifestKey),
      PLUGIN_COMPONENT_EXEMPT.map((e) => e.manifestKey),
    );
    expect(result).toEqual({ unclaimed: [], doubleClaimed: [], foreign: [] });
  });

  it("a claim set with a HOLE fires the unclaimed arm by name — the arm production cannot reach", () => {
    // `commands` is in the schema and in NO bucket. This is the state the guard's floor exists for
    // and the state today's computed forbidden set makes impossible; the case reaches it anyway.
    const result = partitionPluginComponentClaims(
      ["agents", "commands", "skills", "hooks"],
      ["agents"],
      ["skills"],
      ["hooks"],
    );
    expect(result.unclaimed).toEqual(["commands"]);
    expect(result.doubleClaimed).toEqual([]);
    expect(result.foreign).toEqual([]);
  });

  it("a claim set naming one key TWICE fires the double-claimed arm by name", () => {
    // `hooks` claimed as BOTH covered-elsewhere and exempt — exempted and covered at once.
    const result = partitionPluginComponentClaims(
      ["agents", "commands", "skills", "hooks"],
      ["agents", "commands"],
      ["skills", "hooks"],
      ["hooks"],
    );
    expect(result.doubleClaimed).toEqual(["hooks"]);
    expect(result.unclaimed).toEqual([]);
    expect(result.foreign).toEqual([]);
  });

  it("a claim set naming a key OUTSIDE the schema fires the foreign arm by name — reported ONCE, the contract stated here once", () => {
    // A bucket claiming `themes` — a probe DIRECTORY name, not a manifest key. An exemption for a
    // surface the schema does not carry bounds nothing.
    //
    // (Plan 27-46, D-53, closing IN-04) THE CONTRACT THIS PIN NOW STATES. The foreign arm reports
    // each claimed key the schema does not carry AT MOST ONCE, in FIRST-OCCURRENCE order across the
    // concatenated claim lists. This case supplies a single occurrence, so it pinned only the
    // one-of-one shape and could not observe a duplicate; the three cases below supply the
    // multiplicity it does not. The contract is stated HERE, once, and the cases below exercise it.
    const result = partitionPluginComponentClaims(
      ["agents", "commands", "skills", "hooks"],
      ["agents", "commands"],
      ["skills"],
      ["hooks", "themes"],
    );
    expect(result.foreign).toEqual(["themes"]);
    expect(result.unclaimed).toEqual([]);
    expect(result.doubleClaimed).toEqual([]);
  });

  // ── (Plan 27-46, D-53, closing IN-04) THE TWO ARMS SHARE ONE DE-DUPLICATION DISCIPLINE ──────────
  //
  // The double-claimed arm de-duplicates IMPLICITLY, because it filters over the SCHEMA's keys and a
  // schema key appears in that list once. The foreign arm filters over the CLAIMS and inherited their
  // multiplicity, so a key claimed by two buckets AND absent from the schema was interpolated into the
  // guard's failure message TWICE — and a key printed twice reads to a human as two findings. Only the
  // single-occurrence shape was pinned above, so nothing observed the duplicate: this repository's
  // standing rule is that a contract with no assertion behind it drifts, and this is a small instance
  // of it. These cases are that assertion.

  it("a foreign key claimed by TWO buckets is reported ONCE by the foreign arm — and ONCE by the double-claim arm (27-50, IN-02)", () => {
    // The exact call the planner measured against the COMMITTED compiled build, where it returned
    // `foreign: ["themes", "themes"]`. RED before the de-duplication, GREEN after.
    //
    // (27-50, IN-02 / D-56 item 6) THE `doubleClaimed: []` EXPECTATION THAT STOOD HERE PINNED A
    // BLIND SPOT AS BEHAVIOUR, AND THAT IS WHY IT MOVES. `themes` IS claimed by two buckets. The old
    // arm filtered over the schema alone, so it could not express a foreign double-claim at all, and
    // this line — added by the very plan that closed the foreign arm's duplication — recorded that
    // inexpressibility as the expected answer. An assertion that pins what a predicate CANNOT say is
    // not a pin, it is a lock. Both facts are now true of `themes` at once and each arm states one.
    const result = partitionPluginComponentClaims(
      ["agents"],
      ["themes"],
      ["themes"],
      [],
    );
    expect(result.foreign).toEqual(["themes"]);
    expect(result.unclaimed).toEqual(["agents"]);
    expect(result.doubleClaimed).toEqual(["themes"]);
  });

  // ── (27-50, IN-02 / D-56 item 6) THE THREE DISCRIMINATING SHAPES, SO THE WIDENING IS A FIX AND ──
  //    NOT A LOOSENING. Each row differs from its neighbours in exactly one respect, so a future
  //    edit that widens or narrows the domain fails on a named case rather than on a total.

  it("IN-02 discriminators — schema-and-doubled, foreign-and-doubled, foreign-and-single land in exactly the arms they belong in", () => {
    const ROWS: readonly {
      label: string;
      args: [string[], string[], string[], string[]];
      doubleClaimed: string[];
      foreign: string[];
      unclaimed: string[];
    }[] = [
      {
        // THE PRECISION EDGE. Widening the domain must not double-report the case the arm already
        // handled: a schema key claimed twice appears ONCE in the double-claim arm and NOT AT ALL in
        // the foreign arm, exactly as before.
        label: "a SCHEMA key claimed by two buckets",
        args: [["agents"], ["agents"], ["agents"], []],
        doubleClaimed: ["agents"],
        foreign: [],
        unclaimed: [],
      },
      {
        label: "a FOREIGN key claimed by two buckets — the shape IN-02 named",
        args: [["agents"], ["themes"], ["themes"], []],
        doubleClaimed: ["themes"],
        foreign: ["themes"],
        unclaimed: ["agents"],
      },
      {
        // The discriminator that stops the widening from becoming "every foreign key is a double
        // claim": one claim is one claim, whichever side of the schema it falls on.
        label: "a FOREIGN key claimed ONCE",
        args: [["agents"], ["themes"], [], []],
        doubleClaimed: [],
        foreign: ["themes"],
        unclaimed: ["agents"],
      },
      {
        label: "a FOREIGN key claimed by all THREE buckets — still reported once per arm",
        args: [["agents"], ["themes"], ["themes"], ["themes"]],
        doubleClaimed: ["themes"],
        foreign: ["themes"],
        unclaimed: ["agents"],
      },
    ];
    for (const row of ROWS) {
      const result = partitionPluginComponentClaims(...row.args);
      expect(result.doubleClaimed, `${row.label} — doubleClaimed`).toEqual(
        row.doubleClaimed,
      );
      expect(result.foreign, `${row.label} — foreign`).toEqual(row.foreign);
      expect(result.unclaimed, `${row.label} — unclaimed`).toEqual(
        row.unclaimed,
      );
      for (const [arm, keys] of Object.entries(result)) {
        expect(
          new Set(keys).size,
          `${row.label} — ${arm} reports a key more than once`,
        ).toBe(keys.length);
      }
    }
  });

  it("IN-02 — the widened double-claim arm's ORDER is schema-order then first-occurrence, over a deliberately NON-alphabetical input", () => {
    // The order the guard interpolates must be reproducible across two runs over one tree, and
    // "reproducible" is only a property if the expected sequence is NOT the sorted one — otherwise
    // the case cannot tell a stated order from an incidental alphabetical coincidence.
    const schema = ["zulu", "alpha"];
    const forbidden = ["zeta", "alpha", "zulu"];
    const covered = ["zeta", "mid", "alpha"];
    const exempt = ["zulu"];
    // concatenated claims : zeta, alpha, zulu, zeta, mid, alpha, zulu
    //   claimed twice     : zeta(2), alpha(2), zulu(2)   — mid(1) is not
    //   schema order      : zulu, alpha
    //   foreign order     : zeta, mid            (first occurrence, mid is single)
    const result = partitionPluginComponentClaims(
      schema,
      forbidden,
      covered,
      exempt,
    );
    expect(result.doubleClaimed).toEqual(["zulu", "alpha", "zeta"]);
    expect(result.doubleClaimed).not.toEqual([...result.doubleClaimed].sort());
    expect(result.foreign).toEqual(["zeta", "mid"]);
    expect(result.foreign).not.toEqual([...result.foreign].sort());
    // Two calls, byte-identical arrays — the property the guard's message depends on.
    expect(
      partitionPluginComponentClaims(schema, forbidden, covered, exempt),
    ).toEqual(result);
  });

  it("BOTH arms report each key AT MOST ONCE, over inputs carrying deliberate multiplicity in each (adjacency edge)", () => {
    // The invariant that goes red if a future edit reintroduces claim-multiplicity into EITHER arm.
    // `agents` is in the schema and claimed by all three buckets; `themes` is outside the schema and
    // claimed by all three. So the double-claimed arm's input and the foreign arm's input each carry
    // deliberate multiplicity, and neither arm may pass it through.
    const result = partitionPluginComponentClaims(
      ["agents", "commands"],
      ["agents", "themes"],
      ["agents", "themes"],
      ["agents", "themes"],
    );
    // (27-50, IN-02) `themes` is claimed by three buckets AND outside the schema, so it belongs in
    // BOTH arms once each. Before the domain widening the double-claim arm named only `agents` here
    // — the same inexpressibility, one case over.
    expect(result.doubleClaimed).toEqual(["agents", "themes"]);
    expect(result.foreign).toEqual(["themes"]);
    expect(result.unclaimed).toEqual(["commands"]);
    // Stated as the general property rather than only as the two literals above, so the case reads as
    // the invariant it is: no arm carries a key twice.
    for (const [arm, keys] of Object.entries(result)) {
      expect(new Set(keys).size, `${arm} reports a key more than once`).toBe(
        keys.length,
      );
    }
  });

  it("the de-duplicated foreign arm's order is FIRST-OCCURRENCE across the concatenated claim lists, and reproducible", () => {
    // The order is STATED, never incidental. A de-duplication whose iteration order is an
    // implementation detail makes the guard's failure message non-reproducible across two runs over
    // one tree — a new defect traded for a cosmetic one — and every derivation in kit-model.ts either
    // sorts or preserves a stated order for exactly this reason.
    //
    // The expectation below is deliberately NOT sorted order: sorted would be
    // [alpha, beta, mid, zeta]. Asserting the first-occurrence sequence is what distinguishes "the
    // order is first-occurrence" from "the order happens to be alphabetical today".
    const schema = ["agents"];
    const forbidden = ["zeta", "alpha"];
    const covered = ["alpha", "mid"];
    const exempt = ["zeta", "beta"];
    // concatenated claims: zeta, alpha, alpha, mid, zeta, beta
    //   first-occurrence:  zeta, alpha,        mid,       beta
    const result = partitionPluginComponentClaims(
      schema,
      forbidden,
      covered,
      exempt,
    );
    expect(result.foreign).toEqual(["zeta", "alpha", "mid", "beta"]);
    expect(result.foreign).not.toEqual([...result.foreign].sort());
    // …and repeated calls agree, so two gate runs over one tree produce byte-identical output.
    expect(
      partitionPluginComponentClaims(schema, forbidden, covered, exempt).foreign,
    ).toEqual(result.foreign);
  });

  it("the VERDICT is invariant under permutation of each input list (ordering edge)", () => {
    // WHAT IS INVARIANT AND WHAT DELIBERATELY IS NOT, stated so the next reader does not "fix" the
    // wrong half. The VERDICT — which keys land in which arm — is a set fact and is invariant. The
    // ORDER each arm reports in is NOT invariant and must not be: the first two arms report in the
    // SCHEMA's order and the third in the FIRST-OCCURRENCE claim order, because the guard
    // interpolates these arrays into a failure message a reader reads in schema order. So the
    // comparison here is on sorted sets, and the order-dependence is a documented property rather
    // than an unnoticed one.
    //
    // (Plan 27-46, D-53) EXTENDED SO THE DE-DUPLICATED ARM IS COVERED. `themes` is now claimed by
    // BOTH the covered and the exempt bucket, so the foreign arm's input carries multiplicity under
    // every permutation below. Against the pre-de-duplication build this baseline is
    // `foreign: ["themes", "themes"]`; the de-duplicated arm makes it one member under every
    // permutation, which is what "the verdict is a set fact" means for an arm that could previously
    // report a key twice.
    const schema = ["agents", "commands", "skills", "hooks", "mcpServers"];
    const forbidden = ["agents", "commands"];
    const covered = ["skills", "mcpServers", "themes"];
    const exempt = ["hooks", "mcpServers", "themes"];
    const sorted = (r: ReturnType<typeof partitionPluginComponentClaims>) => ({
      unclaimed: [...r.unclaimed].sort(),
      doubleClaimed: [...r.doubleClaimed].sort(),
      foreign: [...r.foreign].sort(),
    });
    const base = sorted(
      partitionPluginComponentClaims(schema, forbidden, covered, exempt),
    );
    // A non-vacuous baseline: this claim set really does fire an arm, so "invariant" is a statement
    // about a verdict that exists rather than about three empty lists staying empty.
    // (27-50, IN-02) `themes` is claimed by BOTH the covered and the exempt bucket and is outside
    // the schema, so the widened double-claim arm names it too. The comparison is on SORTED sets, so
    // this baseline is a set fact and stays invariant under every permutation below.
    expect(base).toEqual({
      unclaimed: [],
      doubleClaimed: ["mcpServers", "themes"],
      foreign: ["themes"],
    });
    // Every reversal, and one rotation of each, compared against that baseline.
    const rot = (xs: string[]): string[] => [...xs.slice(1), ...xs.slice(0, 1)];
    for (const perm of [
      (xs: string[]) => [...xs].reverse(),
      rot,
      (xs: string[]) => [...xs].sort(),
    ]) {
      const permuted = partitionPluginComponentClaims(
        perm(schema),
        perm(forbidden),
        perm(covered),
        perm(exempt),
      );
      expect(sorted(permuted)).toEqual(base);
      // (Plan 27-46, D-53) The de-duplicated arm stays de-duplicated under permutation — stated
      // explicitly, because `sorted()` above compares lists and would pass a duplicate through as a
      // difference rather than as the named property it is.
      expect(new Set(permuted.foreign).size).toBe(permuted.foreign.length);
    }
  });

  it("`skills` is excluded by a STATED RULE naming its coverer, and `hooks` is exempt by name with a reason and a bound", () => {
    // The exclusion must be readable as deliberate, never as an omission from a list — that
    // difference is the entire D-46 point 1 argument. A named coverer is what makes it checkable.
    // (Plan 27-42, D-50) The cardinality is restated here against the GATE-ENFORCED constant rather
    // than against a literal `1`. The module keeps its own statement of intent; the enforcement that
    // stops a release now lives in guard_kit_counts, two-sided, like its six siblings.
    expect(PLUGIN_COMPONENT_COVERED_ELSEWHERE).toHaveLength(
      PLUGIN_COMPONENT_COVERED_ELSEWHERE_COUNT,
    );
    expect(PLUGIN_COMPONENT_COVERED_ELSEWHERE[0].manifestKey).toBe("skills");
    // (Plan 27-42, D-50, closing IN-04) THE COVERER IS THE FUNCTION, AND IT IS THE SAME OBJECT the
    // spawn-grant scan composition is built from — asserted by IDENTITY, never by name. The former
    // assertion compared a string to the literal "listPluginSkillAdapters" while a separate
    // assertion below checked the lister's output; two independent facts with nothing tying them
    // together, which is the finding.
    expect(PLUGIN_COMPONENT_COVERED_ELSEWHERE[0].coverer).toBe(
      listPluginSkillAdapters,
    );
    expect(PLUGIN_COMPONENT_COVERED_ELSEWHERE[0].reason).toMatch(
      /spawn-grant scan/,
    );
    // …and it resolves against the scan's parts by identity, which is what the gate does.
    const resolved = SPAWN_GRANT_SCAN_PARTS.find(
      (p) => p.list === PLUGIN_COMPONENT_COVERED_ELSEWHERE[0].coverer,
    );
    expect(resolved).toBeDefined();
    expect(resolved!.name).toBe("plugin-skill");
    // NAME EQUALITY IS NOT IDENTITY, and the difference is asserted rather than argued. A distinct
    // function object carrying the SAME printed label resolves to nothing — so a later author who
    // "simplifies" the gate's `p.list === coverer` into a name comparison reintroduces IN-04 under a
    // new spelling and this case says so.
    const impostor = {
      listPluginSkillAdapters: (kitRoot?: string): string[] =>
        listPluginSkillAdapters(kitRoot),
    }.listPluginSkillAdapters;
    expect(impostor.name).toBe(listPluginSkillAdapters.name);
    expect(impostor).not.toBe(listPluginSkillAdapters);
    expect(
      SPAWN_GRANT_SCAN_PARTS.find((p) => p.list === impostor),
    ).toBeUndefined();
    // The resolution uses `find`, so it is only unambiguous while the parts' listers are PAIRWISE
    // DISTINCT. Derived and counted rather than eyeballed: if two parts ever shared one lister,
    // `find` would silently return the first and the printed label could name the wrong surface.
    expect(new Set(SPAWN_GRANT_SCAN_PARTS.map((p) => p.list)).size).toBe(
      SPAWN_GRANT_SCAN_PARTS.length,
    );
    // …and the resolved coverer really does cover it: every file the plugin-skill lister derives is
    // inside the one spawn-grant scan composition. The rule is not just stated, it holds.
    const scan = spawnGrantScan();
    for (const rel of listPluginSkillAdapters()) {
      expect(scan).toContain(`${spawnGrantScanPrefix("plugin-skill")}${rel}`);
    }

    expect(PLUGIN_COMPONENT_EXEMPT).toHaveLength(PLUGIN_COMPONENT_EXEMPT_COUNT);
    expect(PLUGIN_COMPONENT_EXEMPT[0].manifestKey).toBe("hooks");
    // The reason and the bound are recorded IN SOURCE, in the DISTRIBUTION_PAIR_EXEMPT shape. An
    // exemption without both is a hole with a comment.
    expect(PLUGIN_COMPONENT_EXEMPT[0].reason).toMatch(/MCP admission gate/);
    expect(PLUGIN_COMPONENT_EXEMPT[0].bound).toMatch(/SPAWN_GRANT_SCAN/);
    expect(PLUGIN_COMPONENT_EXEMPT[0].bound).toMatch(/ZERO markdown adapters/);
    // ONE exempt member. Two hand-listed members is a list, and this repository's own record says a
    // hand-maintained list rots — so a second exemption must force the promote to a derived
    // predicate rather than arriving quietly.
    expect(PLUGIN_COMPONENT_EXEMPT.map((e) => e.manifestKey)).toEqual(["hooks"]);
  });

  it("the forbidden SUBPATHS are the forbidden keys' probe dirs, flattened and sorted (ordering edge)", () => {
    const subpaths = pluginForbiddenComponentSubpaths();
    expect(subpaths).toEqual([...subpaths].sort());
    expect(subpaths).toEqual(pluginForbiddenComponentSubpaths());
    // Nine directories from seven keys: both `experimental.` keys carry two candidate spellings.
    expect(subpaths).toEqual([
      "agents",
      "commands",
      "experimental/monitors",
      "experimental/themes",
      "lspServers",
      "mcpServers",
      "monitors",
      "outputStyles",
      "themes",
    ]);
    // Neither bucket's directory is probed as forbidden — the adjacency edge, at the exact boundary.
    expect(subpaths).not.toContain("skills");
    expect(subpaths).not.toContain("hooks");
  });
});

describe("kit-model listPluginDefaultComponentFiles (the forbidden absence-or-coverage probe)", () => {
  // A throwaway root carrying only what a case plants. `plant` writes a file, creating parents.
  function defaultsRoot(): string {
    const root = mkdtempSync(join(tmpdir(), "grugops-kit-model-defaults-"));
    tmpDirs.push(root);
    return root;
  }
  const plant = (root: string, rel: string, body = "x"): void => {
    const file = join(root, rel);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, body);
  };

  it("ABSENT for a directory that does not exist, PRESENT-with-zero-files for one that does (empty edge)", () => {
    // Absence is the EXPECTED and correct state for all seven forbidden keys, so this probe
    // deliberately does not carry the refuse-empty floor every membership lister here carries.
    // Reporting `present: false` is the answer; a throw would fail the live tree by design. An
    // EXISTING but EMPTY directory is a THIRD, distinct answer and must not collapse into either —
    // the guard prints its measured zero rather than a vacuous coverage claim.
    const root = defaultsRoot();
    mkdirSync(join(root, "agents"), { recursive: true });
    const probed = listPluginDefaultComponentFiles(root);
    expect(probed.find((p) => p.subpath === "agents")).toEqual({
      subpath: "agents",
      present: true,
      files: [],
    });
    expect(probed.find((p) => p.subpath === "commands")).toEqual({
      subpath: "commands",
      present: false,
      files: [],
    });
    // Every forbidden subpath is probed on every call — the probe iterates the DERIVED set, so a
    // directory added to the schema is probed the same run.
    expect(probed.map((p) => p.subpath)).toEqual(
      pluginForbiddenComponentSubpaths(),
    );
  });

  it("reports every file it finds, at any depth and regardless of extension, prefixed and sorted", () => {
    const root = defaultsRoot();
    // Planted in deliberately non-alphabetical order and at more than one depth.
    plant(root, "commands/zeta.md");
    plant(root, "commands/nested/deeper/thing.txt");
    plant(root, "commands/alpha.yaml");
    plant(root, "outputStyles/rogue.md");
    const got = listPluginDefaultComponentFiles(root);
    // Not narrowed to `.md`: the question is "would the platform load something no guard scans", and
    // an extension filter would let the next author drop a granted file under a name it cannot see.
    expect(got.find((p) => p.subpath === "commands")).toEqual({
      subpath: "commands",
      present: true,
      files: [
        "commands/alpha.yaml",
        "commands/nested/deeper/thing.txt",
        "commands/zeta.md",
      ],
    });
    // outputStyles was invisible to the round-5 two-element literal; it is a first-class member now.
    expect(got.find((p) => p.subpath === "outputStyles")!.files).toEqual([
      "outputStyles/rogue.md",
    ]);
    expect(got.find((p) => p.subpath === "agents")!.present).toBe(false);
  });

  it("THROWS naming the directory when a present subpath cannot be READ — absence is not inferred from it", () => {
    // Absence is the one answer this floor accepts, and a directory it cannot read is NOT evidence of
    // absence. The condition is produced by planting a FILE where the probe expects a directory —
    // deterministic on every host and in every privilege context, unlike chmod (a no-op for root and
    // unreliable on Windows). The chmod route is exercised as a second case below, which is reported
    // skipped with its reason (W50-T263) when the host does not honour the mode.
    const root = defaultsRoot();
    writeFileSync(join(root, "commands"), "not a directory");
    expect(() => listPluginDefaultComponentFiles(root)).toThrow(
      /cannot read kit directory/,
    );
    expect(() => listPluginDefaultComponentFiles(root)).toThrow(
      join(root, "commands"),
    );
  });

  it("THROWS naming the directory when a present subpath is permission-denied", (ctx) => {
    const root = defaultsRoot();
    const dir = join(root, "outputStyles");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "rogue.md"), "x");
    chmodSync(dir, 0o000);
    let restricted = true;
    try {
      readdirSync(dir);
      restricted = false;
    } catch {
      restricted = true;
    }
    try {
      if (!restricted) {
        // Reported skipped with its reason, never passed: the mode does not stop root on any OS, and on
        // Windows it maps to the read-only attribute, with which a directory is still listed. A case that
        // cannot produce its own precondition must not assert over a state it failed to create.
        ctx.skip(
          `W50-T263: SKIPPED the permission-denied subpath ${dir} — chmod 000 did not stop this user reading; ` +
            `the deterministic route is pinned by the file-where-a-directory-belongs case above`,
        );
      }
      expect(() => listPluginDefaultComponentFiles(root)).toThrow(
        /cannot read kit directory/,
      );
      expect(() => listPluginDefaultComponentFiles(root)).toThrow(dir);
    } finally {
      // Restored so the afterAll cleanup can remove the temp root.
      chmodSync(dir, 0o755);
    }
  });

  it("the LIVE tree's disposition for EVERY derived forbidden subpath — absent, or fully inside the scan", () => {
    // THE REPLACEMENT for round 5's tautological live-tree case. That one asserted absence over the
    // two-element literal being deleted, so it could only ever confirm the literal. This one is built
    // over the DERIVED set and states the floor's real rule: a forbidden directory is legal when it
    // is ABSENT, or when every file in it is already inside the spawn-grant scan.
    const scan = spawnGrantScan();
    const probed = listPluginDefaultComponentFiles();
    expect(probed.map((p) => p.subpath)).toEqual(
      pluginForbiddenComponentSubpaths(),
    );
    for (const probe of probed) {
      if (!probe.present) {
        expect(probe.files, probe.subpath).toEqual([]);
        continue;
      }
      for (const f of probe.files) expect(scan, f).toContain(f);
    }
    // Measured today: all nine are absent. Asserted with the observed dispositions in the message so
    // a future present-and-covered directory reads as the deliberate change it would be.
    expect(
      probed.filter((p) => p.present).map((p) => p.subpath),
      `forbidden subpaths PRESENT on the live tree: ${JSON.stringify(
        probed.filter((p) => p.present),
      )}`,
    ).toEqual([]);
  });
});

describe("kit-model listPluginExemptComponentFiles (the `hooks/` exemption's two bounds)", () => {
  function exemptRoot(): string {
    const root = mkdtempSync(join(tmpdir(), "grugops-kit-model-exempt-"));
    tmpDirs.push(root);
    return root;
  }

  it("reports ABSENT for an absent exempt directory rather than throwing", () => {
    const got = listPluginExemptComponentFiles(exemptRoot());
    expect(got).toHaveLength(1);
    expect(got[0].manifestKey).toBe("hooks");
    expect(got[0].subpath).toBe("hooks");
    expect(got[0].present).toBe(false);
    expect(got[0].files).toEqual([]);
    expect(got[0].markdownFiles).toEqual([]);
  });

  it("reports the files and an EMPTY markdown subset when the directory holds no markdown", () => {
    // The bound-A-is-vacuous case. The guard prints this measured zero instead of claiming coverage,
    // because an assertion passing over an empty set has proven nothing and must not read as if it
    // had.
    const root = exemptRoot();
    mkdirSync(join(root, "hooks"), { recursive: true });
    writeFileSync(join(root, "hooks/hooks.json"), "{}");
    writeFileSync(join(root, "hooks/admission-guard.js"), "x");
    const got = listPluginExemptComponentFiles(root)[0];
    expect(got.present).toBe(true);
    expect(got.files).toEqual(["hooks/admission-guard.js", "hooks/hooks.json"]);
    expect(got.markdownFiles).toEqual([]);
  });

  it("reports a NON-EMPTY markdown subset naming the file — the bound that fails closed", () => {
    const root = exemptRoot();
    mkdirSync(join(root, "hooks/nested"), { recursive: true });
    writeFileSync(join(root, "hooks/hooks.json"), "{}");
    writeFileSync(join(root, "hooks/rogue.md"), "---\nname: rogue\n---\n");
    writeFileSync(join(root, "hooks/nested/deep.md"), "---\nname: deep\n---\n");
    const got = listPluginExemptComponentFiles(root)[0];
    expect(got.files).toEqual([
      "hooks/hooks.json",
      "hooks/nested/deep.md",
      "hooks/rogue.md",
    ]);
    // At ANY depth, sorted, prefixed — a markdown adapter one directory deeper is exactly the shape
    // the recursive walk exists to see.
    expect(got.markdownFiles).toEqual([
      "hooks/nested/deep.md",
      "hooks/rogue.md",
    ]);
  });

  it("carries the exemption's recorded reason and bound through to the consumer", () => {
    const got = listPluginExemptComponentFiles(exemptRoot())[0];
    expect(got.reason).toBe(PLUGIN_COMPONENT_EXEMPT[0].reason);
    expect(got.bound).toBe(PLUGIN_COMPONENT_EXEMPT[0].bound);
  });

  it("the LIVE `hooks/` directory carries ZERO markdown adapters", () => {
    const got = listPluginExemptComponentFiles();
    expect(got).toHaveLength(1);
    const hooks = got[0];
    expect(hooks.present, "hooks/ must exist — the exemption exists BECAUSE it does").toBe(
      true,
    );
    // THE MEASURED FILE COUNT IS IN THE MESSAGE so a SHRUNKEN directory is visible rather than
    // silently making the zero-markdown assertion easier to satisfy. Today: 6 files, 0 markdown.
    //
    // 7 -> 9 (plan 30-11 round 3, `RA3-7`): `hooks/hook-entry.ts` and its compiled `.js`. The hook
    // ENTRY POINT is now a wrapper that spawns the decider and answers for it, because the published
    // "no undecided exit path" invariant cannot be established inside a process a dependency can
    // terminate — `process.reallyExit(0)` was a silent ALLOW and `abort()`/self-`SIGKILL` left no
    // decision. The pin caught the addition, which is what a two-sided cardinality is for.
    //
    // 9 -> 6 (plan 33.1-05): the Bash command guard's source, compiled `.js` and test were deleted
    // with it (33.1 D-17/D-23).
    expect(
      hooks.markdownFiles,
      `hooks/ holds ${hooks.files.length} file(s): ${hooks.files.join(", ")}`,
    ).toEqual([]);
    expect(
      hooks.files.length,
      `hooks/ holds ${hooks.files.length} file(s): ${hooks.files.join(", ")}`,
    ).toBe(6);
  });
});

// ---------------------------------------------------------------------------
// The packaging lister and THE ONE SPAWN-GRANT SCAN COMPOSITION (plan 27-33, closing CR-03).
//
// This composition was previously assembled inside check-foundation-guards.ts, and the false-red
// control that vouches for it had to restate the same directory set one indirection down. One
// predicate answered in two places is the class D-28, D-37 and D-40 each collapsed once already
// inside this phase, and the class CR-03 itself belongs to. It now lives here, with two consumers.
//
// BECAUSE THE TWO CONSUMERS READ ONE OBJECT, set equality between them can never fail. The cases
// below assert the things that CAN: the exact two-sided cardinality, and PER-PART SET equality
// against each lister.
// ---------------------------------------------------------------------------

// Build a throwaway root carrying ONLY `agent-factory/packaging`. `null` means "do not create the
// directory at all" (unreadable), `[]` means "create it empty" (vacuous).
function packagingRoot(entries: string[] | null): string {
  const root = mkdtempSync(join(tmpdir(), "grugops-kit-model-packaging-"));
  tmpDirs.push(root);
  if (entries !== null) {
    const dir = join(root, "agent-factory/packaging");
    mkdirSync(dir, { recursive: true });
    for (const name of entries) {
      writeFileSync(join(dir, name), "---\nkind: packaging\n---\nplaceholder\n");
    }
  }
  return root;
}

describe("kit-model listPackagingTemplates (the relocated packaging shape rule)", () => {
  it("returns the derived set over a fixture: the two adapter-frontmatter suffixes, sorted", () => {
    const root = packagingRoot([
      "z.template.md",
      "a.frontmatter.md",
      // Prose ABOUT adapters is not an adapter surface and is OUT (D-09) — excluded BY THE SHAPE
      // RULE rather than by omission from a hand list, so it cannot silently drift back in.
      "adapters.md",
      "notes.txt",
    ]);
    expect(listPackagingTemplates(root)).toEqual([
      "a.frontmatter.md",
      "z.template.md",
    ]);
  });

  it("THROWS naming the directory when it cannot be read (D-21 tier 1)", () => {
    const root = packagingRoot(null);
    expect(() => listPackagingTemplates(root)).toThrow(/cannot read kit directory/);
    expect(() => listPackagingTemplates(root)).toThrow(
      join(root, "agent-factory/packaging"),
    );
  });

  it("THROWS naming the directory when the FILTERED result is empty (a vacuous scan set passes every guard)", () => {
    // The directory reads fine; the shape rule leaves nothing. Returning [] here would let the whole
    // spawn-grant scan report PASS over a composition missing a part.
    const root = packagingRoot(["adapters.md", "README.md"]);
    expect(() => listPackagingTemplates(root)).toThrow(
      /refusing to return an empty set/,
    );
    expect(() => listPackagingTemplates(root)).toThrow(
      join(root, "agent-factory/packaging"),
    );
  });
});

describe("kit-model spawnGrantScan (the ONE spawn-grant scan composition)", () => {
  // A root carrying all three parts, so the composition can be exercised away from the live tree.
  function compositionRoot(): string {
    const root = mkdtempSync(join(tmpdir(), "grugops-kit-model-scan-"));
    tmpDirs.push(root);
    const plant = (rel: string) => {
      const file = join(root, rel);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, "---\nname: fixture\n---\nplaceholder\n");
    };
    plant(".claude/agents/one.md");
    plant(".claude/agents/nested/two.md");
    plant(".claude/skills/alpha/SKILL.md");
    // (Plan 27-34) The PLUGIN-form part. Without it the composition fixture would be a strict subset
    // of what the guard scans, which is the class of gap this whole round exists to delete.
    plant("skills/beta/SKILL.md");
    plant("agent-factory/packaging/x.frontmatter.md");
    plant("agent-factory/packaging/y.template.md");
    plant("agent-factory/packaging/adapters.md");
    return root;
  }

  it("equals the union of its FOUR parts over a fixture, each prefixed back to its repo-relative shape", () => {
    const root = compositionRoot();
    const got = spawnGrantScan(root);
    expect(got).toEqual([
      ".claude/agents/nested/two.md",
      ".claude/agents/one.md",
      ".claude/skills/alpha/SKILL.md",
      "agent-factory/packaging/x.frontmatter.md",
      "agent-factory/packaging/y.template.md",
      "skills/beta/SKILL.md",
    ]);
    // Sorted, so two runs over one tree produce byte-identical output for every consumer.
    expect(got).toEqual([...got].sort());
    // The union really is the four parts and nothing else.
    const union = [
      ...listAgentAdapters(root).map((r) => `.claude/agents/${r}`),
      ...listSkillAdapters(root).map((r) => `.claude/skills/${r}`),
      ...listPluginSkillAdapters(root).map((r) => `skills/${r}`),
      ...listPackagingTemplates(root).map((f) => `agent-factory/packaging/${f}`),
    ].sort();
    expect(got).toEqual(union);
    // The two skill prefixes are DISJOINT — neither is a prefix of the other — so partitioning the
    // composition on either literal is unambiguous and a plugin member can never be counted as a
    // standalone one.
    expect(
      got.filter((f) => f.startsWith(spawnGrantScanPrefix("skill"))),
    ).toEqual([".claude/skills/alpha/SKILL.md"]);
    expect(
      got.filter((f) => f.startsWith(spawnGrantScanPrefix("plugin-skill"))),
    ).toEqual(["skills/beta/SKILL.md"]);
  });

  it("propagates a part's THROW rather than returning a short composition", () => {
    // A short scan set passes every downstream guard exactly the way a vacuous one does, so the
    // composition must not silently drop the part that refused. The guard's `derive()` wrapper is
    // what converts this throw into a NAMED count-floor finding instead of an unhandled exception.
    const root = compositionRoot();
    rmSync(join(root, "agent-factory/packaging"), { recursive: true, force: true });
    expect(() => spawnGrantScan(root)).toThrow(/cannot read kit directory/);
  });

  it("exports SPAWN_GRANT_SCAN_COUNT and the live tree derives exactly that many, failing in BOTH directions", () => {
    // D-19 / D-20: two-sided. 36 is a failure and 38 is a failure; only 37 passes. This count is the
    // ONLY signal that can catch a part dropped from the composition, because its two consumers read
    // one object and set equality between them compares an object with itself.
    //
    // (Plan 27-34) RAISED 26 -> 33 in the same edit that folded the plugin-form skill tree in. Raising
    // it is the deliberate act D-20 requires — it obliges the author to walk every consumer before the
    // number moves.
    //
    // (Plan 39-05, 2026-10-29) RAISED 33 -> 34: the agent part gains the generated grugops-tech-lead
    // adapter (TIER-06).
    //
    // (Plan 39-06, 2026-10-29) RAISED 34 -> 35: the agent part gains the generated grugops-designer
    // adapter (TIER-06).
    //
    // (Plan 39-07, 2026-10-29) RAISED 35 -> 37: software-engineer.md declares three levels, so the
    // agent part trades its one base engineer adapter for three level adapters (TIER-02, D-13).
    //
    // (Plan 47-14, 2026-12-03, D-27) RAISED 37 -> 43: the agent part gains the six generated consultant
    // adapters, the base adapter and its five lens adapters (D-08).
    expect(SPAWN_GRANT_SCAN_COUNT).toBe(43);
    const live = spawnGrantScan();
    expect(live.length).toBe(SPAWN_GRANT_SCAN_COUNT);
    expect(live.length).not.toBe(SPAWN_GRANT_SCAN_COUNT - 1);
    expect(live.length).not.toBe(SPAWN_GRANT_SCAN_COUNT + 1);
    // The per-part breakdown the count is composed of: the agent adapters + 7 + 7 + 2. (Plan 39-03,
    // TIER-06) The agent-adapter part is asked of the adapter-identity derivation rather than typed, so
    // a role or level added later moves only SPAWN_GRANT_SCAN_COUNT above, the real two-sided pin.
    expect(listAgentAdapters().length).toBe(listAgentAdapterNames().length);
    expect(listSkillAdapters().length).toBe(7);
    expect(listPluginSkillAdapters().length).toBe(7);
    expect(listPackagingTemplates().length).toBe(2);
    // …and the parts really do exhaust the total, so the four numbers above cannot each be right while
    // the composition holds something none of them describes.
    expect(
      listAgentAdapters().length +
        listSkillAdapters().length +
        listPluginSkillAdapters().length +
        listPackagingTemplates().length,
    ).toBe(SPAWN_GRANT_SCAN_COUNT);
  });

  it("PER-PART membership is SET equality against each lister, which a swap between parts cannot satisfy", () => {
    const root = compositionRoot();
    const members = spawnGrantScan(root);
    // (Plan 27-34) ALL FOUR PARTS, and the parts EXHAUST the composition. A membership claim about
    // only the part being ADDED says nothing about the parts already there, so a widening that
    // silently swapped one part for another would hold the total and pass. Asserting that the four
    // partitions cover every member is what makes "all four" checkable rather than assumed.
    expect(SPAWN_GRANT_SCAN_PARTS.map((p) => p.name)).toEqual([
      "agent",
      "skill",
      "plugin-skill",
      "packaging",
    ]);
    expect(
      members.filter((f) =>
        SPAWN_GRANT_SCAN_PARTS.some((p) => f.startsWith(p.prefix)),
      ).length,
    ).toBe(members.length);
    for (const part of SPAWN_GRANT_SCAN_PARTS) {
      const inComposition = members.filter((f) => f.startsWith(part.prefix)).sort();
      const expected = part.list(root).map((rel) => `${part.prefix}${rel}`).sort();
      expect(inComposition, part.name).toEqual(expected);
    }

    // The failure this SET form catches and a count form does not: a decoy DISPLACING a real member
    // inside one part. The totals are identical; the sets are not.
    const displaced = members
      .filter((f) => f !== ".claude/agents/one.md")
      .concat(".claude/agents/decoy.md")
      .sort();
    expect(displaced.length).toBe(members.length); // a count check would pass here
    const agentPrefix = spawnGrantScanPrefix("agent");
    expect(
      displaced.filter((f) => f.startsWith(agentPrefix)).sort(),
    ).not.toEqual(
      listAgentAdapters(root).map((r) => `${agentPrefix}${r}`).sort(),
    );
  });

  it("spawnGrantScanPrefix throws on an unknown part name rather than partitioning into nothing", () => {
    expect(spawnGrantScanPrefix("packaging")).toBe("agent-factory/packaging/");
    // @ts-expect-error — the guard against a typo silently returning undefined.
    expect(() => spawnGrantScanPrefix("packagin")).toThrow(/no spawn-grant scan part/);
  });
});

// ─────────────────────────────────────────────────────────────────────────────────────────────────
// THE EVERY-CARRIER FALLBACK CLAUSE (plan 36-11; D-03 as amended by D-14; LAYOUT-04, agent half).
//
// The rule for where state lives on an unmigrated repository is ONE sentence, LEGACY_FALLBACK_CLAUSE
// in install/state-layout.ts. Every text an agent can read the rule from carries a COPY of it:
// INVARIANT, AGENTS.md § Kit vs state, each invariant copy in the packaging templates, each plugin-form
// skill source, the kit-home Orchestrator's line 8, each generated agent adapter and each generated
// skill twin. These cases hold every copy to the constant byte for byte, so a carrier that drifts by
// one character (an em dash, a backtick, a no-break space) goes red here rather than teaching one
// repository a different rule from another.
//
// THE CARRIER LISTS ARE DERIVED, NEVER TYPED. Adapters come from listRoles() through the generator's
// own `grugops-<stem>.md` rule (and are checked against listAgentAdapters()), skill sources from
// listPluginSkillAdapters(), twins from listSkillAdapters(), packaging files from
// listPackagingTemplates(). The count of carriers asked is asserted against the sum of those
// derivations, so a carrier that silently drops out of a list is caught rather than skipped.
//
// EQUALITY IS EXACT UTF-8 BYTE CONTAINMENT, with no normalization. The discrimination control below
// mutates one character of the clause in every carrier (including a no-break space that Unicode
// normalization would fold back to a space) and requires the same predicate to refuse it.
// ─────────────────────────────────────────────────────────────────────────────────────────────────
const REPO = join(import.meta.dirname, "..");
const CLAUSE_BYTES = Buffer.from(LEGACY_FALLBACK_CLAUSE, "utf8");
const INVARIANT_LINE_PREFIX = "> **Kit vs state invariant:**";

/** The one carrier predicate: exact UTF-8 byte containment of the clause, no normalization. */
function holdsClause(bytes: Buffer): boolean {
  return bytes.includes(CLAUSE_BYTES);
}

interface ClauseCarrier {
  readonly label: string;
  readonly bytes: Buffer;
}

/** The lines after `## Kit vs state`, up to (not including) the next `## ` heading. */
function kitVsStateSection(text: string): string {
  const lines = text.split("\n");
  const at = lines.findIndex((l) => l === "## Kit vs state");
  if (at < 0) throw new Error("AGENTS.md has no `## Kit vs state` heading");
  const rest = lines.slice(at + 1);
  const end = rest.findIndex((l) => l.startsWith("## "));
  return (end < 0 ? rest : rest.slice(0, end)).join("\n");
}

interface CarrierSet {
  readonly carriers: ClauseCarrier[];
  readonly derivedCount: number;
}

function clauseCarriers(): CarrierSet {
  const carriers: ClauseCarrier[] = [];
  const read = (rel: string): Buffer => readFileSync(join(REPO, rel));

  // 1. INVARIANT, the literal the generators stamp into every adapter and skill.
  carriers.push({ label: "INVARIANT (scripts/kit-model.js)", bytes: Buffer.from(INVARIANT, "utf8") });

  // 2. AGENTS.md § Kit vs state.
  carriers.push({
    label: "AGENTS.md § Kit vs state",
    bytes: Buffer.from(kitVsStateSection(read("AGENTS.md").toString("utf8")), "utf8"),
  });

  // 3. Each packaging template, counted per invariant copy.
  const packaging = listPackagingTemplates(REPO);
  let packagingCopies = 0;
  for (const file of packaging) {
    const rel = `agent-factory/packaging/${file}`;
    const copies = read(rel)
      .toString("utf8")
      .split("\n")
      .filter((l) => l.startsWith(INVARIANT_LINE_PREFIX));
    // A packaging template with no invariant copy would drop out of the carrier set silently.
    if (copies.length === 0) throw new Error(`${rel} carries no invariant copy`);
    copies.forEach((line, i) => {
      carriers.push({ label: `${rel} invariant copy ${i + 1}`, bytes: Buffer.from(line, "utf8") });
    });
    packagingCopies += copies.length;
  }

  // 4. Each plugin-form skill source.
  const skillSources = listPluginSkillAdapters(REPO);
  for (const rel of skillSources) carriers.push({ label: `skills/${rel}`, bytes: read(`skills/${rel}`) });

  // 5. The kit-home Orchestrator's line 8, the copy an unmigrated repository reads after --update.
  const orchestratorLine8 = read("agent-factory/roles/orchestrator.md").toString("utf8").split("\n")[7] ?? "";
  carriers.push({
    label: "agent-factory/roles/orchestrator.md line 8",
    bytes: Buffer.from(orchestratorLine8, "utf8"),
  });

  // 6. Each generated agent adapter, from the adapter-identity derivation over listRoles() (plan
  // 39-07: a leveled role yields one adapter per level, so the names come from the derivation).
  const adapterNames = listAgentAdapterNames(REPO);
  for (const name of adapterNames) {
    const rel = `.claude/agents/${name}.md`;
    carriers.push({ label: rel, bytes: read(rel) });
  }

  // 7. Each generated skill twin.
  const twins = listSkillAdapters(REPO);
  for (const rel of twins) carriers.push({ label: `.claude/skills/${rel}`, bytes: read(`.claude/skills/${rel}`) });

  const derivedCount = 1 + 1 + packagingCopies + skillSources.length + 1 + adapterNames.length + twins.length;
  return { carriers, derivedCount };
}

/** Change one character of every clause occurrence in `bytes` (split/join, so every copy moves). */
function mutateClause(bytes: Buffer, from: number, replacement: string): Buffer {
  const mutated =
    LEGACY_FALLBACK_CLAUSE.slice(0, from) + replacement + LEGACY_FALLBACK_CLAUSE.slice(from + 1);
  return Buffer.from(bytes.toString("utf8").split(LEGACY_FALLBACK_CLAUSE).join(mutated), "utf8");
}

describe("the fallback clause in every carrier (plan 36-11; D-03, D-14; LAYOUT-04)", () => {
  it("every carrier holds LEGACY_FALLBACK_CLAUSE byte for byte", () => {
    const { carriers } = clauseCarriers();
    const drifted = carriers.filter((c) => !holdsClause(c.bytes)).map((c) => c.label);
    // Joined to one line so the failure names every drifted carrier in a single readable string.
    expect(drifted.join("; "), "carriers whose copy of LEGACY_FALLBACK_CLAUSE is missing or differs").toBe("");
  });

  it("the carrier lists are derived and the count asked equals the sum of the derivations", () => {
    const { carriers, derivedCount } = clauseCarriers();
    expect(carriers.length).toBe(derivedCount);
    // Floors at what the derivations return: every derived list is non-empty.
    expect(listRoles(REPO).length).toBeGreaterThan(0);
    expect(listPluginSkillAdapters(REPO).length).toBeGreaterThan(0);
    expect(listSkillAdapters(REPO).length).toBeGreaterThan(0);
    expect(listPackagingTemplates(REPO).length).toBeGreaterThan(0);
    // The generator writes one adapter per derived adapter name and nothing else, so the
    // role-derived adapter set is the adapter directory's own derivation; a stray or missing adapter
    // is not silently skipped. (Plan 39-07) A leveled role contributes one name per level.
    expect(listAgentAdapterNames(REPO).map((n) => `${n}.md`).sort()).toEqual(listAgentAdapters(REPO));
    // One twin per skill source.
    expect(listSkillAdapters(REPO).length).toBe(listPluginSkillAdapters(REPO).length);
    // Labels are unique, so no carrier is counted twice.
    expect(new Set(carriers.map((c) => c.label)).size).toBe(carriers.length);
  });

  it("discrimination control: one changed character of the clause in any carrier fails the same predicate", () => {
    const { carriers } = clauseCarriers();
    const space = LEGACY_FALLBACK_CLAUSE.indexOf(" ");
    const backtick = LEGACY_FALLBACK_CLAUSE.indexOf("`");
    expect(space).toBeGreaterThan(-1);
    expect(backtick).toBeGreaterThan(-1);
    // PREMISE: a no-break space folds back to a space under NFKC, so a comparator that normalized
    // would accept the first mutation. Exact byte containment must refuse it.
    const nbsp = mutateClause(CLAUSE_BYTES, space, " ").toString("utf8");
    expect(nbsp.normalize("NFKC")).toBe(LEGACY_FALLBACK_CLAUSE);
    for (const c of carriers) {
      if (!holdsClause(c.bytes)) continue; // the drift case above already names it
      expect(holdsClause(mutateClause(c.bytes, space, " ")), `${c.label} (no-break space)`).toBe(false);
      expect(holdsClause(mutateClause(c.bytes, backtick, "'")), `${c.label} (backtick)`).toBe(false);
    }
  });

  it("INVARIANT names the v3 state root and no pre-v3 root outside the clause", () => {
    expect(INVARIANT.split(LEGACY_FALLBACK_CLAUSE).length - 1).toBe(1);
    expect(INVARIANT).toContain(`\`${STATE_ROOT_REL}/\``);
    expect(INVARIANT.split(LEGACY_FALLBACK_CLAUSE).join("")).not.toContain(`\`${LEGACY_STATE_ROOT_REL}/\``);
  });

  it("no role other than orchestrator.md and no workflow carries the clause or any migrate text (D-03)", () => {
    const offenders: string[] = [];
    for (const role of listRoles(REPO)) {
      if (role === "orchestrator.md") continue;
      const rel = `agent-factory/roles/${role}`;
      const bytes = readFileSync(join(REPO, rel));
      if (holdsClause(bytes) || bytes.toString("utf8").includes("install --migrate")) offenders.push(rel);
    }
    for (const wf of listWorkflows(REPO)) {
      const rel = `agent-factory/workflows/${wf}`;
      const bytes = readFileSync(join(REPO, rel));
      if (holdsClause(bytes) || bytes.toString("utf8").includes("install --migrate")) offenders.push(rel);
    }
    expect(offenders).toEqual([]);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════════════════════
// AGENT ADAPTER IDENTITY (plan 39-01, TIER-02, TIER-06, D-13)
//
// listAgentAdapterSpecs derives which adapters the role corpus implies. On the live tree no role
// declares `levels`, so it must equal today's adapter files exactly; on a hermetic mirror whose copy
// of software-engineer.md declares levels it must expand that role and drop its base adapter. Every
// mirror is a temp copy of the live role files; nothing outside the temp dir is written.
// ═══════════════════════════════════════════════════════════════════════════════════════════════

const ROLES_DIR = join(import.meta.dirname, "..", "agent-factory/roles");

/** Insert one frontmatter line directly after a role file's opening delimiter. */
function withFrontmatterLine(text: string, line: string): string {
  if (!text.startsWith("---\n")) throw new Error("fixture premise: a role file opens with ---");
  return `---\n${line}\n${text.slice("---\n".length)}`;
}

/** Drop every `levels:` frontmatter line, so a mirror starts from the corpus with no leveled role. */
function withoutLevelsLine(text: string): string {
  return text.replace(/^levels:.*\n/m, "");
}

/**
 * A temp kit root holding a copy of every live role file. `edits` maps a role filename to the
 * frontmatter lines inserted into its copy; `extra` plants additional role files by name and body.
 * (Plan 39-07) The live software-engineer.md now declares its levels, so each copy first has its
 * `levels:` line removed: every mirror starts from a corpus with no leveled role and the edits
 * alone decide which role declares what.
 */
function levelsMirror(
  edits: Record<string, readonly string[]> = {},
  extra: Record<string, string> = {},
): string {
  const root = mkdtempSync(join(tmpdir(), "grugops-kit-model-levels-"));
  tmpDirs.push(root);
  const dir = join(root, "agent-factory/roles");
  mkdirSync(dir, { recursive: true });
  for (const f of readdirSync(ROLES_DIR)) {
    let text = withoutLevelsLine(readFileSync(join(ROLES_DIR, f), "utf8"));
    for (const line of [...(edits[f] ?? [])].reverse()) text = withFrontmatterLine(text, line);
    writeFileSync(join(dir, f), text);
  }
  for (const [f, body] of Object.entries(extra)) writeFileSync(join(dir, f), body);
  return root;
}

describe("kit-model: agent adapter identity (plan 39-01, TIER-02)", () => {
  it("the live tree derives exactly today's adapter names: listAgentAdapters minus `.md`, the engineer's three levels and no base engineer adapter", () => {
    const names = listAgentAdapterNames();
    // (Plan 47-14, 2026-12-03) Sorted after the `.md` is stripped: `grugops-consultant-customer.md` sorts
    // before `grugops-consultant.md` (`-` before `.`), while the names sort the other way. Same members.
    const files = listAgentAdapters().map((f) => f.replace(/\.md$/, "")).sort();
    expect(names).toEqual(files);
    // (Plan 39-07, TIER-02, D-13) software-engineer.md declares `levels: junior mid senior`: one role
    // yields three adapters and its base adapter is gone, so the count is ROLE_COUNT less the one
    // leveled role plus its three levels, two-sided through ROLE_COUNT and LEVELED_ROLE_COUNT.
    expect(LEVELED_ROLE_COUNT).toBe(1);
    // (Plan 47-14, 2026-12-03, D-08) plus the consultant's five lens adapters, through LENS_ADAPTER_COUNT.
    expect(names.length).toBe(ROLE_COUNT - LEVELED_ROLE_COUNT + 3 + LENS_ADAPTER_COUNT);
    expect(names).not.toContain(`${AGENT_ADAPTER_PREFIX}software-engineer`);
    const specs = listAgentAdapterSpecs();
    expect(specs.filter((s) => s.level !== null).map((s) => s.name)).toEqual([
      "grugops-software-engineer-junior",
      "grugops-software-engineer-mid",
      "grugops-software-engineer-senior",
    ]);
    for (const s of specs) {
      expect(s.name).toBe(`${AGENT_ADAPTER_PREFIX}${s.adapterStem}`);
      // (Plan 47-14, 2026-12-03, D-08) a lens adapter's stem is `<role>-<lens>`, like a level's `<role>-<level>`.
      const suffix = s.level ?? s.lens;
      expect(s.adapterStem).toBe(suffix === null ? s.roleStem : `${s.roleStem}-${suffix}`);
      expect(s.roleFile).toBe(`${s.roleStem}.md`);
    }
  });

  it("levels: a mirror whose software-engineer.md declares `levels: junior mid senior` yields three level adapters and no base adapter", () => {
    const root = levelsMirror({ "software-engineer.md": ["levels: junior mid senior"] });
    const names = listAgentAdapterNames(root);
    expect(names).toContain("grugops-software-engineer-junior");
    expect(names).toContain("grugops-software-engineer-mid");
    expect(names).toContain("grugops-software-engineer-senior");
    expect(names).not.toContain("grugops-software-engineer");
    // (Plan 39-05, TIER-06) the mirror copies the live role corpus, so its role count is ROLE_COUNT, never a typed number.
    // (Plan 47-14, 2026-12-03, D-08) The mirror keeps consultant.md's `lenses:` line, so it adds LENS_ADAPTER_COUNT.
    expect(names.length).toBe(ROLE_COUNT - 1 + 3 + LENS_ADAPTER_COUNT);
    const levelSpecs = listAgentAdapterSpecs(root).filter((s) => s.level !== null);
    expect(levelSpecs).toEqual([
      {
        name: "grugops-software-engineer-junior",
        adapterStem: "software-engineer-junior",
        roleStem: "software-engineer",
        roleFile: "software-engineer.md",
        level: "junior",
        lens: null,
      },
      {
        name: "grugops-software-engineer-mid",
        adapterStem: "software-engineer-mid",
        roleStem: "software-engineer",
        roleFile: "software-engineer.md",
        level: "mid",
        lens: null,
      },
      {
        name: "grugops-software-engineer-senior",
        adapterStem: "software-engineer-senior",
        roleStem: "software-engineer",
        roleFile: "software-engineer.md",
        level: "senior",
        lens: null,
      },
    ]);
    // Sorted by name, in byte order.
    expect(names).toEqual([...names].sort());
  });
});

describe("kit-model: every refusal of the levels derivation (plan 39-01, TIER-02, TIER-06)", () => {
  const SE = "software-engineer.md";
  const sePath = (root: string): string => join(root, "agent-factory/roles", SE);

  it("levels: a role whose frontmatter carries `levels` twice THROWS naming the file", () => {
    const root = levelsMirror({ [SE]: ["levels: junior mid senior", "levels: junior"] });
    expect(() => listAgentAdapterSpecs(root)).toThrow(sePath(root));
    expect(() => listAgentAdapterSpecs(root)).toThrow(/declares `levels` 2 times/);
  });

  it("levels: a role whose `levels` value is EMPTY THROWS naming the file", () => {
    const root = levelsMirror({ [SE]: ["levels:"] });
    expect(() => listAgentAdapterSpecs(root)).toThrow(sePath(root));
    expect(() => listAgentAdapterSpecs(root)).toThrow(/EMPTY value/);
  });

  it("levels: a level repeated inside one value THROWS naming the file and the level", () => {
    const root = levelsMirror({ [SE]: ["levels: junior junior"] });
    expect(() => listAgentAdapterSpecs(root)).toThrow(sePath(root));
    expect(() => listAgentAdapterSpecs(root)).toThrow(/"junior" more than once/);
  });

  it("levels: a level that is not lower-case kebab THROWS naming the file and the level (upper case, underscore)", () => {
    for (const bad of ["Junior", "jun_ior"]) {
      const root = levelsMirror({ [SE]: [`levels: ${bad}`] });
      expect(() => listAgentAdapterSpecs(root), bad).toThrow(sePath(root));
      expect(() => listAgentAdapterSpecs(root), bad).toThrow(`"${bad}", which is not lower-case kebab`);
    }
  });

  it("levels: an expanded name equal to another role's adapter name THROWS naming BOTH files", () => {
    const root = levelsMirror(
      { [SE]: ["levels: junior"] },
      { "software-engineer-junior.md": "---\nkind: role\n---\n# Role: collision fixture\n" },
    );
    const dir = join(root, "agent-factory/roles");
    expect(() => listAgentAdapterSpecs(root)).toThrow(join(dir, SE));
    expect(() => listAgentAdapterSpecs(root)).toThrow(join(dir, "software-engineer-junior.md"));
    expect(() => listAgentAdapterSpecs(root)).toThrow(/"grugops-software-engineer-junior"/);
  });

  it("levels: the collision check is CASE-FOLDED — a role file differing only in case still collides", () => {
    const root = levelsMirror(
      { [SE]: ["levels: junior"] },
      { "Software-Engineer-Junior.md": "---\nkind: role\n---\n# Role: case fixture\n" },
    );
    expect(() => listAgentAdapterSpecs(root)).toThrow(/after lower-casing/);
    expect(() => listAgentAdapterSpecs(root)).toThrow("Software-Engineer-Junior.md");
  });

  it("levels: declaration order does not matter — `senior junior mid` and `junior mid senior` give byte-identical specs", () => {
    const a = listAgentAdapterSpecs(levelsMirror({ [SE]: ["levels: senior junior mid"] }));
    const b = listAgentAdapterSpecs(levelsMirror({ [SE]: ["levels: junior mid senior"] }));
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it("levels: a role with NO `levels` key yields exactly one spec with level null", () => {
    const specs = listAgentAdapterSpecs(levelsMirror({ [SE]: ["levels: junior mid senior"] }));
    const orchestrator = specs.filter((s) => s.roleStem === "orchestrator");
    expect(orchestrator).toEqual([
      {
        name: "grugops-orchestrator",
        adapterStem: "orchestrator",
        roleStem: "orchestrator",
        roleFile: "orchestrator.md",
        level: null,
        lens: null,
      },
    ]);
  });
});

// ── Lenses: one role, its base adapter plus one adapter per lens (plan 47-02, D-08, D-09) ────────
//
// A role whose frontmatter declares `lenses:` keeps its base adapter and gains one lens adapter per
// token, each with `lens` set and `level` null. Each malformed declaration is refused naming the file.
describe("kit-model: lenses (47-02)", () => {
  const SA = "system-analyst.md";
  const saPath = (root: string): string => join(root, "agent-factory/roles", SA);
  const LENSES = ["customer", "finance", "regulator", "risk", "dynamic"] as const;

  // (Plan 47-14, 2026-12-03, D-27, D-08) MOVED 0 and 0 -> 1 and 5: consultant.md declares
  // `lenses: customer finance regulator risk dynamic`, and it is the only live role that declares lenses.
  it("lenses: the committed constants are 1 and 5 and only consultant.md declares lenses on the live tree", () => {
    expect(LENS_ROLE_COUNT).toBe(1);
    expect(LENS_ADAPTER_COUNT).toBe(5);
    const lensSpecs = listAgentAdapterSpecs().filter((s) => s.lens !== null);
    expect(lensSpecs.map((s) => s.name)).toEqual([
      "grugops-consultant-customer",
      "grugops-consultant-dynamic",
      "grugops-consultant-finance",
      "grugops-consultant-regulator",
      "grugops-consultant-risk",
    ]);
    expect(lensSpecs.every((s) => s.roleFile === "consultant.md" && s.level === null)).toBe(true);
  });

  it("lenses: the base adapter is kept and sorts first, followed by one spec per lens with `lens` set and `level` null", () => {
    const root = levelsMirror({ [SA]: [`lenses: ${LENSES.join(" ")}`] });
    const specs = listAgentAdapterSpecs(root).filter((s) => s.roleStem === "system-analyst");
    expect(specs[0]).toEqual({
      name: "grugops-system-analyst",
      adapterStem: "system-analyst",
      roleStem: "system-analyst",
      roleFile: SA,
      level: null,
      lens: null,
    });
    const lensSpecs = specs.slice(1);
    expect(lensSpecs).toHaveLength(LENSES.length);
    // The returned list is sorted by name in byte order (the module's contract), so the lens specs
    // arrive in sorted token order; declaration order cannot change any byte.
    expect(lensSpecs.map((s) => s.lens)).toEqual([...LENSES].sort());
    for (const s of lensSpecs) {
      expect(s).toEqual({
        name: `grugops-system-analyst-${s.lens}`,
        adapterStem: `system-analyst-${s.lens}`,
        roleStem: "system-analyst",
        roleFile: SA,
        level: null,
        lens: s.lens,
      });
    }
    // Every other role still yields one spec with level and lens null. (Plan 47-14, 2026-12-03) The live
    // consultant.md keeps its own `lenses:` line in the mirror, so it is left out here with the planted role.
    const others = listAgentAdapterSpecs(root).filter((s) => s.roleStem !== "system-analyst" && s.roleStem !== "consultant");
    expect(others.every((s) => s.level === null && s.lens === null)).toBe(true);
    expect(others).toHaveLength(ROLE_COUNT - 2);
  });

  it("lenses: declaration order does not matter — two orders give byte-identical specs", () => {
    const a = listAgentAdapterSpecs(levelsMirror({ [SA]: ["lenses: risk customer dynamic"] }));
    const b = listAgentAdapterSpecs(levelsMirror({ [SA]: ["lenses: customer dynamic risk"] }));
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it("lenses: a role declaring both `levels` and `lenses` THROWS naming the file and both keys", () => {
    const root = levelsMirror({ [SA]: ["levels: junior", "lenses: risk"] });
    expect(() => listAgentAdapterSpecs(root)).toThrow(saPath(root));
    expect(() => listAgentAdapterSpecs(root)).toThrow(/declares both `levels` and `lenses`/);
    expect(() => listAgentAdapterSpecs(root)).toThrow(/Remedy: keep one of the two keys/);
  });

  it("lenses: an EMPTY `lenses` value THROWS naming the file", () => {
    const root = levelsMirror({ [SA]: ["lenses:"] });
    expect(() => listAgentAdapterSpecs(root)).toThrow(saPath(root));
    expect(() => listAgentAdapterSpecs(root)).toThrow(/declares `lenses` with an EMPTY value/);
    expect(() => listAgentAdapterSpecs(root)).toThrow(/Remedy:/);
  });

  it("lenses: a lens that is not lower-case kebab THROWS naming the file and the lens (upper case, underscore)", () => {
    for (const bad of ["Risk", "risk_lens"]) {
      const root = levelsMirror({ [SA]: [`lenses: customer ${bad}`] });
      expect(() => listAgentAdapterSpecs(root), bad).toThrow(saPath(root));
      expect(() => listAgentAdapterSpecs(root), bad).toThrow(`the lens "${bad}", which is not lower-case kebab`);
      expect(() => listAgentAdapterSpecs(root), bad).toThrow(/Remedy: correct the lens/);
    }
  });

  it("lenses: a lens repeated inside one value THROWS naming the file and the lens", () => {
    const root = levelsMirror({ [SA]: ["lenses: risk customer risk"] });
    expect(() => listAgentAdapterSpecs(root)).toThrow(saPath(root));
    expect(() => listAgentAdapterSpecs(root)).toThrow(/the lens "risk" more than once/);
    expect(() => listAgentAdapterSpecs(root)).toThrow(/Remedy: list each lens once/);
  });

  it("lenses: two `lenses:` lines THROW naming the file and the count", () => {
    const root = levelsMirror({ [SA]: ["lenses: risk", "lenses: customer"] });
    expect(() => listAgentAdapterSpecs(root)).toThrow(saPath(root));
    expect(() => listAgentAdapterSpecs(root)).toThrow(/declares `lenses` 2 times/);
    expect(() => listAgentAdapterSpecs(root)).toThrow(/Remedy: keep exactly one `lenses` line/);
  });

  it("lenses: a lens adapter name equal to another role's adapter name THROWS naming BOTH files", () => {
    const root = levelsMirror(
      { [SA]: ["lenses: risk"] },
      { "system-analyst-risk.md": "---\nkind: role\n---\n# Role: collision fixture\n" },
    );
    const dir = join(root, "agent-factory/roles");
    expect(() => listAgentAdapterSpecs(root)).toThrow(join(dir, SA));
    expect(() => listAgentAdapterSpecs(root)).toThrow(join(dir, "system-analyst-risk.md"));
    expect(() => listAgentAdapterSpecs(root)).toThrow(/"grugops-system-analyst-risk"/);
    expect(() => listAgentAdapterSpecs(root)).toThrow(/rename a level, a lens or a role/);
  });
});
