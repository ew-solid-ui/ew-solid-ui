---
layout: home
title: ew-solid-ui
hero:
  name: ew-solid-ui
  text: Solid.js component library
  tagline: Pilot build of the official docs on ew-solid-press
  actions:
    - text: What this pilot checks
      link: /guide/pilot
      theme: primary
    - text: Button
      link: /components/button
      theme: secondary
features:
  - title: Component data reused as-is
    details: The pilot reads the same DocEntry files as the current docs site, so demos and props come from one source.
  - title: Prerendered routes
    details: Every component page is a real path with its own HTML, so deep links work on a static host.
  - title: Local search
    details: Search runs on a minisearch index built at compile time.
---

## What this is

A pilot site, not the official docs yet. It mounts `basic` and `data` from `docs/data` through
`componentDocs.dataDir` to find out where ew-solid-press still disagrees with the hand-written site.