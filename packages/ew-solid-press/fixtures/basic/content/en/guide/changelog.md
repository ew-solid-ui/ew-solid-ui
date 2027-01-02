---
title: Changelog
description: Release notes and versioning for ew-solid-press.
---

## Versioning

`ew-solid-press` follows semantic versioning while the API settles on `0.0.x`: a patch release can
still contain breaking changes, and the theme package is versioned separately from the framework.
Pre-releases go to the `beta` dist-tag, so `latest` always points at the newest stable build.

```bash
pnpm add -D ew-solid-press            # latest stable
pnpm add -D ew-solid-press@beta       # newest pre-release
pnpm add -D ew-solid-press@0.0.4 ew-solid-press-theme-ew-solid-ui@0.0.6  # pin both
```

## Following releases

- Every release is a git tag: `ew-solid-press-vX.Y.Z` for the framework,
  `ew-solid-press-theme-vX.Y.Z` for the ew-solid-ui theme
- This page is the source of truth for the framework and its themes, updated in the same commit as
  the change; the repository `CHANGELOG.md` only covers `ew-solid-ui` itself
- `npm view ew-solid-press versions --json` lists every published build
- Breaking changes are called out under "Changed" in the changelog, so read that section before
  upgrading across a minor `0.0.x` bump

## 0.0.7-beta.5 — 2027-01-02

Shipped together: `ew-solid-press@0.0.7-beta.5` and `ew-solid-press-theme-ew-solid-ui@0.0.9-beta.4`.

### Fixed

- The pager is no longer rendered when the sidebar scope holds only the current page: `.ew-doc-prevnext`
  carries its own `margin-top` and top border, which used to sit at the bottom of the prose as a stray
  separator with no links around it

## 0.0.7-beta.4 — 2027-01-02

Shipped together: `ew-solid-press@0.0.7-beta.4`, `ew-solid-press-theme-ew-solid-ui@0.0.9-beta.3`
and `ew-solid-press-theme-minimal@0.0.2-beta.1`.

### Added

- The docs header now hosts a theme switcher: six preset dots plus a brand-colour panel with
  light, dark and system modes; the choice is written to `localStorage` and survives a reload.
  Below 820px it collapses into a single light-dark button so the dots never squeeze the title

- Component props take part in the local search index: each component page gains an extra entry whose
  path points at `#props` and whose text carries prop names, types and the locale's description, so
  searching `loadingIcon` lands on the API table
- Component page titles use the entry's localized `name`, which also fixes generated sidebar labels
- The API section renders with `id="props"` in both themes, giving search results a stable anchor
- Component pages gain the right-hand outline markdown pages already had: the entries are derived from
  the component's demos and API table, and the outline is computed before render, so prerendered pages
  keep three columns instead of shifting their width after hydration
- Component pages render the previous/next pager in the `ew-solid-ui` and built-in default themes, in
  the same order as the generated sidebar (declared group order, then entry id); the minimal theme
  does not ship the pager yet
- Demo sections expose stable `demo-<n>` anchors through the new `demoAnchor` helper, shared by the
  outline and the themes

### Changed

- `resolvePrevNext` now pages through `layout: 'component'` routes as well and accepts an optional
  `{ groups, lang }`: an `'auto'` or missing sidebar follows the order the sidebar generates, keeping
  paging aligned with the sidebar
- The `ew-solid-ui` theme renders the API table through the library's `DataTable`: horizontal
  scrolling and row hover stay with `.ew-table`, while the theme matches the previous table's font
  size and padding through tokens and restores the border on all four cell sides; prose links
  ("more" and "edit this page") go through `Typography.Link`, page, section and demo headings
  through `Typography.Title`, and the pager landmark through `Container as="nav"` (sizes and
  breakpoints stay with the theme stylesheet); sidebar and top-nav links use Button's plain
  variant, keeping the `a` semantics and theme styles while gaining the shared focus ring; footer
  links go through `Typography.Link` and the top logo through `EWImage` in plain form (a raw `img`)

### Fixed

- SSG prerender installs a memory backed `localStorage` / `sessionStorage` before the server bundle is
  imported, and filters the storage-unavailable notice that `ew-responsive-store` emits for SSR, so a
  build no longer prints one error per component demo
- Props scanning works on a string-masked copy of the source: look-alike `props: [` inside demo code no
  longer replaces the real list, descriptions containing braces such as `{ name, src, lrc? }` are read
  in full, escaped newlines keep line numbers aligned, and `#props` entries are skipped when
  `componentDocs.propsTable` is disabled

## 0.0.7-beta.3 — 2026-12-30

Moves the `ew-solid-ui` theme onto the library's own layout primitives and pins `vite` outside the
range affected by AVD-2026-1968828.

### Changed

- `vite` is pinned to `^6.4.6` in every workspace package and CLI template, and the `ew-solid-press`
  peer range is now `^6.4.6 || ^7.3.8 || ^8.1.7`; the previous `^6.0.0 || ^7.0.0 || ^8.0.0` still
  admitted builds affected by the Vite dev-server RCE (AVD-2026-1968828), so neither a fresh install
  nor a scaffolded project can resolve one now

### Fixed

- The virtual theme module evaluates the theme entry before injecting `theme.css`: the reversed order
  made library styles land after the theme styles, so same-specificity theme rules lost the cascade
  and text fell back to the library's font sizes
- `ew-solid-press init` scaffolds `vite: ^6.4.6`; the generated range used to admit builds affected by
  the Vite dev-server RCE and could conflict with the narrowed peer range
- The fixture config no longer passes `theme.css` next to `theme.entry`: press injects the stylesheet
  before the entry, which reversed the cascade and let library rules win over same-specificity theme
  rules, so theme typography was silently replaced by the library defaults

Shipped with `ew-solid-press-theme-ew-solid-ui@0.0.9-beta.2`, which rebuilds the theme on the library's
layout components (`LayoutFooter` / `LayoutContent` / `LayoutSider` / `Flex` / `Container` / `Text`)
and adds an E2E suite for the shell, footer, outline, component pages and both breakpoints.
`create-ew-solid-ui@0.0.8-beta.2` carries the `^6.4.6` templates and ships with the next main release.

## 0.0.7-beta.2 — 2026-12-30

Fixes the config-loading regression seen after upgrading, and ships the sidebar grouping in the
`ew-solid-ui` theme so `sidebar: 'auto'` can replace a hand-written sidebar.

### Changed

- `@ew-color-picker/utils` moved to `^2.0.31` in both `ew-solid-press` and the `ew-solid-ui` theme,
  matching what `ew-solid-ui` itself resolves

### Fixed

- The package `exports` also declare a `default` condition and a legacy `main` entry, so a
  `ew-solid-press.config.ts` that does `import { defineDocsConfig } from 'ew-solid-press'` resolves
  under jiti / older pnpm setups too; it previously failed with `No "exports" main defined` because
  only the `import` condition was present

Shipped with `ew-solid-press-theme-ew-solid-ui@0.0.9-beta.1`: its sidebar folds `'auto'` entries into
sub-categories by `route.group`, taking labels and order from `componentDocs.groups` (the built-in
default theme already worked that way).

## 0.0.7-beta.1 — 2026-12-30

First pre-release of the `0.0.7` line, collecting everything that sat under "Unreleased": user
`vite.plugins` now reach the Vite pipeline, component page titles and sidebar groups come from the
scanned entry, component props join the local search index, and SSG installs a memory backed storage
shim before the server bundle runs.

### Fixed

- `vite.plugins` in the site config finally run: `devSite` / `buildSite` used to hard-code
  `[createDocsPlugin(config), solid()]`, so a project-side plugin never ran and its `configureServer`
  was not even called. User plugins now sit between the framework plugin and `solid()`, which keeps
  the JSX transform last while letting project code hook the dev server — for example to watch the
  component data directory and restart when an entry is added

## 0.0.6 — 2026-12-10

First stable release of the `0.0.6` line, collecting the beta work above: code blocks render as cards
with a copy button and build-time highlighting, `themeConfig.codeBlock` and
`themeConfig.imagePreview`, the mobile navigation drawer, KaTeX math, container titles /
`::: details` as real DOM, in-site link rewriting, h2–h4 section search with CJK tokenization, and an
explicit Node.js range (20.10+ for Vite 6, 20.19+ / 22.12+ for Vite 7/8).

Shipped with this release: `ew-solid-press-theme-ew-solid-ui@0.0.8`,
`ew-solid-press-theme-minimal@0.0.1` and `ew-solid-press-theme-skins@0.0.2`; all three themes now
require `ew-solid-press >=0.0.6 <0.1.0`.

## 0.0.6-beta.8 — 2026-12-09

- Realign the `@ew-color-picker/utils` peer to `^2.0.30`, matching the helpers ew-solid-ui uses
- Shipped together with `ew-solid-press-theme-ew-solid-ui@0.0.8-beta.7`,
  `ew-solid-press-theme-minimal@0.0.1-beta.2` and `ew-solid-press-theme-skins@0.0.2-beta.2`

## 0.0.6-beta.7 — 2026-12-09

- Align `@ew-color-picker/utils` to `^2.0.29` so the docs build resolves the same helpers as
  `ew-viewer` instead of a stale nested copy
- `ew-solid-press-theme-ew-solid-ui@0.0.8-beta.7` also fixes the theme typecheck error about the
  unused `classifyCss` parameter; the `0.0.8-beta.6` build stopped at typecheck and never reached npm

## 0.0.6-beta.6 — 2026-12-08

- Code blocks render as cards with a copy button; demo source is highlighted at build time while
  component page source stays plain text by default and opts into a site-registered highlighter
- Adds `themeConfig.codeBlock` (`true | false | options`) for the toggle, labels, reset delay and
  container class, plus `CodeCopyButton`, `CodeSource` / `HighlightedCode` and
  `resolveCodeBlockOptions` exported from the runtime, so no highlighter dependency is bundled
- `ew-solid-press-theme-ew-solid-ui@0.0.8-beta.4` and `ew-solid-press-theme-minimal@0.0.1-beta.2`
  add the card and copy button styles

## 0.0.6-beta.5 — 2026-12-06

- The ew-solid-ui theme adds `themeConfig.imagePreview`: content images open in `ew-viewer` by
  default, configurable with `true | false | options` (gallery, toolbar, wheel zoom, mask close,
  `zIndex` and zoom range)
- Markdown blocks now carry `ew-doc-block--html` / `ew-doc-block--demo` classes so themes can tell
  prose apart from demos
- `ThemeConfig` exports `ImagePreviewOptions` / `ImagePreviewConfig` for reuse in custom themes

## 0.0.6-beta.4 — 2026-12-06

- Container titles render as real DOM (`.custom-block-title`), and `::: details` outputs native
  `<details>/<summary>`
- `markdown.math` enables `$...$` / `$$...$$`; katex is an optional peer and only imported when the
  switch is on
- ew-solid-ui theme `0.0.8-beta.2` styles container titles and details

## 0.0.6-beta.3 — 2026-12-06

- Minimum Node.js drops to `20.0`; Vite 7/8 still requires `20.19+` and checks it itself

## 0.0.6-beta.2 — 2026-12-06

- Minimum Node.js drops from `20.19` to `20.10` to fit more CI images

## 0.0.6-beta.1 — 2026-12-06

- The default theme gains a mobile drawer: Esc closes it, route changes collapse it and page
  scrolling locks while it is open
- `themeConfig.nav` accepts grouped items (`items`) rendered as expandable dropdowns
- Adds Playwright E2E and visual regression, running default / skins / ew-solid-ui themes in order
- ew-solid-ui theme `0.0.8-beta.1` mirrors the mobile drawer, navigation and scroll lock

## 0.0.5 — 2026-12-05

- Adds the `ew-solid-press-theme-skins` package, with every theme moved under
  `packages/ew-solid-press-theme`
- Canonical and sitemap generation is skipped when `siteUrl` is not absolute
- Static directory links navigate fully, the 404 page is centered and language switching falls back
  when the target locale lacks the page
- Fixes preview-site button and code-block styles, and the demo site gains a changelog page

## 0.0.4 — 2026-12-04

- Search indexes `h2`–`h4` sections: results show a "page > section" breadcrumb, carry an `#anchor`
  and scroll to the matching heading
- Search matches body text and shows a hit snippet; tokenization uses `Intl.Segmenter`, so CJK
  queries match by word instead of titles only
- Repeated headings get unique anchors (`fixes` / `fixes-1`) and search entries dedupe ids, so
  MiniSearch no longer fails to initialize
- `createContentPlugin` rewrites in-site links in Markdown and HTML to base-prefixed absolute paths,
  strips `.md` and normalizes `/index`
- `ew-solid-press preview` serves deep links from their `path/index.html` instead of falling back to
  the home page
- `ew-solid-press dev` serves a generated HTML shell and pre-bundles theme dependencies, fixing the
  blank page and 404s when the theme is installed from source
- The CLI and the scaffolded project declare Node.js `^20.19.0 || >=22.12.0`, and declaration files
  ship behind `types` export conditions

## 0.0.3 — 2026-12-03

- `socialLinks` render in the top nav actions instead of the footer, clear of the back-to-top button
- Projects scaffolded with `init --theme ew-solid-ui` install the theme package directly
- The standalone release pipeline accepts theme tags, so `ew-solid-press` and its theme can ship
  independently of the component library

## 0.0.2 — 2026-12-03

- The framework can be released on its own, without bumping the component library
- Node.js `^20.19.0 || >=22.12.0` is declared and checked by the CLI before Vite loads

## 0.0.1 — 2026-12-03

- First release: Markdown content, per-route prerendering, i18n locales, component-docs pages, local
  search and two themes (`default` and `ew-solid-ui`)