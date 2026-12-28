---
title: What this pilot checks
description: The scope of the ew-solid-press pilot and the questions it has to answer
---

The pilot mounts every component group from `docs/data` (`basic`, `data`, `form`, `layout`, `feedback`,
`ai`, `media`, `charts`, `bits`, `pro` — 110 components in total). If they render here the same way they
render on the hand-written site, the full migration is mostly mechanical.

## Questions in scope

- Does `componentDocs.dataDir` accept the current `DocEntry` files without edits?
- Do inline demos (`demo: () => <Button />`) render, with code blocks and `since` badges?
- Do props tables come out of `props` unchanged, and does the version badge show?
- Does local search find a component by name, and are Chinese and English indexed separately?
- Does searching a prop name (say `loadingIcon`) land on the component page at the API anchor?
- Does the theme switcher offer all six presets, the brand-colour panel and light/dark, with the
  choice surviving a reload?
- Do deep links such as `/components/button` resolve when opened directly on a static host?

## Known gaps

- No bulk "expand all code" control; each demo toggles on its own.