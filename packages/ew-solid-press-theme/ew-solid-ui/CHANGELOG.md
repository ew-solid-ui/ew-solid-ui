# Changelog

All notable changes to `ew-solid-press-theme-ew-solid-ui` are documented in this file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.0.9-beta.2] - 2026-12-30

### Changed

- The theme now renders on the library's own layout primitives instead of hand-written markup:
  `<footer>` / `<main>` / `<aside>` come from `LayoutFooter` / `LayoutContent` / `LayoutSider` in bare
  mode, rows from `Flex`, semantic blocks from `Container`, and prose from `Text`. Theme CSS keeps
  only sizing, borders and tokens — the `display` / `gap` / `align` rules that the components now own
  were removed, and the flex rows no longer pass a `gap` where a breakpoint changes it.
- The remaining native tags carry a comment explaining why: page headings stay `h1`–`h3` (the theme
  owns their sizes), the three-column frame stays a grid (Flex cannot express `align-items: start` in
  a grid), and blocks hidden by a breakpoint stay native (Flex writes `display` inline).

### Added

- E2E suite for the theme: `theme-layout` (landmarks, shell, footer alignment, outline typography,
  component pages, the 1000px middle breakpoint, horizontal overflow), `theme-mobile-layout` (820px
  hiding, drawer sidebar, wrapped footer) and `theme-visual` (page, footer, outline and home
  baselines). The layout specs run in CI; visual baselines stay local.
