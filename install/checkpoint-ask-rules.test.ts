// checkpoint-ask-rules.test.ts — pure unit cases for the ask-rule declaration (D-18, D-29).
//
// Imports only the sibling module (the committed .js, the repo idiom). The installer-side
// behaviour — the settings merge, the ledger, dry run, uninstall — is driven end to end by spawning
// the committed installer in install.test.ts; the cross-check of the disposition canonicalizer
// against scripts/checkpoints.js lives there too, under that file's documented test-only exception.

import { describe, it, expect } from "vitest";
import {
  ASK_RULE_CHECKPOINTS,
  ASK_RULE_ROWS,
  askRulesFor,
  allAskRules,
  canonicalizeCheckpointDisposition,
  checkpointsToWrite,
  isIntegrationPushAskRule,
  rulesToWrite,
} from "./checkpoint-ask-rules.js";
import { parseDeliveryConfig } from "./delivery.js";

// The four rule shapes measured against Claude Code's matcher (33.1-RESEARCH § Q1). `<tool>` is one
// word; `<verb>` may be two words (`pr merge`).
const FORM_A = /^Bash\([a-z]+ [a-z][a-z ]* \*\)$/; //       Bash(<tool> <verb> *)
const FORM_B = /^Bash\([a-z]+ \* [a-z][a-z ]* \*\)$/; //    Bash(<tool> * <verb> *)
const FORM_C = /^Bash\([a-z]+ \* [a-z][a-z ]*[a-z]\)$/; //  Bash(<tool> * <verb>)
const FORM_FLAG = /^Bash\([a-z]+ \*--[a-z-]+\*\)$/; //       Bash(<tool> *<flag>*)

describe("checkpoint ask rules: the derived set", () => {
  it("the count is derived from the table (verbs x 3 + flags) AND pinned as a number (55)", () => {
    const derived = ASK_RULE_ROWS.reduce((n, row) => n + row.verbs.length * 3 + row.flags.length, 0);
    const rules = allAskRules();
    expect(rules.length).toBe(derived);
    // CARDINALITY AS A NUMBER: equality alone passes when the table and the derivation shrink together.
    expect(rules.length).toBe(55);
    expect(new Set(rules).size).toBe(rules.length);
  });

  it("the merge checkpoint yields 6 rules and the deploy checkpoint 49", () => {
    expect(askRulesFor("protected_branch_merge").length).toBe(6);
    expect(askRulesFor("production_requires_human_confirmation").length).toBe(49);
    expect(ASK_RULE_CHECKPOINTS.length).toBe(2);
  });

  it("the merge rules are exactly the six gh pr merge / git push forms", () => {
    expect(askRulesFor("protected_branch_merge")).toEqual([
      "Bash(gh pr merge *)",
      "Bash(gh * pr merge *)",
      "Bash(gh * pr merge)",
      "Bash(git push *)",
      "Bash(git * push *)",
      "Bash(git * push)",
    ]);
  });

  it("every rule matches one of the four measured form shapes", () => {
    const unmatched = allAskRules().filter(
      (r) => !FORM_A.test(r) && !FORM_B.test(r) && !FORM_C.test(r) && !FORM_FLAG.test(r),
    );
    expect(unmatched).toEqual([]);
  });

  it("D-29: no rule carries the local ref-write verb", () => {
    const offending = allAskRules().filter((r) => r.includes("update-ref"));
    expect(offending).toEqual([]);
    for (const row of ASK_RULE_ROWS) expect(row.verbs).not.toContain("update-ref");
  });

  it("vercel is governed by --prod only, and allAskRules keeps checkpoint order", () => {
    expect(askRulesFor("production_requires_human_confirmation")).toContain("Bash(vercel *--prod*)");
    expect(allAskRules().filter((r) => r.startsWith("Bash(vercel"))).toEqual(["Bash(vercel *--prod*)"]);
    expect(allAskRules()).toEqual([
      ...askRulesFor(ASK_RULE_CHECKPOINTS[0]),
      ...askRulesFor(ASK_RULE_CHECKPOINTS[1]),
    ]);
  });
});

describe("checkpoint ask rules: which checkpoints are written", () => {
  const both = ["protected_branch_merge", "production_requires_human_confirmation"];

  it("a non-object or absent configuration writes both (fail closed)", () => {
    for (const cfg of [undefined, null, 1, "x", [], true]) expect(checkpointsToWrite(cfg)).toEqual(both);
  });

  it("a missing or non-object checkpoints object writes both", () => {
    for (const cfg of [{}, { checkpoints: null }, { checkpoints: "block" }, { checkpoints: [] }, { checkpoints: {} }]) {
      expect(checkpointsToWrite(cfg)).toEqual(both);
    }
  });

  it("only an exact notify or off lowers a checkpoint", () => {
    expect(checkpointsToWrite({ checkpoints: { protected_branch_merge: "off" } })).toEqual([
      "production_requires_human_confirmation",
    ]);
    expect(checkpointsToWrite({ checkpoints: { production_requires_human_confirmation: "notify" } })).toEqual([
      "protected_branch_merge",
    ]);
    expect(
      checkpointsToWrite({ checkpoints: { protected_branch_merge: "off", production_requires_human_confirmation: "off" } }),
    ).toEqual([]);
    for (const v of ["OFF", "Off", true, false, null, 0, "", "block"]) {
      expect(checkpointsToWrite({ checkpoints: { protected_branch_merge: v } })).toEqual(both);
    }
  });

  it("the canonicalizer maps exactly block/notify/off to themselves and everything else to block", () => {
    expect(canonicalizeCheckpointDisposition("block")).toBe("block");
    expect(canonicalizeCheckpointDisposition("notify")).toBe("notify");
    expect(canonicalizeCheckpointDisposition("off")).toBe("off");
    for (const v of ["OFF", "Notify", " off", true, null, undefined, {}, []]) {
      expect(canonicalizeCheckpointDisposition(v)).toBe("block");
    }
  });
});

// THE DELIVERY GATE (phase 47.1, plan 47.1-03, DLV-07; 47.1 D-11, D-13). The rule strings and the pins
// above do not change; only which rows rulesToWrite keeps for a given `delivery` setting.
describe("checkpoint ask rules: the delivery gate (47.1 D-13)", () => {
  const GH_MERGE = ["Bash(gh pr merge *)", "Bash(gh * pr merge *)", "Bash(gh * pr merge)"];
  const GIT_PUSH = ["Bash(git push *)", "Bash(git * push *)", "Bash(git * push)"];
  const DEPLOY = askRulesFor("production_requires_human_confirmation");

  it("only the gh pr merge row and the git push row carry a delivery gate", () => {
    const gated = ASK_RULE_ROWS.filter((row) => row.deliveryGate !== undefined).map((row) => [row.tool, row.deliveryGate]);
    expect(gated).toEqual([
      ["gh", "merger"],
      ["git", "push_main"],
    ]);
    for (const row of ASK_RULE_ROWS) {
      if (row.checkpoint === "production_requires_human_confirmation") expect(row.deliveryGate).toBeUndefined();
    }
  });

  it("merger agent: 52 rules, none of the 3 gh pr merge forms, the 3 git push forms and all 49 deploy rules kept", () => {
    const plan = rulesToWrite({ delivery: { merger: "agent" } });
    expect(plan.rules.length).toBe(52);
    for (const rule of GH_MERGE) expect(plan.rules).not.toContain(rule);
    for (const rule of GIT_PUSH) expect(plan.rules).toContain(rule);
    expect(plan.rules.filter((r) => DEPLOY.includes(r))).toEqual(DEPLOY);
    expect(plan.omitted.map((o) => [o.key, [...o.rules]])).toEqual([["delivery.merger", GH_MERGE]]);
  });

  it("push_main true: 52 rules with no git push form; both gates open: the 49 deploy rules alone", () => {
    const push = rulesToWrite({ delivery: { push_main: true } });
    expect(push.rules.length).toBe(52);
    for (const rule of GIT_PUSH) expect(push.rules).not.toContain(rule);
    for (const rule of GH_MERGE) expect(push.rules).toContain(rule);
    expect(push.omitted.map((o) => [o.key, [...o.rules]])).toEqual([["delivery.push_main", GIT_PUSH]]);
    const both = rulesToWrite({ delivery: { flow: "local-main", merger: "agent", push_main: true } });
    expect(both.rules).toEqual(DEPLOY);
    expect(both.rules.length).toBe(49);
    expect(both.omitted.map((o) => o.key)).toEqual(["delivery.merger", "delivery.push_main"]);
  });

  it("a delivery setting the grammar refuses opens no gate: all 55 rules (threat T-47.1-06)", () => {
    const refused: unknown[] = [
      { delivery: { flow: "local-main" } }, // local-main with an absent (human) merger
      { delivery: { merger: "agent", push_main: "true" } }, // push_main is a string
      { delivery: { merger: "agent", push_main: 1 } },
      { delivery: { merger: "agent", extra: true } }, // an unknown key
      { delivery: "agent" },
      { delivery: null },
      { delivery: [] },
      { delivery: { push_main: true, target: "../x" } },
    ];
    expect(refused.length).toBe(8);
    for (const cfg of refused) {
      const plan = rulesToWrite(cfg);
      expect(`${JSON.stringify(cfg)}: ${plan.rules.length}`).toBe(`${JSON.stringify(cfg)}: 55`);
      expect(plan.omitted).toEqual([]);
    }
  });

  it("a lowered merge checkpoint lists no delivery omission: the checkpoint already removed the rows", () => {
    const plan = rulesToWrite({ checkpoints: { protected_branch_merge: "off" }, delivery: { merger: "agent", push_main: true } });
    expect(plan.rules).toEqual(DEPLOY);
    expect(plan.omitted).toEqual([]);
  });

  // Plan 51-24 (2026-12-28, 51 D-25): the workflows can find another branch than `main` when no `target` is written. The rules
  // name no landing branch without the integration-branch model, so they do not depend on it.
  it("51-CR-01: the ask rules are the same with `target` absent, `main`, `master` and `trunk`, for each of three shapes", () => {
    for (const [shape, count] of [
      [{}, 55],
      [{ flow: "local-main", merger: "agent" }, 52],
      [{ flow: "local-main", merger: "agent", push_main: true }, 49],
    ] as const) {
      const without = rulesToWrite({ delivery: shape });
      expect(without.rules.length, JSON.stringify(shape)).toBe(count);
      for (const target of ["main", "master", "trunk"]) {
        expect(rulesToWrite({ delivery: { ...shape, target } }), `${JSON.stringify(shape)} with ${target}`).toEqual(without);
      }
    }
  });

  it("no delivery, and a wrong-case merger, give all 55 rules in allAskRules order and omit nothing", () => {
    for (const cfg of [undefined, {}, { checkpoints: {} }, { delivery: { merger: "Agent" } }]) {
      const plan = rulesToWrite(cfg);
      expect(plan.rules).toEqual(allAskRules());
      expect(plan.rules.length).toBe(55);
      expect(plan.omitted).toEqual([]);
    }
  });
});

// THE INTEGRATION-BRANCH RULES (plan 51-03, BRANCH-09; 51 D-14, D-15, D-16). The setup of the model writes its own push
// rules in place of the three broad ones, and keeps the `gh pr merge` rules although its merger is an agent.
describe("checkpoint ask rules: the integration-branch model (51 D-14, D-15, D-16)", () => {
  const GH_MERGE = ["Bash(gh pr merge *)", "Bash(gh * pr merge *)", "Bash(gh * pr merge)"];
  const GIT_PUSH = ["Bash(git push *)", "Bash(git * push *)", "Bash(git * push)"];
  const DEPLOY = askRulesFor("production_requires_human_confirmation");

  /** A valid integration-branch setting with the protected base `base`. */
  const setting = (base: string): Record<string, unknown> => ({
    model: "integration-branch",
    flow: "local-main",
    merger: "agent",
    target: base === "develop" ? "integration" : "develop",
    pr_base: base,
  });

  /** The bodies as 51-RESEARCH.md Flag 6 lists them, written out here and never derived from the module. */
  const FORCE_BODIES = ["*--force*", "-f *", "* -f *", "* -f", "*+*"];
  const baseBodies = (b: string): string[] => [`* ${b}`, `* ${b} *`, `*:${b}`, `*:${b} *`, `*refs/heads/${b}`, `*refs/heads/${b} *`];
  const pushRules = (b: string): string[] =>
    ["git push ", "git * push "].flatMap((prefix) => [...FORCE_BODIES, ...baseBodies(b)].map((body) => `Bash(${prefix}${body})`));

  it("a valid setting gives 74 rules in one order: 3 gh pr merge, 22 push, 49 deploy, with no duplicate", () => {
    const plan = rulesToWrite({ delivery: setting("main") });
    // ASK_RULE_CHECKPOINTS order puts the merge checkpoint first, and the push rules stand where the git push row stood.
    expect(plan.rules).toEqual([...GH_MERGE, ...pushRules("main"), ...DEPLOY]);
    // The counts as numbers and as the sum of their parts, so neither can move alone.
    expect([DEPLOY.length, GH_MERGE.length, pushRules("main").length]).toEqual([49, 3, 22]);
    expect(plan.rules.length).toBe(74);
    expect(plan.rules.length).toBe(DEPLOY.length + GH_MERGE.length + 2 * (FORCE_BODIES.length + baseBodies("main").length));
    expect(new Set(plan.rules).size).toBe(74);
    for (const rule of GIT_PUSH) expect(plan.rules).not.toContain(rule);
    // The order depends on the setting alone, not on the key order in the file.
    const reversed = Object.fromEntries(Object.entries(setting("main")).reverse());
    expect(rulesToWrite({ delivery: reversed })).toEqual(plan);
  });

  it("the only omission is the git push row, with the key delivery.model", () => {
    const plan = rulesToWrite({ delivery: setting("main") });
    expect(plan.omitted.map((o) => [o.row.tool, o.key, [...o.rules]])).toEqual([["git", "delivery.model", GIT_PUSH]]);
  });

  it("a setting the grammar refuses gives the 55 static rules and no narrow one (51 D-14)", () => {
    const { pr_base: _base, ...noBase } = setting("main");
    const { merger: _merger, ...noMerger } = setting("main");
    const refused: readonly (readonly [string, Record<string, unknown>])[] = [
      ["push_main true", { ...setting("main"), push_main: true }],
      ["no pr_base", noBase],
      ["no merger", noMerger],
      ["pr_base equal to target", { ...setting("main"), target: "Main" }],
      ["an unknown key", { ...setting("main"), extra: 1 }],
      // A crafted name must never become part of a pattern (threat T-51-14).
      ...["*", "main*", "main)", "main) Bash(git push *", "a b", "main:x", "'main'", "-f", "", "refs/heads/main"].map(
        (name) => [`pr_base ${JSON.stringify(name)}`, { ...setting("main"), pr_base: name }] as const,
      ),
      ["pr_base that is not a string", { ...setting("main"), pr_base: ["main"] }],
      // 16 before plan 51-24 (2026-12-28, 51-IN-01), which refuses two names that git cannot hold together (threat T-51-123).
      ["51-IN-01: target main/next with pr_base main", { ...setting("main"), target: "main/next" }],
      ["51-IN-01: target develop with pr_base develop/base", { ...setting("develop/base"), target: "develop" }],
    ];
    expect(refused.length).toBe(18);
    for (const [why, delivery] of refused) {
      const plan = rulesToWrite({ delivery });
      expect(plan.rules.length, why).toBe(55);
      expect(plan.rules, why).toEqual(allAskRules());
      expect(plan.omitted, why).toEqual([]);
    }
  });

  it("a lowered merge checkpoint gives the 49 deploy rules and no push rule; a lowered deploy checkpoint the other 25", () => {
    for (const value of ["notify", "off"]) {
      const plan = rulesToWrite({ checkpoints: { protected_branch_merge: value }, delivery: setting("main") });
      expect(plan.rules, value).toEqual(DEPLOY);
      expect(plan.rules.length, value).toBe(49);
      expect(plan.omitted, value).toEqual([]);
    }
    const merge = rulesToWrite({ checkpoints: { production_requires_human_confirmation: "off" }, delivery: setting("main") });
    expect(merge.rules).toEqual([...GH_MERGE, ...pushRules("main")]);
    expect(merge.rules.length).toBe(25);
  });

  it("the trunk and github-flow labels change nothing", () => {
    const rows: readonly (readonly [string, Record<string, unknown>, number])[] = [
      ["trunk", { flow: "local-main", merger: "agent" }, 52],
      ["trunk", { flow: "local-main", merger: "agent", push_main: true }, 49],
      ["github-flow", {}, 55],
      ["github-flow", { merger: "agent" }, 52],
    ];
    for (const [model, delivery, count] of rows) {
      const labelled = rulesToWrite({ delivery: { model, ...delivery } });
      expect(labelled, model).toEqual(rulesToWrite({ delivery }));
      expect(labelled.rules.length, model).toBe(count);
    }
  });

  // A SMALL MATCHER, for this table only: it reads `*` as any text and everything else as itself, and anchors both
  // ends. It is a model of the documented rule form, not Claude Code's matcher; what that one really does is measured
  // in 51-ASK-RULE-EVIDENCE.md. Nothing outside this test judges a command.
  const matchedBy = (command: string, bodies: readonly string[]): string[] =>
    bodies.filter((body) => {
      const pattern = body.split("*").map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[\\s\\S]*");
      return new RegExp(`^${pattern}$`).test(command);
    });
  const bodiesOf = (base: string, prefix: string): string[] =>
    rulesToWrite({ delivery: setting(base) })
      .rules.map((rule) => rule.slice("Bash(".length, -1))
      .filter((body) => body.startsWith(prefix));

  it("each of the eleven bodies matches its command and misses a near one", () => {
    // Each row: a body of the base `main`, a command it must match, and a near command it must not match.
    const table: readonly (readonly [string, string, string])[] = [
      ["*--force*", "git push --force-with-lease origin develop", "git push --follow-tags origin develop"],
      ["-f *", "git push -f origin develop", "git push -fu origin develop"],
      ["* -f *", "git push origin -f develop", "git push origin my-f develop"],
      ["* -f", "git push origin develop -f", "git push origin develop-f"],
      ["*+*", "git push origin +develop", "git push origin develop"],
      ["* main", "git push origin main", "git push origin maintenance"],
      ["* main *", "git push origin main --tags", "git push origin feat-main-menu --tags"],
      ["*:main", "git push origin develop:main", "git push origin develop:maintenance"],
      ["*:main *", "git push origin develop:main --tags", "git push origin develop:main-2 --tags"],
      ["*refs/heads/main", "git push origin develop:refs/heads/main", "git push origin develop:refs/heads/x-main"],
      ["*refs/heads/main *", "git push origin HEAD:refs/heads/main --tags", "git push origin HEAD:refs/heads/main2 --tags"],
    ];
    expect(table.map(([body]) => body)).toEqual([...FORCE_BODIES, ...baseBodies("main")]);
    for (const [body, hit, near] of table) {
      expect(matchedBy(hit, [`git push ${body}`]), `${body} on ${hit}`).toHaveLength(1);
      expect(matchedBy(near, [`git push ${body}`]), `${body} on ${near}`).toHaveLength(0);
      const withC = (command: string): string => command.replace("git push", "git -C . push");
      expect(matchedBy(withC(hit), [`git * push ${body}`]), `${body} on ${withC(hit)}`).toHaveLength(1);
      expect(matchedBy(withC(near), [`git * push ${body}`]), `${body} on ${withC(near)}`).toHaveLength(0);
    }
  });

  it("for the bases main, dev and release.1, the rules match risky pushes and no ordinary one", () => {
    const FORCED = ["--force origin develop", "origin develop --force", "--force-with-lease origin develop", "-f origin develop", "origin -f develop", "origin develop -f", "origin +develop"];
    const ordinary: Record<string, readonly string[]> = {
      main: ["origin maintenance", "origin feat-main-menu", "-u origin maintenance", "origin domain"],
      dev: ["origin develop", "origin develop --tags", "-u origin feat/dev-tools", "origin devel:devel"],
      "release.1": ["origin releaseX1", "origin release.10", "origin release-1"],
    };
    // Spellings the rules are known to miss; the git host is what stops them.
    const missed = (b: string): string[] => [`-uf origin develop`, `--mirror origin`, `origin develop:heads/${b}`, `origin ${b.toUpperCase()}`];
    for (const [base, names] of Object.entries(ordinary)) {
      const risky = [...FORCED, `origin ${base}`, `origin ${base} --tags`, `origin develop:${base}`, `origin develop:${base} --tags`, `origin develop:refs/heads/${base}`, `origin develop:refs/heads/${base} --tags`];
      const quiet = ["origin develop", "origin develop:refs/heads/grugops/batch-1", ...names, ...missed(base)];
      for (const [prefix, spelled] of [["git push ", "git push "], ["git * push ", "git -C . push "]] as const) {
        const bodies = bodiesOf(base, prefix);
        expect(bodies.length, `${base} ${prefix}`).toBe(11);
        for (const args of risky) expect(matchedBy(spelled + args, bodies).length, `${base}: ${spelled}${args}`).toBeGreaterThan(0);
        for (const args of quiet) expect(matchedBy(spelled + args, bodies), `${base}: ${spelled}${args}`).toEqual([]);
      }
      // A bare push, and a push inside `sh -c`, name nothing a rule could match.
      const all = [...bodiesOf(base, "git push "), ...bodiesOf(base, "git * push ")];
      for (const command of ["git push", "git push origin", `sh -c 'git push origin ${base}'`]) expect(matchedBy(command, all), command).toEqual([]);
    }
  });

  it("isIntegrationPushAskRule knows the 22 rules of any legal base, and no static or user rule", () => {
    for (const base of ["main", "dev", "develop", "release.1", "release/2.x", "a", "_x", "f", "Main-2", "x".repeat(200)]) {
      const rules = rulesToWrite({ delivery: setting(base) }).rules.slice(3, 25);
      expect(rules, base).toEqual(pushRules(base));
      for (const rule of rules) expect(isIntegrationPushAskRule(rule), rule).toBe(true);
    }
    for (const rule of allAskRules()) expect(isIntegrationPushAskRule(rule), rule).toBe(false);
    const others = [
      "Bash(git push upstream *)",
      "Bash(git push)",
      "Bash(git push * )",
      "Bash(git push * --tags)",
      "Bash(git push * a b)",
      "Bash(git push *:ma*in)",
      "Bash(git push * main",
      "Bash(git pull * main)",
      "Read(git push * main)",
      "Bash(rm -rf *)",
      "",
    ];
    for (const rule of others) expect(isIntegrationPushAskRule(rule), rule).toBe(false);
  });

  it("the shape test takes a name of exactly the characters the grammar allows", () => {
    let legal = 0;
    for (let code = 32; code < 127; code++) {
      const name = `a${String.fromCharCode(code)}b`;
      const allowed = parseDeliveryConfig({ delivery: setting(name) }).kind === "ok";
      if (allowed) legal++;
      expect(isIntegrationPushAskRule(`Bash(git push *:${name})`), JSON.stringify(name)).toBe(allowed);
    }
    // A-Z, a-z, 0-9 and the four marks `.`, `_`, `/`, `-`.
    expect(legal).toBe(66);
  });
});
