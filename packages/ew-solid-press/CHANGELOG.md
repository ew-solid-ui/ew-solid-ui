# Changelog

All notable changes to `ew-solid-press` are documented in this file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.0.8] - 2026-12-27

### Added

- Component props take part in the local search index: every component page gets an extra entry whose
  path points at `#props` and whose text carries prop names, types and the locale's description, so
  searching `loadingIcon` lands on the component page at the API table.
- Component page titles now use the entry's localized `name` (falling back to the humanized id), which
  also improves the generated sidebar labels.

### Fixed

- Props scanning works on a string-masked copy of the source, so look-alike keys such as `props: [`
  inside a demo's `code` template no longer replace the real prop list. Escaped newlines inside
  strings are preserved, keeping masked line numbers aligned with the original.
- Descriptions containing braces (for example `{ name, src, lrc? }`) are read to their own closing
  brace instead of being cut at the first `}`, so their text reaches the index.
- `#props` entries are skipped when `componentDocs.propsTable` is disabled, since the anchor would
  not exist in that case.
- `installSsrStorage()` no longer throws when the native `localStorage` getter itself throws (Node's
  `--experimental-webstorage` without a backing file), and it keeps an already usable storage as is.

## [0.0.7] - 2026-12-27

### Fixed

- SSG prerender no longer drowns in `[rds error]: (unavailable) ... is not available!` messages:
  `localStorage` / `sessionStorage` now get a memory-backed shim before the server bundle is imported,
  and the storage "unavailable" notice that `ew-responsive-store` reports for SSR (it already falls back
  to memory) is filtered during the build. Components such as `ControlPanel` render as before; the
  client still uses the real storage after hydration.