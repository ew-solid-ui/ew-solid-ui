# Versioning Policy

[中文](./VERSIONING.zh-CN.md)

## Version lines

| Line | Purpose | Distribution |
| --- | --- | --- |
| `0.0.x` | Stable line for production use | `latest` dist-tag |
| `0.0.x-beta.N` | Previews of small features and fixes | `beta` dist-tag |
| `0.1.x` | `solid-js` 2.x support, not in development | separate branch |

### 0.0.x: stable releases

`0.0.x` is the only line that promises stability. Small features and fixes land as betas first;
once they accumulate and are verified, they are consolidated into one `0.0.x` stable release.

- Only the patch digit moves: `0.0.11 → 0.0.12`; never jump to a higher version
- `package.json` always carries the stable version; beta numbers are never committed
- A stable release also publishes the companion packages and the docs-site themes

### 0.0.x-beta.N: small features and fixes

A single small feature or fix ships as a beta first instead of taking its own `0.0.x` number.

- Versions look like `0.0.12-beta.1` with the tag `v0.0.12-beta.1`
- `package.json` stays at `0.0.12`; the beta number is injected only while publishing
- A root beta publishes only `ew-solid-ui`. Companion packages and docs-site themes are released
  from their own beta tags (see "Docs framework and theme packages") instead of riding along,
  so a stable version number never occupies the `beta` dist-tag
- No GitHub Release and no install smoke test (peer ranges do not accept prereleases)
- A batch can iterate `beta.1`, `beta.2`, … until the stable release

### Docs framework and theme packages (ew-solid-press)

`ew-solid-press` and its theme packages also distinguish stable and beta releases, but their
versions are independent of each other and of the root package:

| Package | Stable example | Beta example |
| --- | --- | --- |
| `ew-solid-press` | `0.0.6` | `0.0.6-beta.1` |
| `ew-solid-press-theme-ew-solid-ui` | `0.0.8` | `0.0.8-beta.1` |
| `ew-solid-press-theme-minimal` | `0.0.1` | `0.0.1-beta.1` |
| `ew-solid-press-theme-skins` | `0.0.2` | `0.0.2-beta.1` |

- Unlike the root package, beta numbers for press packages **live in each `package.json`**:
  `release-press.yml` matches the tag exactly against the package version, so the tag must equal
  `prefix + package.json version`
- Once a beta tag is pushed, the workflow sees the `-` in the version and publishes under npm's
  `beta` dist-tag without touching `latest`
- For a stable release, set `package.json` to `x.y.z` and push the matching tag; it goes to `latest`
- Tag prefixes:
  - `ew-solid-press-v*` → `ew-solid-press`
  - `ew-solid-press-theme-ew-solid-ui-v*` (legacy prefix `ew-solid-press-theme-v*` also works) →
    the built-in theme
  - `ew-solid-press-theme-minimal-v*` → the minimal theme
  - `ew-solid-press-theme-skins-v*` → the skins theme
- Press packages are released independently of the root `v*` tag; a root beta never publishes them
- Theme peer ranges are declared against stable versions. Installing framework and theme betas
  together may print a peer mismatch warning, which is expected and does not block installation

### 0.1.x: solid-js 2.x support

`0.1.x` is reserved for `solid-js` 2.x support:

- `solid-js` 2.x and its ecosystem are not stable yet, so this line is not in development
- When it starts, develop on a separate branch (for example `solid-2`) and begin at `0.1.0`
- `main` keeps maintaining `0.0.x`; the two lines never share version numbers

## Compatibility aliases and deprecations

A new callback or prop name never breaks the old one: the previous name stays as a compatibility
alias and both fire together.

- Aliases carry no removal date, and `0.1.0` is never used for cleanup — `0.1.x` is reserved for
  `solid-js` 2.x support
- They converge only in the next breaking window of the `0.0.x` line, and the exact version is
  decided when that window opens; the removal lands in a beta section under `Removed`, with the
  alias dropped from the docs in the same release
- Docs show the primary name in examples and keep the alias in props tables, marked as a
  compatibility alias

## Recording changes

1. Bump the **stable patch version** of every package you touch; while that version is unreleased,
   keep accumulating new changes in the same version section
2. Update both `CHANGELOG.md` and `CHANGELOG.zh-CN.md` with matching version sections and entries:
   - beta changes go under `## [x.y.z-beta.N] - YYYY-MM-DD`
   - stable changes go under `## [x.y.z] - YYYY-MM-DD`
   - never edit a published version section: a factual error may be corrected in place, but entries
     are never added or removed

   `ew-solid-press` and its theme packages keep their release notes in the docs site changelog
   (`packages/ew-solid-press/fixtures/basic/content/{en,zh}/guide/changelog.md`); the root
   `CHANGELOG*.md` files only cover `ew-solid-ui` and its companions.
3. New docs demos add a `since` badge with the first version that shipped the feature (for beta
   features, use the stable version they target)

## Cutting a release

Releases are triggered by pushing a `v*` tag and handled by `.github/workflows/release.yml`:

```bash
# beta: the tag carries the beta suffix, package.json keeps the stable version
git tag v0.0.12-beta.1
git push origin v0.0.12-beta.1

# stable: the tag matches package.json exactly
git tag v0.0.12
git push origin v0.0.12
```

The workflow verifies the tag against `package.json`, then builds, typechecks, runs unit tests and
the SSR smoke test before publishing. For local emergency releases use
`pnpm release:beta --version 0.0.12-beta.1` or `pnpm release:stable`; the root release script also
restores the stable version in `package.json` after a beta publish.

Press packages use their own `ew-solid-press-v*` / `ew-solid-press-theme-*-v*` tags handled by
`.github/workflows/release-press.yml`; see "Docs framework and theme packages" above.