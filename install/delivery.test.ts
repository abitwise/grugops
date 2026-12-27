// delivery.test.ts — the one grammar of the `delivery` setting (install/delivery.ts, phase 47.1, plan 47.1-01, DLV-01).
//
// WHAT THIS PROVES.
//   - a config with no `delivery` key reads as absent, which is today's posture (D-11);
//   - `flow: local-main` with an effective human merger (an absent merger counts as human) is refused by one finding
//     that names `delivery.flow`, `local-main` and `delivery.merger` and says how to fix it (D-10);
//   - `flow: local-main` with `merger: agent` reads as ok, with the other keys at their D-10 defaults;
//   - every value outside its closed set, an unknown key, a non-boolean `push_main`, a `target` outside the safe
//     branch-name subset and a non-object `delivery` are refused by name, and the finding quotes the allowed set back;
//   - the three predicates read only a parsed-ok result and only its exact permissive spelling, so an absent or invalid
//     config reads as the un-lowered posture (D-11; threat T-47.1-02);
//   - no `mode` or `compliance_regime` value changes the reading (D-16);
//   - the module imports nothing, so the installer can import it on a host and the validator can import it from
//     scripts/ (install/ never imports scripts/).
//   - a ticket's `## Delivery` section may hold only the four tightening lines, each at most once (plan 47.1-09, DLV-09,
//     D-14); every other line, a looser value, a `target` or `merge_style` line, a repeated line or a line that is not
//     `key: value`, is one finding that quotes the line and lists the four allowed lines.
//   - a heading that renders as the `## Delivery` section but is spelled otherwise (0 to 3 leading spaces, extra spaces
//     or a tab after `##`, a closing `#` sequence, another letter case) opens the section and gives one spelling
//     finding (plan 47.1-18, WR-05).
//   - no part of a `target` ends with `.lock`, and a bounded test checks every admitted name against
//     `git check-ref-format --branch` (plan 47.1-18, WR-06).
// The validator arm that reports these findings is driven in scripts/validate.test.ts, `delivery config arm (47.1-01)`,
// and the ticket check in `ticket delivery section (47.1-09)`.
//
// Vitest `globals: false` (the repo default) → the test functions are imported explicitly.

import { describe, it, expect } from "vitest";
import ts from "typescript";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  DELIVERY_DEFAULTS,
  DELIVERY_FLOWS,
  DELIVERY_KEYS,
  DELIVERY_MERGE_STYLES,
  DELIVERY_MERGERS,
  DELIVERY_MODELS,
  DELIVERY_OPEN_PR_RETIRED,
  DELIVERY_REVIEWS,
  DELIVERY_TARGET_MAX,
  TICKET_DELIVERY_HEADING,
  TICKET_DELIVERY_LINES,
  deliveryAgentMerges,
  deliveryFlowIsLocalMain,
  deliveryIsIntegrationBranch,
  deliveryPushesTarget,
  parseDeliveryConfig,
  ticketDeliveryFindings,
  type DeliveryConfigResult,
} from "./delivery.js";

/** The findings of an invalid reading; fails the case when the reading is not invalid. */
function findingsOf(config: unknown): readonly string[] {
  const r = parseDeliveryConfig(config);
  expect(r.kind).toBe("invalid");
  return r.kind === "invalid" ? r.findings : [];
}

describe("delivery: the closed grammar and its defaults (D-10, D-11)", () => {
  // (2026-12-27, plan 51-01) six keys became eight: `model` first and `pr_base` last (51 D-17, D-21).
  it("the eight keys, the models, the flows and the mergers are the D-10 and 51 D-21 spellings", () => {
    expect([...DELIVERY_KEYS]).toEqual([
      "model",
      "flow",
      "merger",
      "review",
      "merge_style",
      "push_main",
      "target",
      "pr_base",
    ]);
    expect([...DELIVERY_MODELS]).toEqual(["trunk", "github-flow", "integration-branch"]);
    expect(Object.isFrozen(DELIVERY_MODELS)).toBe(true);
    expect([...DELIVERY_FLOWS]).toEqual(["pr", "local-main"]);
    expect([...DELIVERY_MERGERS]).toEqual(["human", "agent"]);
  });

  // (2026-12-27, plan 51-01) `model` and `pr_base` joined the object as null, which means absent (51 D-20).
  it("the defaults are today's posture: pr, human merge, agent review, squash, no push, main, no model, no pr_base", () => {
    expect({ ...DELIVERY_DEFAULTS }).toEqual({
      model: null,
      flow: "pr",
      merger: "human",
      review: "agent",
      merge_style: "squash",
      push_main: false,
      target: "main",
      pr_base: null,
    });
    expect(Object.isFrozen(DELIVERY_DEFAULTS)).toBe(true);
    expect(Object.isFrozen(DELIVERY_KEYS)).toBe(true);
  });

  it("a config with no delivery key reads as absent", () => {
    expect(parseDeliveryConfig({})).toEqual({ kind: "absent" });
    expect(parseDeliveryConfig({ mode: "enterprise", cadence: "kanban" })).toEqual({ kind: "absent" });
  });

  it("a config that is not an object is invalid", () => {
    expect(findingsOf(null)).toEqual(["the config must be a JSON object"]);
    expect(findingsOf([])).toEqual(["the config must be a JSON object"]);
  });
});

describe("delivery: local-main needs an agent merger (D-10)", () => {
  it("flow local-main with no merger is refused by one finding naming delivery.flow, local-main and delivery.merger", () => {
    const findings = findingsOf({ delivery: { flow: "local-main" } });
    expect(findings).toHaveLength(1);
    expect(findings[0]).toBe(
      'delivery.flow "local-main" needs delivery.merger "agent", but delivery.merger is absent, which reads as ' +
        '"human"; with a human merger, local-main is only a manual local merge. Set delivery.merger to ' +
        '"agent", or set delivery.flow to "pr"',
    );
  });

  it("flow local-main with merger human is refused by the same rule", () => {
    const findings = findingsOf({ delivery: { flow: "local-main", merger: "human" } });
    expect(findings).toHaveLength(1);
    expect(findings[0]).toContain('delivery.flow "local-main" needs delivery.merger "agent"');
    expect(findings[0]).toContain('but delivery.merger is "human"');
    expect(findings[0]).toContain('Set delivery.merger to "agent", or set delivery.flow to "pr"');
  });

  it("flow local-main with merger agent is ok, with the other keys at their defaults", () => {
    expect(parseDeliveryConfig({ delivery: { flow: "local-main", merger: "agent" } })).toEqual({
      kind: "ok",
      value: { ...DELIVERY_DEFAULTS, flow: "local-main", merger: "agent" },
    });
  });

  it("an empty delivery object is ok and equals the defaults", () => {
    expect(parseDeliveryConfig({ delivery: {} })).toEqual({ kind: "ok", value: { ...DELIVERY_DEFAULTS } });
  });

  it("flow pr with either merger is ok", () => {
    for (const merger of DELIVERY_MERGERS) {
      const r = parseDeliveryConfig({ delivery: { flow: "pr", merger } });
      expect(r.kind).toBe("ok");
    }
  });

  it("an unknown flow or merger is refused by name and the allowed set is quoted back", () => {
    expect(findingsOf({ delivery: { flow: "fast" } })).toEqual([
      'delivery.flow "fast" is not a known flow; the allowed flows are: pr, local-main',
    ]);
    expect(findingsOf({ delivery: { merger: "bot" } })).toEqual([
      'delivery.merger "bot" is not a known merger; the allowed mergers are: human, agent',
    ]);
  });
});

describe("delivery: every key has a closed set (D-10)", () => {
  it("the reviews and merge styles are the D-10 spellings", () => {
    expect([...DELIVERY_REVIEWS]).toEqual(["agent", "manual"]);
    expect([...DELIVERY_MERGE_STYLES]).toEqual(["squash", "merge", "ff"]);
  });

  // (2026-12-27, plan 51-01) the whole setting now carries `model` and `pr_base`. `push_main` is false in it, because
  // integration-branch refuses true (51 D-14); the case below keeps the six older keys, with `push_main` true.
  it("a whole valid setting reads as ok, every key as written", () => {
    const value = {
      model: "integration-branch",
      flow: "local-main",
      merger: "agent",
      review: "manual",
      merge_style: "ff",
      push_main: false,
      target: "develop",
      pr_base: "main",
    } as const;
    expect(parseDeliveryConfig({ delivery: value })).toEqual({ kind: "ok", value });
  });

  it("the same setting with no model and no pr_base reads as before, with both null (51 D-20)", () => {
    const value = {
      flow: "local-main",
      merger: "agent",
      review: "manual",
      merge_style: "ff",
      push_main: true,
      target: "develop",
    } as const;
    expect(parseDeliveryConfig({ delivery: value })).toEqual({
      kind: "ok",
      value: { model: null, ...value, pr_base: null },
    });
  });

  for (const review of ["agent", "manual"]) {
    it(`review ${review} is ok`, () => {
      expect(parseDeliveryConfig({ delivery: { review } }).kind).toBe("ok");
    });
  }

  for (const merge_style of ["squash", "merge", "ff"]) {
    it(`merge_style ${merge_style} is ok`, () => {
      expect(parseDeliveryConfig({ delivery: { merge_style } }).kind).toBe("ok");
    });
  }

  for (const [key, value, finding] of [
    ["flow", "PR", 'delivery.flow "PR" is not a known flow; the allowed flows are: pr, local-main'],
    ["flow", 1, "delivery.flow 1 is not a known flow; the allowed flows are: pr, local-main"],
    ["merger", "Agent", 'delivery.merger "Agent" is not a known merger; the allowed mergers are: human, agent'],
    ["merger", null, "delivery.merger null is not a known merger; the allowed mergers are: human, agent"],
    ["review", "none", 'delivery.review "none" is not a known review; the allowed reviews are: agent, manual'],
    ["review", "human", 'delivery.review "human" is not a known review; the allowed reviews are: agent, manual'],
    [
      "merge_style",
      "rebase",
      'delivery.merge_style "rebase" is not a known merge style; the allowed merge styles are: squash, merge, ff',
    ],
    [
      "merge_style",
      "",
      'delivery.merge_style "" is not a known merge style; the allowed merge styles are: squash, merge, ff',
    ],
  ] as const) {
    it(`refuses delivery.${key} ${JSON.stringify(value)}, naming the key, the value and the allowed set`, () => {
      expect(findingsOf({ delivery: { [key]: value } })).toEqual([finding]);
    });
  }

  // (2026-12-27, plan 51-01) the quoted list grew from six keys to eight.
  it("an unknown key is refused by name with the eight allowed keys quoted", () => {
    expect(findingsOf({ delivery: { flow_mode: "pr" } })).toEqual([
      "delivery.flow_mode is not a known key; the allowed keys are: model, flow, merger, review, merge_style, push_main, target, pr_base",
    ]);
  });

  for (const [why, value] of [
    ["a string", "pr"],
    ["an array", [{ flow: "pr" }]],
    ["null", null],
    ["a number", 1],
  ] as const) {
    it(`a non-object delivery (${why}) is refused`, () => {
      expect(findingsOf({ delivery: value })).toEqual([
        "delivery must be an object with the optional keys: model, flow, merger, review, merge_style, push_main, target, pr_base",
      ]);
    });
  }

  for (const value of [true, false]) {
    it(`push_main ${value} is ok`, () => {
      const r = parseDeliveryConfig({ delivery: { push_main: value } });
      expect(r).toEqual({ kind: "ok", value: { ...DELIVERY_DEFAULTS, push_main: value } });
    });
  }

  for (const value of ["true", "false", 1, 0, null, "yes"] as const) {
    it(`push_main ${JSON.stringify(value)} is refused: only JSON true and false are legal`, () => {
      expect(findingsOf({ delivery: { push_main: value } })).toEqual([
        `delivery.push_main ${JSON.stringify(value)} is not a boolean; the allowed values are: true, false`,
      ]);
    });
  }

  it("several bad keys give one finding each", () => {
    expect(findingsOf({ delivery: { flow: "x", review: "y", push_main: "true", extra: 1 } })).toHaveLength(4);
  });
});

describe("delivery: the target is a safe branch-name subset (threat T-47.1-01)", () => {
  for (const target of ["main", "develop", "release/2.0", "trunk_1", "a", "feature/x-y.z", "lock/a", "a.locks/b", "a.b/c", "a".repeat(DELIVERY_TARGET_MAX)]) {
    it(`target ${JSON.stringify(target.length > 20 ? `${target.length} characters` : target)} is legal`, () => {
      const r = parseDeliveryConfig({ delivery: { target } });
      expect(r).toEqual({ kind: "ok", value: { ...DELIVERY_DEFAULTS, target } });
    });
  }

  it("the longest legal target is 200 characters", () => {
    expect(DELIVERY_TARGET_MAX).toBe(200);
  });

  for (const [target, why] of [
    ["-x", "it starts with \"-\""],
    ["--force", "it starts with \"-\""],
    ["a..b", 'it holds ".."'],
    ["a//b", 'it holds "//"'],
    ["/a", 'it starts with "/"'],
    ["a/", 'it ends with "/"'],
    ["a.", 'it ends with "."'],
    ["a.lock", 'it ends with ".lock"'],
    ["a b", "it holds a character outside the allowed set"],
    ["a~1", "it holds a character outside the allowed set"],
    ["a^", "it holds a character outside the allowed set"],
    ["a:b", "it holds a character outside the allowed set"],
    ["main@{1}", "it holds a character outside the allowed set"],
    ["a\\b", "it holds a character outside the allowed set"],
    ["ma\u00efn", "it holds a character outside the allowed set"],
    ["", "it is empty"],
    ["a".repeat(256), "it is longer than 200 characters"],
    ["a".repeat(DELIVERY_TARGET_MAX + 1), "it is longer than 200 characters"],
    [".hidden", 'a part of it starts with "."'],
    ["a/.b", 'a part of it starts with "."'],
    ["foo.lock/bar", 'a part of it ends with ".lock"'],
    ["a/b.lock/c", 'a part of it ends with ".lock"'],
    ["HEAD", 'it is "HEAD"'],
  ] as const) {
    const shown = target.length > 20 ? `${target.length} characters` : JSON.stringify(target);
    it(`target ${shown} is refused (${why})`, () => {
      const findings = findingsOf({ delivery: { target } });
      expect(findings).toHaveLength(1);
      expect(findings[0]).toContain(`delivery.target ${JSON.stringify(target)} is not an allowed branch name: ${why}`);
      expect(findings[0]).toContain('A target is 1 to 200 characters from A-Z, a-z, 0-9, ".", "_", "/" and "-"');
    });
  }

  it("the rule text names the per-part `.lock` limit", () => {
    const findings = findingsOf({ delivery: { target: "foo.lock/bar" } });
    expect(findings).toHaveLength(1);
    expect(findings[0]).toContain('has no part that starts with "." or ends with ".lock"');
  });

  it("every name the rule admits is a name git admits (bounded, WR-06)", () => {
    const alphabet = ["a", ".", "/", "-", "_"];
    const names: string[] = [];
    let level = [""];
    for (let length = 1; length <= 4; length += 1) {
      level = level.flatMap((prefix) => alphabet.map((c) => prefix + c));
      names.push(...level);
    }
    names.push("foo.lock/bar", "a/b.lock/c", "a.lock", "HEAD", "a./b", "lock/a", "release/2.0");
    const admitted = names.filter((name) => parseDeliveryConfig({ delivery: { target: name } }).kind === "ok");
    expect(admitted.length).toBeGreaterThan(100);
    const refusedByGit = admitted.filter((name) => {
      try {
        execFileSync("git", ["check-ref-format", "--branch", name], { stdio: "ignore", cwd: join(import.meta.dirname, "..") });
        return false;
      } catch {
        return true;
      }
    });
    expect(refusedByGit).toEqual([]);
  });

  for (const value of [1, null, true, ["main"], { name: "main" }] as const) {
    it(`a non-string target ${JSON.stringify(value)} is refused`, () => {
      const findings = findingsOf({ delivery: { target: value } });
      expect(findings).toHaveLength(1);
      expect(findings[0]).toContain(`delivery.target ${JSON.stringify(value)} is not an allowed branch name: it is not a string`);
    });
  }
});

describe("delivery: the predicates fail closed (D-11; threat T-47.1-02)", () => {
  const absent = parseDeliveryConfig({});
  const invalidAgent = parseDeliveryConfig({ delivery: { merger: "agent", push_main: "true", flow: "local-main", review: "x" } });
  const invalidPush = parseDeliveryConfig({ delivery: { push_main: true, merger: "Agent" } });
  const permissive = parseDeliveryConfig({ delivery: { flow: "local-main", merger: "agent", push_main: true } });
  const strict = parseDeliveryConfig({ delivery: { flow: "pr", merger: "human", push_main: false } });

  it("the fixtures read as intended", () => {
    expect(absent.kind).toBe("absent");
    expect(invalidAgent.kind).toBe("invalid");
    expect(invalidPush.kind).toBe("invalid");
    expect(permissive.kind).toBe("ok");
    expect(strict.kind).toBe("ok");
  });

  it("deliveryAgentMerges is true only for an ok reading with merger agent", () => {
    expect(deliveryAgentMerges(permissive)).toBe(true);
    expect(deliveryAgentMerges(parseDeliveryConfig({ delivery: { merger: "agent" } }))).toBe(true);
    expect(deliveryAgentMerges(strict)).toBe(false);
    expect(deliveryAgentMerges(absent)).toBe(false);
    expect(deliveryAgentMerges(invalidAgent)).toBe(false);
    expect(deliveryAgentMerges(invalidPush)).toBe(false);
  });

  it("deliveryPushesTarget is true only for an ok reading with push_main true", () => {
    expect(deliveryPushesTarget(permissive)).toBe(true);
    expect(deliveryPushesTarget(parseDeliveryConfig({ delivery: { push_main: true } }))).toBe(true);
    expect(deliveryPushesTarget(strict)).toBe(false);
    expect(deliveryPushesTarget(absent)).toBe(false);
    expect(deliveryPushesTarget(invalidAgent)).toBe(false);
    expect(deliveryPushesTarget(invalidPush)).toBe(false);
  });

  it("deliveryFlowIsLocalMain is true only for an ok reading with flow local-main", () => {
    expect(deliveryFlowIsLocalMain(permissive)).toBe(true);
    expect(deliveryFlowIsLocalMain(strict)).toBe(false);
    expect(deliveryFlowIsLocalMain(absent)).toBe(false);
    expect(deliveryFlowIsLocalMain(invalidAgent)).toBe(false);
    expect(deliveryFlowIsLocalMain(parseDeliveryConfig({ delivery: { flow: "local-main" } }))).toBe(false);
  });

  it("deliveryIsIntegrationBranch is true only for an ok reading with model integration-branch (51-01)", () => {
    const shape = { model: "integration-branch", flow: "local-main", merger: "agent", target: "develop", pr_base: "main" };
    expect(deliveryIsIntegrationBranch(parseDeliveryConfig({ delivery: shape }))).toBe(true);
    expect(deliveryIsIntegrationBranch(parseDeliveryConfig({ delivery: { ...shape, push_main: true } }))).toBe(false);
    expect(deliveryIsIntegrationBranch(permissive)).toBe(false);
    expect(deliveryIsIntegrationBranch(absent)).toBe(false);
    expect(deliveryIsIntegrationBranch(invalidAgent)).toBe(false);
  });

  it("a hand-built result that is not ok never reads as permissive", () => {
    const forged = { kind: "invalid", findings: [] } as DeliveryConfigResult;
    expect(deliveryAgentMerges(forged)).toBe(false);
    expect(deliveryPushesTarget(forged)).toBe(false);
    expect(deliveryFlowIsLocalMain(forged)).toBe(false);
    expect(deliveryIsIntegrationBranch(forged)).toBe(false);
  });
});

describe("delivery: no mode limits the setting (D-16)", () => {
  it("enterprise mode with a compliance regime reads the same as lean", () => {
    const delivery = { flow: "local-main", merger: "agent", push_main: true };
    const lean = parseDeliveryConfig({ mode: "lean", delivery });
    const enterprise = parseDeliveryConfig({ mode: "enterprise", compliance_regime: ["SOC2", "GDPR"], delivery });
    expect(enterprise).toEqual(lean);
    expect(enterprise.kind).toBe("ok");
    expect(deliveryAgentMerges(enterprise)).toBe(true);
  });
});

describe("delivery: the retired checkpoints.open_pr sentence (47.1-06, D-12, D-29)", () => {
  // One sentence, two readers: the structure validator refuses the key with it and the installer reports it with it
  // (install/install.ts reportRetiredConfigKeys), so a user who meets the change in either place reads the same words.
  it("names the key, says to delete it, and names delivery.merger and its default human", () => {
    expect(DELIVERY_OPEN_PR_RETIRED).toContain('"checkpoints.open_pr"');
    expect(DELIVERY_OPEN_PR_RETIRED).toContain("delete the key");
    expect(DELIVERY_OPEN_PR_RETIRED).toContain('"delivery.merger"');
    expect(DELIVERY_OPEN_PR_RETIRED).toContain('"human"');
    expect(DELIVERY_OPEN_PR_RETIRED).toContain('"agent"');
  });

  it("is one line with no trailing full stop, so each reader can frame it", () => {
    expect(DELIVERY_OPEN_PR_RETIRED).not.toContain("\n");
    expect(DELIVERY_OPEN_PR_RETIRED.endsWith(".")).toBe(false);
  });
});

describe("delivery: a ticket's stricter route, the `## Delivery` section (47.1-09, DLV-09, D-14)", () => {
  /** A ticket's text: frontmatter, a title, then `body`. */
  const ticket = (body: string): string => `---\ncolumn: Backlog\nstatus: backlog\n---\n# ABC-1 a ticket\n${body}`;
  const allowed = "flow: pr, merger: human, review: manual, push_main: false";

  it("the four legal lines are the tightening value of each key", () => {
    expect(TICKET_DELIVERY_HEADING).toBe("## Delivery");
    expect([...TICKET_DELIVERY_LINES]).toEqual(["flow: pr", "merger: human", "review: manual", "push_main: false"]);
    expect(Object.isFrozen(TICKET_DELIVERY_LINES)).toBe(true);
  });

  it("a ticket with no `## Delivery` section gives no finding", () => {
    expect(ticketDeliveryFindings(ticket(""))).toEqual([]);
    expect(ticketDeliveryFindings(ticket("\n## Blocked\n- 2026-12-01, raised by BA/PM: x (owner: named human)\n"))).toEqual([]);
  });

  it("`merger: human` and `review: manual` give no finding, blank lines ignored, up to the next level-two heading", () => {
    const body = "\n## Delivery\n\nmerger: human\n\nreview: manual\n\n## Board notes\nmerger: agent\n";
    expect(ticketDeliveryFindings(ticket(body))).toEqual([]);
    expect(ticketDeliveryFindings(ticket(`\n## Delivery\n${TICKET_DELIVERY_LINES.join("\n")}\n`))).toEqual([]);
  });

  it("`merger: agent` gives one finding naming the line and the four allowed lines", () => {
    const findings = ticketDeliveryFindings(ticket("\n## Delivery\nmerger: agent\n"));
    expect(findings).toHaveLength(1);
    expect(findings[0]).toContain('"merger: agent"');
    expect(findings[0]).toContain("## Delivery");
    expect(findings[0]).toContain("stricter");
    expect(findings[0]).toContain(allowed);
  });

  for (const line of ["flow: local-main", "push_main: true", "target: dev", "merge_style: ff", "review: agent", "merger human", "- merger: human", "anything"]) {
    it(`\`${line}\` gives one finding that quotes it and lists the four allowed lines`, () => {
      const findings = ticketDeliveryFindings(ticket(`\n## Delivery\nflow: pr\n${line}\n`));
      expect(findings).toHaveLength(1);
      expect(findings[0]).toContain(JSON.stringify(line));
      expect(findings[0]).toContain(allowed);
    });
  }

  it("a repeated `review: manual` gives one finding that says each line appears at most once", () => {
    const findings = ticketDeliveryFindings(ticket("\n## Delivery\nreview: manual\nreview: manual\n"));
    expect(findings).toHaveLength(1);
    expect(findings[0]).toContain('"review: manual"');
    expect(findings[0]).toContain("at most once");
  });

  it("an empty section and a second `## Delivery` heading are each one finding", () => {
    expect(ticketDeliveryFindings(ticket("\n## Delivery\n\n## Blocked\n- x\n"))).toHaveLength(1);
    const twice = ticketDeliveryFindings(ticket("\n## Delivery\nflow: pr\n\n## Delivery\nmerger: human\n"));
    expect(twice).toHaveLength(1);
    expect(twice[0]).toContain("more than once");
  });

  it("a `## Delivery` line inside a fenced block is not a heading, and CRLF reads as LF", () => {
    expect(ticketDeliveryFindings(ticket("\n```\n## Delivery\nmerger: agent\n```\n"))).toEqual([]);
    expect(ticketDeliveryFindings(ticket("\r\n## Delivery\r\nmerger: human\r\n"))).toEqual([]);
    expect(ticketDeliveryFindings(ticket("\r\n## Delivery\r\nmerger: agent\r\n"))).toHaveLength(1);
  });

  it("a finding is one line and carries no planning ID", () => {
    const [finding] = ticketDeliveryFindings(ticket("\n## Delivery\nmerger: agent\x1b[31m\n"));
    expect(finding).not.toContain("\n");
    expect(finding).not.toContain("\x1b");
    expect(finding).not.toMatch(/\bD-\d+/);
  });

  // WR-05 (plan 47.1-18): a heading that renders as the `## Delivery` section opens it in every spelling.
  for (const heading of [" ## Delivery", "   ## Delivery", "##  Delivery", "##\tDelivery", "## Delivery ##", "## delivery", "## DELIVERY"]) {
    it(`a near-miss heading ${JSON.stringify(heading)} opens the section and gives a spelling finding`, () => {
      const spelling = (f: string): boolean =>
        f.includes(JSON.stringify(heading)) && f.includes("write it exactly as") && f.includes('"## Delivery"');
      const loose = ticketDeliveryFindings(ticket(`\n${heading}\nmerger: agent\n`));
      expect(loose).toHaveLength(2);
      expect(loose.filter(spelling)).toHaveLength(1);
      expect(loose.filter((f) => !spelling(f))[0]).toContain('"merger: agent"');
      const strict = ticketDeliveryFindings(ticket(`\n${heading}\nmerger: human\n`));
      expect(strict).toHaveLength(1);
      expect(spelling(strict[0] as string)).toBe(true);
    });
  }

  it("a line indented four spaces, a level-three heading and a level-one heading do not open the section", () => {
    for (const heading of ["    ## Delivery", "### Delivery", "# Delivery"]) {
      expect(ticketDeliveryFindings(ticket(`\n${heading}\nmerger: agent\n`))).toEqual([]);
    }
  });

  it("an exact and a near-miss heading count as two", () => {
    const findings = ticketDeliveryFindings(ticket("\n## Delivery\nflow: pr\n\n## delivery\nmerger: human\n"));
    expect(findings).toHaveLength(2);
    expect(findings.filter((f) => f.includes("more than once"))).toHaveLength(1);
    expect(findings.filter((f) => f.includes("write it exactly as"))).toHaveLength(1);
  });

  it("trailing whitespace after `## Delivery` is still the exact spelling", () => {
    expect(ticketDeliveryFindings(ticket("\n## Delivery  \nmerger: human\n"))).toEqual([]);
  });

  it("the spelling finding is one line and carries no planning ID", () => {
    const findings = ticketDeliveryFindings(ticket("\n## delivery\nmerger: human\n"));
    expect(findings).toHaveLength(1);
    const [finding] = findings as [string];
    expect(finding).not.toContain("\n");
    expect(finding).not.toContain("\x1b");
    expect(finding).not.toMatch(/\bD-\d+/);
  });
});

describe("delivery: the module is pure", () => {
  it("the module imports nothing", () => {
    const text = readFileSync(join(import.meta.dirname, "delivery.ts"), "utf8");
    const sf = ts.createSourceFile("delivery.ts", text, ts.ScriptTarget.Latest, true);
    const imports = sf.statements.filter((s) => ts.isImportDeclaration(s) || ts.isImportEqualsDeclaration(s));
    expect(imports.map((s) => s.getText(sf))).toEqual([]);
  });
});
