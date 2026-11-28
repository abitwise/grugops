#!/usr/bin/env node
// install/grugops.ts — the npm bin (`npx grugops@<version> ...`). Phase 46, plan 46-04.
//
// NOT A SECOND INSTALLER (D-07/D-08). It does four things and nothing else:
//   1. the Node floor runs first (./node-floor.js, D-16);
//   2. a first argument of `uninstall` runs install/uninstall.js with the remaining arguments, and
//      every other argument list runs install/install.js unchanged (D-08);
//   3. the child gets GRUGOPS_SRC set to this package's root and GRUGOPS_NPX_VERSION set to this
//      package's version, overriding any exported value (D-09); no `npm_*` variable is read;
//   4. it ends with the child's exit code, re-raising the child's signal when the child was killed
//      by one.
// It parses no other flag, holds no target logic, holds no lock and writes no file, so an
// interrupted npx run guarantees exactly what an interrupted checkout run does.
//
// SYNTAX LIMIT: the floor import is the only static import, and this file uses only syntax Node 14
// parses, so old Node reaches the floor sentence instead of a parse or link error (46-RESEARCH E5).
// Everything else is loaded with `await import(...)` after the floor has run.
//
// Clear professional voice: this is a user-facing safety surface.
// D-16: the Node floor runs before any other module body, because ESM evaluates imports in order.
import "./node-floor.js";
const { spawnSync } = await import("node:child_process");
const { join, resolve } = await import("node:path");
const { readUserFile, canonicalPathSpelling } = await import("./user-file.js");
const { NPX_VERSION_ENV } = await import("./npx-marker.js");
// import.meta.dirname is safe here: the floor above guarantees Node 22 or later. Never derive the
// path from `new URL(import.meta.url).pathname`, which gives `/C:/...` on Windows.
const PACKAGE_ROOT = resolve(import.meta.dirname, "..");
const PACKAGE_JSON = join(PACKAGE_ROOT, "package.json");
const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;
/** The package version from this package's own package.json, or the reason it cannot be read. */
function packageVersion() {
    const read = readUserFile(PACKAGE_JSON);
    if (read.state !== "ok") {
        if (read.state === "not-regular")
            return { problem: "it is a " + read.kind + ", not a file" };
        if (read.state === "unreadable")
            return { problem: "unreadable: " + read.code };
        if (read.state === "too-large")
            return { problem: "too large: " + read.size + " bytes" };
        return { problem: "it does not exist" };
    }
    let parsed;
    try {
        parsed = JSON.parse(read.text);
    }
    catch {
        return { problem: "it is not valid JSON" };
    }
    if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
        return { problem: "it is not a JSON object" };
    }
    const pkg = parsed;
    if (pkg.name !== "grugops")
        return { problem: "its name is not grugops" };
    if (typeof pkg.version !== "string" || !SEMVER.test(pkg.version)) {
        return { problem: "it holds no SemVer version" };
    }
    return { version: pkg.version };
}
const found = packageVersion();
if ("problem" in found) {
    process.stderr.write("grugops: cannot read the package version from " +
        canonicalPathSpelling(PACKAGE_JSON) +
        " (" +
        found.problem +
        "); the package is incomplete. Nothing was written.\n");
    process.exit(1);
}
const args = process.argv.slice(2);
const isUninstall = args[0] === "uninstall";
const script = join(PACKAGE_ROOT, isUninstall ? "install/uninstall.js" : "install/install.js");
const childArgs = isUninstall ? args.slice(1) : args;
const env = { ...process.env };
env.GRUGOPS_SRC = canonicalPathSpelling(PACKAGE_ROOT);
env[NPX_VERSION_ENV] = found.version;
const r = spawnSync(process.execPath, [script, ...childArgs], { stdio: "inherit", env });
if (r.error) {
    process.stderr.write("grugops: could not start the installer (" + r.error.message + ").\n");
    process.exit(1);
}
if (r.signal) {
    process.kill(process.pid, r.signal);
    // Fallback when the re-raised signal does not end this process (for example on Windows).
    process.exit(1);
}
process.exit(r.status ?? 1);
