// packed-install-check.ts — the packed-tarball round trip (phase 46, plans 46-04 and 46-05; INST-01, INST-02, INST-05).
//
//   node scripts/packed-install-check.js --tarball <file-or-directory> [--checkout <dir>]
//
// It proves the whole one-command path from a tarball `npm pack` made of this tree: npx fetches the
// package from the tarball into an empty npm cache, runs its `grugops` bin (install/grugops.js), and
// the launcher runs the single installer. The steps run in a fresh git repository whose CLAUDE.md the
// user owns (`<flags>` is all six agent flags, so every host-entry carrier in the tarball is read):
//   1. dry-run    `--target <repo> <flags> --yes --dry-run`: exit 0, `mode:   DRY_RUN (no filesystem changes)`,
//                 no kit home made, the repository tree unchanged;
//   2. install    `--target <repo> <flags> --yes`: exit 0, `== install complete ==`, and the marker's `source`
//                 is `npm:grugops@<v>` (D-10);
//   3. reinstall  the same install again: the repository tree and the kit home tree are byte-identical before and
//                 after it ([EDGE INST-02/idempotency]);
//   4. check      `--check --target <repo>`: exit 0 and a line starting `ALL CHECKS PASSED`;
//   5. update     `--update`: exit 0, `== update complete ==`, and the hint `npx grugops@<v> --check --target <repo>`
//                 (D-12);
//   6. migrate    `--migrate --target <repo>`: exit 0 on an already-current repository;
//   7. twin       a checkout install (`node <checkout>/install/install.js`) into a twin repository with the same kit
//                 home: the kit home is unchanged apart from its kit-home record `.grugops-kit.json` and holds no
//                 `src` entry (the package is not copied into it), and the two repository trees are equal apart
//                 from the marker's `target` and `source` (INST-01);
//   8. uninstall-dry-run  `uninstall --target <repo> --dry-run`: exit 0, `mode:   DRY_RUN`, the repository unchanged;
//   9. uninstall  `uninstall --target <repo>`, fetched again into a second, EMPTY npm cache: exit 0,
//                 `== uninstall complete`, then a checkout uninstall of the twin; the two leftover trees are equal
//                 and both CLAUDE.md files are back to the user's bytes.
// Every npx step also fails when an output line names an `_npx` folder or the npm cache folder it used (INST-05):
// a printed command or `source:` line naming one stops working once npm clears its cache.
// A `PASS tarball` preflight line comes first. Each step prints `PASS <step>` or `FAIL <step>: <reason>` (with the
// exit code and the last 20 output lines); the first failure ends the run. Then `== packed install check: PASS ==`
// (exit 0) or `== packed install check: FAIL ==` (exit 1). A usage error is exit 2.
//
// ONE CHECK, TWO CALLERS: install/packed-install.test.ts runs it in the vitest suite, and the CI
// packed-install job (plan 46-06) runs it on ubuntu and windows-latest. The script itself is
// excluded from the package (`!scripts/packed-install-check.js` in package.json `files`).
//
// EVERY WRITE LANDS IN SCRATCH FOLDERS THIS SCRIPT CREATED under os.tmpdir(): the repository and its twin, the
// kit home (GRUGOPS_HOME), the home (HOME, USERPROFILE) and the two npm caches. They are removed on
// every exit path. The caller's INSTALL_MODE, GRUGOPS_SRC, GRUGOPS_NPX_VERSION, TARGET and DRY_RUN
// are removed from every child environment, so an exported value cannot change what is proven.
//
// --checkout (default: the repository this script sits in) names the tree the tarball must come
// from: the version is read from the tarball's file name (`grugops-<version>.tgz`), and it must be that tree's
// package.json version. The twin steps run that tree's committed install.js and uninstall.js.
//
// WINDOWS (46-RESEARCH Pitfall 8): `npx` is `npx.cmd`, which Node spawns only through a shell. The
// arguments are never quoted for cmd.exe: an argument holding whitespace or one of `& | < > ^ " % !`
// throws instead.
//
// Clear professional voice: this is a release gate.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, readlinkSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { NPX_VERSION_SHAPE } from "../install/npx-marker.js";
const USAGE = "usage: node scripts/packed-install-check.js --tarball <file-or-directory> [--checkout <dir>]";
const AGENT_FLAGS = ["--claude", "--codex", "--antigravity", "--opencode", "--copilot", "--pi"];
const USER_CLAUDE_MD = "mine\n";
// Plan 47-11 (D-25): install refuses a run that names Pi unless the `pi-subagents` package is declared in Pi's settings.
// This is the declaration a user's own `pi install npm:pi-subagents` leaves in `~/.pi/agent/settings.json`, written into
// the scratch home before the first step (the same text as install/installer-paths.test-support.ts
// PI_SUBAGENTS_DECLARATION; this script imports no test support). grugops never installs the package.
const PI_SUBAGENTS_DECLARATION = '{"packages":["npm:pi-subagents"]}\n';
const STEP_TIMEOUT_MS = 150_000;
const CMD_UNSAFE = /[\s&|<>^"%!]/;
const DRY_RUN_LINE = "mode:   DRY_RUN (no filesystem changes)";
/** The kit-home record install writes into the kit home (install.ts KIT_HOME_RECORD); it names the run's kit source. */
const KIT_HOME_RECORD = ".grugops-kit.json";
const MARKER_REL = ".grugops/install.json";
function usage(problem) {
    process.stderr.write(`packed-install-check: ${problem}\n${USAGE}\n`);
    process.exit(2);
}
function parseArgs(argv) {
    let tarball = "";
    let checkout = resolve(import.meta.dirname, "..");
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === "--tarball" || a === "--checkout") {
            const value = argv[++i];
            if (value === undefined || value === "" || value.startsWith("--"))
                usage(`${a} needs a value`);
            if (a === "--tarball")
                tarball = resolve(value);
            else
                checkout = resolve(value);
        }
        else {
            usage(`unknown argument: ${a}`);
        }
    }
    if (tarball === "")
        usage("--tarball is required");
    return { tarball, checkout };
}
/** The one `.tgz` a directory holds, or the file itself. */
function resolveTarball(path) {
    let st;
    try {
        st = statSync(path);
    }
    catch {
        usage(`--tarball ${path} does not exist`);
    }
    if (st.isFile())
        return path;
    if (!st.isDirectory())
        usage(`--tarball ${path} is neither a file nor a directory`);
    const tgz = readdirSync(path).filter((n) => n.endsWith(".tgz"));
    if (tgz.length !== 1)
        usage(`--tarball ${path} must hold exactly one .tgz (found ${tgz.length})`);
    return join(path, tgz[0]);
}
function lastLines(text, n) {
    const lines = text.replace(/\r\n/g, "\n").split("\n");
    while (lines.length > 0 && lines[lines.length - 1] === "")
        lines.pop();
    return lines.slice(-n).map((l) => `    | ${l}`).join("\n");
}
/**
 * A tree's content as a sorted map from a `/`-separated relative path to `dir`, `file <sha256>` or `link <target>`.
 * `skipTop` names top-level entries left out (the repositories' `.git`). A missing root is the empty map.
 */
function treeOf(root, skipTop = []) {
    const out = new Map();
    if (!existsSync(root))
        return out;
    const walk = (dir, rel) => {
        for (const name of readdirSync(dir).sort()) {
            if (rel === "" && skipTop.includes(name))
                continue;
            const abs = join(dir, name);
            const r = rel === "" ? name : `${rel}/${name}`;
            const st = lstatSync(abs);
            if (st.isSymbolicLink())
                out.set(r, `link ${readlinkSync(abs)}`);
            else if (st.isDirectory()) {
                out.set(r, "dir");
                walk(abs, r);
            }
            else
                out.set(r, `file ${createHash("sha256").update(readFileSync(abs)).digest("hex")}`);
        }
    };
    walk(root, "");
    return out;
}
/** The entries in which two trees differ, each `<path>: <a> | <b>`, sorted; [] when they are equal. */
function treeDiff(a, b, skip = () => false) {
    const out = [];
    for (const k of [...new Set([...a.keys(), ...b.keys()])].sort()) {
        if (skip(k))
            continue;
        if (a.get(k) !== b.get(k))
            out.push(`${k}: ${a.get(k) ?? "<absent>"} | ${b.get(k) ?? "<absent>"}`);
    }
    return out;
}
/** Every string inside `v` with `from` replaced by `to`, recursively (keys unchanged). */
function replaceInStrings(v, from, to) {
    if (typeof v === "string")
        return v.split(from).join(to);
    if (Array.isArray(v))
        return v.map((x) => replaceInStrings(x, from, to));
    if (v !== null && typeof v === "object") {
        return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, replaceInStrings(x, from, to)]));
    }
    return v;
}
function main() {
    const opts = parseArgs(process.argv.slice(2));
    const tarball = resolveTarball(opts.tarball);
    const scratch = mkdtempSync(join(tmpdir(), "grugops-packed-"));
    const fail = (step, reason, r) => {
        const exit = r === undefined ? "" : ` (exit ${r.status === null ? "none" : r.status})`;
        process.stdout.write(`FAIL ${step}: ${reason}${exit}\n`);
        if (r !== undefined) {
            if (r.error !== undefined)
                process.stdout.write(`    error: ${r.error}\n`);
            process.stdout.write(`    last 20 output lines:\n${lastLines(r.output, 20)}\n`);
        }
        return 1;
    };
    const pass = (step, detail = "") => {
        process.stdout.write(`PASS ${step}${detail === "" ? "" : ` (${detail})`}\n`);
    };
    try {
        // Preflight: the version comes from the tarball's file name (`grugops-<v>.tgz`, plan 46-05), and the tarball comes
        // from the named checkout.
        const named = /^grugops-(.*)\.tgz$/.exec(basename(tarball));
        const version = named?.[1] ?? "";
        if (!NPX_VERSION_SHAPE.test(version))
            return fail("tarball", `${basename(tarball)} is not named grugops-<version>.tgz`);
        const pkgText = readFileSync(join(opts.checkout, "package.json"), "utf8");
        const checkoutVersion = String(JSON.parse(pkgText).version ?? "");
        if (version !== checkoutVersion) {
            return fail("tarball", `${basename(tarball)} is not grugops-${checkoutVersion}.tgz, the package of ${opts.checkout}`);
        }
        pass("tarball");
        const repo = join(scratch, "repo");
        const twin = join(scratch, "twin");
        const kitHome = join(scratch, "kit-home");
        const home = join(scratch, "home");
        const cacheA = join(scratch, "npm-cache-a");
        const cacheB = join(scratch, "npm-cache-b");
        for (const d of [repo, twin, home, cacheA, cacheB])
            mkdirSync(d); // the kit home is created by the install
        mkdirSync(join(home, ".pi", "agent"), { recursive: true });
        writeFileSync(join(home, ".pi", "agent", "settings.json"), PI_SUBAGENTS_DECLARATION);
        for (const d of [repo, twin]) {
            const gitInit = spawnSync("git", ["init", "-q"], { cwd: d, encoding: "utf8" });
            if (gitInit.error || gitInit.status !== 0)
                return fail("setup", `git init failed: ${gitInit.error?.message ?? gitInit.stderr}`);
            writeFileSync(join(d, "CLAUDE.md"), USER_CLAUDE_MD);
        }
        const repoTree = () => treeOf(repo, [".git"]);
        const twinTree = () => treeOf(twin, [".git"]);
        const kitTree = () => treeOf(kitHome);
        /** The child environment every step shares: the caller's, without the variables that would change what is proven. */
        const baseEnv = () => {
            const env = { ...process.env };
            // PI_CODING_AGENT_DIR too (plan 47-11): Pi's agent directory is then the scratch home's `.pi/agent`, never the caller's.
            for (const k of ["INSTALL_MODE", "GRUGOPS_SRC", "GRUGOPS_NPX_VERSION", "TARGET", "DRY_RUN", "PI_CODING_AGENT_DIR"])
                delete env[k];
            env.HOME = home;
            env.USERPROFILE = home;
            env.GRUGOPS_HOME = kitHome;
            return env;
        };
        const npx = (args, cache) => {
            const full = ["--yes", `--package=${tarball}`, "grugops", ...args];
            const env = baseEnv();
            env.npm_config_cache = cache;
            env.npm_config_update_notifier = "false";
            env.npm_config_fund = "false";
            env.npm_config_audit = "false";
            const win = process.platform === "win32";
            if (win) {
                for (const a of full) {
                    if (CMD_UNSAFE.test(a))
                        throw new Error(`refusing to pass ${JSON.stringify(a)} through cmd.exe unquoted`);
                }
            }
            const r = spawnSync(win ? "npx.cmd" : "npx", full, {
                cwd: repo,
                env,
                encoding: "utf8",
                timeout: STEP_TIMEOUT_MS,
                shell: win,
                maxBuffer: 64 * 1024 * 1024,
            });
            return {
                status: r.status,
                output: `${r.stdout ?? ""}${r.stderr ?? ""}`,
                error: r.error ? r.error.message : undefined,
                cache,
            };
        };
        /** A run of the checkout's own committed binary (`install.js` or `uninstall.js`), as a checkout user runs it. */
        const checkoutRun = (binary, args) => {
            const r = spawnSync(process.execPath, [join(opts.checkout, "install", binary), ...args], {
                cwd: twin,
                env: baseEnv(),
                encoding: "utf8",
                timeout: STEP_TIMEOUT_MS,
                maxBuffer: 64 * 1024 * 1024,
            });
            return { status: r.status, output: `${r.stdout ?? ""}${r.stderr ?? ""}`, error: r.error ? r.error.message : undefined };
        };
        // INST-05 (plan 46-05): no output line of an npx step names an `_npx` folder or the npm cache folder the step used,
        // because npm may delete both; a printed command or source line naming one stops working.
        const cacheProblem = (r) => {
            const lines = r.output.replace(/\r\n/g, "\n").split("\n");
            const cacheSpellings = r.cache === undefined ? [] : [r.cache, r.cache.split("\\").join("/")];
            const hit = lines.find((l) => l.includes("_npx") || cacheSpellings.some((c) => l.includes(c)));
            return hit === undefined ? null : `an output line names the npm cache: ${JSON.stringify(hit.slice(0, 200))}`;
        };
        /** The common failure of an npx step: a non-zero exit, a missing line, or a line naming the npm cache. */
        const npxStepProblem = (r, mustHold) => {
            if (r.status !== 0)
                return "the step did not exit 0";
            if (!r.output.includes(mustHold))
                return `no \`${mustHold}\` line`;
            return cacheProblem(r);
        };
        const markerOf = (root) => {
            try {
                return JSON.parse(readFileSync(join(root, ...MARKER_REL.split("/")), "utf8"));
            }
            catch (e) {
                return `<unreadable: ${e.message}>`;
            }
        };
        const installArgs = (target) => ["--target", target, ...AGENT_FLAGS, "--yes"];
        // 1. dry-run: the preview writes nothing, not even the kit home.
        {
            const before = repoTree();
            const r = npx([...installArgs(repo), "--dry-run"], cacheA);
            const problem = npxStepProblem(r, DRY_RUN_LINE);
            if (problem !== null)
                return fail("dry-run", problem, r);
            if (existsSync(kitHome))
                return fail("dry-run", `the preview made the kit home ${kitHome}`, r);
            const changed = treeDiff(before, repoTree());
            if (changed.length > 0)
                return fail("dry-run", `the preview changed the repository: ${changed.slice(0, 5).join("; ")}`, r);
            pass("dry-run");
        }
        // 2. install, all six agents; the marker records the package spec.
        {
            const r = npx(installArgs(repo), cacheA);
            const problem = npxStepProblem(r, "== install complete ==");
            if (problem !== null)
                return fail("install", problem, r);
            const marker = markerOf(repo);
            const source = typeof marker === "string" ? marker : JSON.stringify(marker.source ?? null);
            if (source !== JSON.stringify(`npm:grugops@${version}`))
                return fail("install", `${MARKER_REL} source is ${source}, not "npm:grugops@${version}"`, r);
            pass("install");
        }
        // 3. reinstall: the same install again changes no byte of the repository or the kit home.
        {
            const repoBefore = repoTree();
            const kitBefore = kitTree();
            const r = npx(installArgs(repo), cacheA);
            const problem = npxStepProblem(r, "== install complete ==");
            if (problem !== null)
                return fail("reinstall", problem, r);
            const changed = [...treeDiff(repoBefore, repoTree()).map((d) => `repo ${d}`), ...treeDiff(kitBefore, kitTree()).map((d) => `kit home ${d}`)];
            if (changed.length > 0)
                return fail("reinstall", `the second install is not idempotent: ${changed.slice(0, 5).join("; ")}`, r);
            // Premise: the comparison read the trees the first install wrote, so equal cannot come from two empty walks.
            if (repoBefore.size < 10 || !kitBefore.has("agent-factory"))
                return fail("reinstall", `premise: the trees compared are too small (repository ${repoBefore.size} entries, kit home ${kitBefore.size})`, r);
            pass("reinstall", `repository ${repoBefore.size} entries and kit home ${kitBefore.size} entries byte-identical`);
        }
        // 4. check.
        {
            const r = npx(["--check", "--target", repo], cacheA);
            if (r.status !== 0)
                return fail("check", "the check did not exit 0", r);
            if (!/^ALL CHECKS PASSED/m.test(r.output))
                return fail("check", "no line starting `ALL CHECKS PASSED`", r);
            const cache = cacheProblem(r);
            if (cache !== null)
                return fail("check", cache, r);
            pass("check");
        }
        // 5. update: the kit home refreshed from the running package; the hint is the npx --check command (D-12).
        {
            const r = npx(["--update"], cacheA);
            const problem = npxStepProblem(r, "== update complete ==");
            if (problem !== null)
                return fail("update", problem, r);
            const hint = `npx grugops@${version} --check --target <repo>`;
            if (!r.output.includes(hint))
                return fail("update", `no line holds \`${hint}\``, r);
            pass("update");
        }
        // 6. migrate: an already-current repository; nothing is migrated.
        {
            const r = npx(["--migrate", "--target", repo], cacheA);
            if (r.status !== 0)
                return fail("migrate", "the step did not exit 0", r);
            const cache = cacheProblem(r);
            if (cache !== null)
                return fail("migrate", cache, r);
            pass("migrate");
        }
        // 7. twin: a checkout install builds the same kit home and the same repository (INST-01).
        {
            const kitBefore = kitTree();
            const r = checkoutRun("install.js", installArgs(twin));
            if (r.status !== 0)
                return fail("twin", "the checkout install did not exit 0", r);
            if (!r.output.includes("== install complete =="))
                return fail("twin", "the checkout install printed no `== install complete ==` line", r);
            if (!kitBefore.has("agent-factory"))
                return fail("twin", "premise: the kit home holds no agent-factory", r);
            const kitChanged = treeDiff(kitBefore, kitTree(), (rel) => rel === KIT_HOME_RECORD);
            if (kitChanged.length > 0)
                return fail("twin", `the checkout install's kit home differs from the npx install's: ${kitChanged.slice(0, 5).join("; ")}`, r);
            if (existsSync(join(kitHome, "src")))
                return fail("twin", "the kit home holds a src entry", r);
            const treeChanged = treeDiff(repoTree(), twinTree(), (rel) => rel === MARKER_REL);
            if (treeChanged.length > 0)
                return fail("twin", `the repository trees differ: ${treeChanged.slice(0, 5).join("; ")}`, r);
            const a = markerOf(repo);
            const b = markerOf(twin);
            if (typeof a === "string" || typeof b === "string")
                return fail("twin", `a marker is unreadable: ${typeof a === "string" ? a : ""} ${typeof b === "string" ? b : ""}`, r);
            const { target: _ta, source: _sa, ...restA } = a;
            const { target: _tb, source: _sb, ...restB } = b;
            if (JSON.stringify(restA) !== JSON.stringify(replaceInStrings(restB, twin, repo))) {
                return fail("twin", `the markers differ apart from target and source:\n    npx:      ${JSON.stringify(restA).slice(0, 300)}\n    checkout: ${JSON.stringify(restB).slice(0, 300)}`, r);
            }
            if (b.source !== undefined)
                return fail("twin", `the checkout install recorded a source (${JSON.stringify(b.source)})`, r);
            const top = [...kitBefore.keys()].filter((k) => !k.includes("/") && k !== KIT_HOME_RECORD).sort();
            pass("twin", `kit home entries compared: ${top.join(", ")} (${KIT_HOME_RECORD} excluded); repository ${repoTree().size} entries`);
        }
        // 8. uninstall-dry-run: the preview removes nothing.
        {
            const before = repoTree();
            const r = npx(["uninstall", "--target", repo, "--dry-run"], cacheA);
            const problem = npxStepProblem(r, "mode:   DRY_RUN");
            if (problem !== null)
                return fail("uninstall-dry-run", problem, r);
            const changed = treeDiff(before, repoTree());
            if (changed.length > 0)
                return fail("uninstall-dry-run", `the preview changed the repository: ${changed.slice(0, 5).join("; ")}`, r);
            pass("uninstall-dry-run");
        }
        // 9. uninstall from a second, empty cache, then the twin from the checkout: the same leftovers, the user's CLAUDE.md.
        {
            const r = npx(["uninstall", "--target", repo], cacheB);
            const problem = npxStepProblem(r, "== uninstall complete");
            if (problem !== null)
                return fail("uninstall", problem, r);
            const t = checkoutRun("uninstall.js", ["--target", twin]);
            if (t.status !== 0)
                return fail("uninstall", "the checkout uninstall of the twin did not exit 0", t);
            const changed = treeDiff(repoTree(), twinTree());
            if (changed.length > 0)
                return fail("uninstall", `the leftover trees differ: ${changed.slice(0, 5).join("; ")}`, r);
            for (const [label, root] of [["repository", repo], ["twin", twin]]) {
                let after = "";
                try {
                    after = readFileSync(join(root, "CLAUDE.md"), "utf8");
                }
                catch (e) {
                    after = `<unreadable: ${e.message}>`;
                }
                if (after !== USER_CLAUDE_MD)
                    return fail("uninstall", `the ${label}'s CLAUDE.md reads ${JSON.stringify(after)}, not the user's ${JSON.stringify(USER_CLAUDE_MD)}`, r);
            }
            pass("uninstall");
        }
        return 0;
    }
    finally {
        rmSync(scratch, { recursive: true, force: true });
    }
}
let code;
try {
    code = main();
}
catch (e) {
    process.stdout.write(`FAIL run: ${e.message}\n`);
    code = 1;
}
process.stdout.write(code === 0 ? "== packed install check: PASS ==\n" : "== packed install check: FAIL ==\n");
process.exit(code);
