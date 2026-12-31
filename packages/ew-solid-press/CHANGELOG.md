# Changelog

All notable changes to `ew-solid-press` are documented in this file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.0.7-beta.3] - 2026-12-30

### Added

- Component props take part in the local search index: every component page gets an extra entry whose
  path points at `#props` and whose text carries prop names, types and the locale's description, so
  searching `loadingIcon` lands on the component page at the API table.
- Component page titles now use the entry's localized `name` (falling back to the humanized id), which
  also improves the generated sidebar labels.

### Changed

- The `vite` peer range is now `^6.4.6 || ^7.3.8 || ^8.1.7` after the Vite dev-server RCE
  (AVD-2026-1968828): the previous `^6.0.0 || ^7.0.0 || ^8.0.0` still admitted affected builds. The
  workspace packages and CLI templates pin `^6.4.6` for the same reason.

### Fixed

- The virtual theme module now evaluates the theme entry before injecting `theme.css`. The reversed
  order made the library styles land after the theme styles, so same-specificity theme rules lost the
  cascade and text silently fell back to the library's font sizes — visible as a 14px outline title
  instead of the theme's 12px.
- `ew-solid-press init` scaffolds `vite: ^6.4.6`; the generated range used to admit builds affected by
  AVD-2026-1968828 and could even conflict with the narrowed peer range.
- The package `exports` also declare a `default` condition and a legacy `main` entry, so a config file
  that does `import { defineDocsConfig } from 'ew-solid-press'` loads under jiti and older pnpm
  setups; it previously failed with `No "exports" main defined` because only `import` was present.
- `vite.plugins` in the site config finally reaches the Vite pipeline: `devSite` / `buildSite` used to
  hard-code `[createDocsPlugin(config), solid()]`, so a project-side plugin never ran (its
  `configureServer` was not even called). User plugins now sit between the framework plugin and
  `solid()`, which keeps the JSX transform last while letting project code hook the dev server — for
  example to watch the component data directory and restart when an entry is added.
- SSG prerender no longer drowns in `[rds error]: (unavailable) ... is not available!` messages:
  `localStorage` / `sessionStorage` now get a memory-backed shim before the server bundle is imported,
  and the storage "unavailable" notice that `ew-responsive-store` reports for SSR (it already falls back
  to memory) is filtered during the build. Components such as `ControlPanel` render as before; the
  client still uses the real storage after hydration.
- `installSsrStorage()` no longer throws when the native `localStorage` getter itself throws (Node's
  `--experimental-webstorage` without a backing file), and it keeps an already usable storage as is.
- Props scanning works on a string-masked copy of the source, so look-alike keys such as `props: [`
  inside a demo's `code` template no longer replace the real prop list. Escaped newlines inside
  strings are preserved, keeping masked line numbers aligned with the original.
- Descriptions containing braces (for example `{ name, src, lrc? }`) are read to their own closing
  brace instead of being cut at the first `}`, so their text reaches the index.
- `#props` entries are skipped when `componentDocs.propsTable` is disabled, since the anchor would
  not exist in that case.