# Contributing to grugops

Thank you for your interest in contributing to grugops. The following rules keep the project
legally clean and on-brand. They are not optional.

## Contributor rules

- Mascot/illustration PRs must be original work and must not resemble the "Grug" children's-book
  character. Maintainers will reject anything that does.
- Do not add copy that claims or implies a tie to the children's books or their characters/stories.
- Keep "grug" usage in the developer-philosophy sense throughout.

## Releasing (maintainers)

A release goes to npm only through the release workflow (`.github/workflows/release.yml`) and npm
staged publishing. The workflow stages a version. A named human approves it, and only then is it
public.

### Who does what

An agent may prepare a release: the version bump, and a passing
`node scripts/version-agreement.js v<version>`. A named human pushes `main`, pushes the tag, and
approves the staged version. No agent approves a staged version, configures trusted publishing or
pushes a release tag. The npm package `grugops` belongs to the maintainer's personal npm account.

### History

`3.1.0-rc.0` was published once by hand to claim the package name. It has no `bin`, so it does not
install. It is the only version ever published by hand; every later version goes through the
release workflow. A package's first version is never staged, because staging a package that does
not yet exist publishes a `0.0.0-stage` placeholder version. A `0.0.0-stage` version appeared on
the registry anyway when rc.0 was published by hand; its cause is `UNKNOWN - verify`, and npm
versions are permanent. After that publish, on 2026-11-28, `npm view grugops dist-tags` showed both
`next` and `latest` at `3.1.0-rc.0`. Moving `latest` is a human decision made with `npm dist-tag`.

### One-time setup

1. Wait until `release.yml` and the packed-install jobs are green on `main`.
2. Configure the trusted publisher so that it may only stage, never publish directly. This needs
   npm 11.15.0 or later and two-factor authentication on your npm account:

   ```sh
   npm trust github grugops --file release.yml --repo abitwise/grugops --allow-stage-publish
   ```

3. Push the first release tag right away. npm requires a new trusted publisher configuration to
   complete its first successful publish within 2 days. Whether a staged version that is not yet
   approved counts as that publish is `UNKNOWN - verify`, so approve the staged version inside the
   2-day window. An expired configuration cannot be edited; it must be revoked and created again.

### After the first approval

On npmjs.com, open the package settings for `grugops` and set publishing access to require
two-factor authentication and disallow tokens. npm's documentation says this setting only affects
traditional token authentication, so publishing through trusted publishing (OIDC) keeps working.
No npm token exists in the repository or in its secrets, and none is added.

### Each release

1. Bump every version text together, then check that they agree:
   `node scripts/version-agreement.js v<version>` must print `PASS`.
2. Push `main` and wait for the `ci` workflow to be green.
3. Tag and push the tag:

   ```sh
   git tag v<version>
   git push origin v<version>
   ```

   A `vX.Y.Z-rc.N` tag stages the version under the dist-tag `next`. A plain `vX.Y.Z` tag stages
   it under `latest`. Other tags, such as the milestone tags `v3.0` and `v3.1`, start no release.
4. Watch the release run. Its jobs are `gates` (version agreement, the tagged commit is on `main`,
   build freshness), `packed-install` (the packed tarball installs on ubuntu and Windows) and
   `publish` (stages that same tarball).
5. Review and decide:

   ```sh
   npm stage list grugops
   npm stage view <stage-id>
   npm stage approve <stage-id>
   ```

   `npm stage approve` asks for two-factor authentication. To refuse the version instead, run
   `npm stage reject <stage-id>`.

### Never re-tag, never reuse a version

npm versions are permanent. When a staged version is rejected, or the release run fails after the
tag was pushed, the fix ships as the next version number (the next `-rc.N`, or a patch), and the
old tag stays as history. Never move, delete and re-push a release tag.

### Record what the registry shows

After each approval, record the output of `npm view grugops dist-tags --json`, and what the
npmjs.com page for the new version shows about provenance. Whether provenance survives staged
publishing is `UNKNOWN - verify` until it is observed. Missing provenance is a known gap and does
not block a release. Do not claim provenance in any document before it has been seen.

### Optional hardening

Add a GitHub tag ruleset that limits who may push tags matching `v*`.
