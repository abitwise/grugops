// packed-install-check.ts — the packed-tarball round trip (phase 46, plan 46-04; INST-01, INST-02).
//
//   node scripts/packed-install-check.js --tarball <file-or-directory> [--checkout <dir>]
//
// It proves the whole one-command path from a tarball `npm pack` made of this tree: npx fetches the
// package from the tarball into an empty npm cache, runs its `grugops` bin (install/grugops.js), and
// the launcher runs the single installer. Three steps run in a fresh git repository whose CLAUDE.md
// the user owns:
//   1. install  `--target <repo> --claude --codex --antigravity --opencode --copilot --pi --yes`
//               (all six agents, so every host-entry carrier in the tarball is read):
//               exit 0 and `== install complete ==`;
//   2. check    `--check --target <repo>`: exit 0 and a line starting `ALL CHECKS PASSED`;
//   3. uninstall `uninstall --target <repo>`, fetched again into a second, EMPTY npm cache:
//               exit 0, `== uninstall complete`, and CLAUDE.md back to the user's bytes.
// Each step prints `PASS <step>` or `FAIL <step>: <reason>` (with the exit code and the last 20
// output lines), then `== packed install check: PASS ==` (exit 0) or `== packed install check: FAIL ==`
// (exit 1). A usage error is exit 2.
//
// ONE CHECK, TWO CALLERS: install/packed-install.test.ts runs it in the vitest suite, and the CI
// packed-install job (plan 46-06) runs it on ubuntu and windows-latest. The script itself is
// excluded from the package (`!scripts/packed-install-check.js` in package.json `files`).
//
// EVERY WRITE LANDS IN SCRATCH FOLDERS THIS SCRIPT CREATED under os.tmpdir(): the repository, the
// kit home (GRUGOPS_HOME), the home (HOME, USERPROFILE) and the two npm caches. They are removed on
// every exit path. The caller's INSTALL_MODE, GRUGOPS_SRC, GRUGOPS_NPX_VERSION, TARGET and DRY_RUN
// are removed from the child environment, so an exported value cannot change what is proven.
//
// --checkout (default: the repository this script sits in) names the tree the tarball must come
// from: the tarball's file name must be `grugops-<version>.tgz` for that tree's package.json version.
//
// WINDOWS (46-RESEARCH Pitfall 8): `npx` is `npx.cmd`, which Node spawns only through a shell. The
// arguments are never quoted for cmd.exe: an argument holding whitespace or one of `& | < > ^ " % !`
// throws instead.
//
// Clear professional voice: this is a release gate.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
const USAGE = "usage: node scripts/packed-install-check.js --tarball <file-or-directory> [--checkout <dir>]";
const AGENT_FLAGS = ["--claude", "--codex", "--antigravity", "--opencode", "--copilot", "--pi"];
const USER_CLAUDE_MD = "mine\n";
const STEP_TIMEOUT_MS = 150_000;
const CMD_UNSAFE = /[\s&|<>^"%!]/;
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
function main() {
    const opts = parseArgs(process.argv.slice(2));
    const tarball = resolveTarball(opts.tarball);
    const scratch = mkdtempSync(join(tmpdir(), "grugops-packed-"));
    let failed = false;
    const fail = (step, reason, r) => {
        failed = true;
        const exit = r === undefined ? "" : ` (exit ${r.status === null ? "none" : r.status})`;
        process.stdout.write(`FAIL ${step}: ${reason}${exit}\n`);
        if (r !== undefined) {
            if (r.error !== undefined)
                process.stdout.write(`    error: ${r.error}\n`);
            process.stdout.write(`    last 20 output lines:\n${lastLines(r.output, 20)}\n`);
        }
    };
    const pass = (step) => {
        process.stdout.write(`PASS ${step}\n`);
    };
    try {
        // Preflight: the version comes from the tarball's file name (`grugops-<v>.tgz`, plan 46-05), and the tarball comes
        // from the named checkout.
        const named = /^grugops-(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)\.tgz$/.exec(basename(tarball));
        if (named === null) {
            fail("tarball", `${basename(tarball)} is not named grugops-<version>.tgz`);
            return 1;
        }
        const version = named[1];
        const pkgText = readFileSync(join(opts.checkout, "package.json"), "utf8");
        const checkoutVersion = String(JSON.parse(pkgText).version ?? "");
        if (version !== checkoutVersion) {
            fail("tarball", `${basename(tarball)} is not grugops-${checkoutVersion}.tgz, the package of ${opts.checkout}`);
            return 1;
        }
        pass("tarball");
        const repo = join(scratch, "repo");
        const kitHome = join(scratch, "kit-home");
        const home = join(scratch, "home");
        const cacheA = join(scratch, "npm-cache-a");
        const cacheB = join(scratch, "npm-cache-b");
        for (const d of [repo, home, cacheA, cacheB])
            mkdirSync(d); // the kit home is created by the install
        const gitInit = spawnSync("git", ["init", "-q"], { cwd: repo, encoding: "utf8" });
        if (gitInit.error || gitInit.status !== 0) {
            fail("setup", `git init failed: ${gitInit.error?.message ?? gitInit.stderr}`);
            return 1;
        }
        const claudeMd = join(repo, "CLAUDE.md");
        writeFileSync(claudeMd, USER_CLAUDE_MD);
        const npx = (args, cache) => {
            const full = ["--yes", `--package=${tarball}`, "grugops", ...args];
            const env = { ...process.env };
            for (const k of ["INSTALL_MODE", "GRUGOPS_SRC", "GRUGOPS_NPX_VERSION", "TARGET", "DRY_RUN"])
                delete env[k];
            env.HOME = home;
            env.USERPROFILE = home;
            env.GRUGOPS_HOME = kitHome;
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
        // INST-05 (plan 46-05): no output line of an npx step names an `_npx` folder or the npm cache folder the step used,
        // because npm may delete both; a printed command or source line naming one stops working.
        const cacheProblem = (r) => {
            const lines = r.output.replace(/\r\n/g, "\n").split("\n");
            const cacheSpellings = r.cache === undefined ? [] : [r.cache, r.cache.split("\\").join("/")];
            const hit = lines.find((l) => l.includes("_npx") || cacheSpellings.some((c) => l.includes(c)));
            return hit === undefined ? null : `an output line names the npm cache: ${JSON.stringify(hit.slice(0, 200))}`;
        };
        // 1. install, all six agents.
        const install = npx(["--target", repo, ...AGENT_FLAGS, "--yes"], cacheA);
        const recorded = () => {
            try {
                const marker = JSON.parse(readFileSync(join(repo, ".grugops", "install.json"), "utf8"));
                return JSON.stringify(marker.source ?? null);
            }
            catch (e) {
                return `<unreadable: ${e.message}>`;
            }
        };
        if (install.status !== 0)
            fail("install", "the install did not exit 0", install);
        else if (!install.output.includes("== install complete =="))
            fail("install", "no `== install complete ==` line", install);
        else if (cacheProblem(install) !== null)
            fail("install", cacheProblem(install), install);
        else if (recorded() !== JSON.stringify(`npm:grugops@${version}`))
            fail("install", `.grugops/install.json source is ${recorded()}, not "npm:grugops@${version}"`, install);
        else
            pass("install");
        // 2. check.
        if (!failed) {
            const check = npx(["--check", "--target", repo], cacheA);
            if (check.status !== 0)
                fail("check", "the check did not exit 0", check);
            else if (!/^ALL CHECKS PASSED/m.test(check.output))
                fail("check", "no line starting `ALL CHECKS PASSED`", check);
            else if (cacheProblem(check) !== null)
                fail("check", cacheProblem(check), check);
            else
                pass("check");
        }
        // 3. uninstall from a second, empty cache.
        if (!failed) {
            const un = npx(["uninstall", "--target", repo], cacheB);
            if (un.status !== 0)
                fail("uninstall", "the uninstall did not exit 0", un);
            else if (!un.output.includes("== uninstall complete"))
                fail("uninstall", "no `== uninstall complete` line", un);
            else if (cacheProblem(un) !== null)
                fail("uninstall", cacheProblem(un), un);
            else {
                let after = "";
                try {
                    after = readFileSync(claudeMd, "utf8");
                }
                catch (e) {
                    after = `<unreadable: ${e.message}>`;
                }
                if (after !== USER_CLAUDE_MD)
                    fail("uninstall", `CLAUDE.md reads ${JSON.stringify(after)}, not the user's ${JSON.stringify(USER_CLAUDE_MD)}`, un);
                else
                    pass("uninstall");
            }
        }
        return failed ? 1 : 0;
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
