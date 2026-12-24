---
title: What this pilot checks
description: The scope of the ew-solid-press pilot and the questions it has to answer
---

The pilot mounts two component groups (`basic`, `data`) from the existing `docs/data` files. If those
render here the same way they render on the hand-written site, the full migration is mostly mechanical.

## Questions in scope

- Does `componentDocs.dataDir` accept the current `DocEntry` files without edits?
- Do inline demos (`demo: () => <Button />`) render, with code blocks and `since` badges?
- Do props tables come out of `props` unchanged, and does the version badge show?
- Does local search find a component by name, and are Chinese and English indexed separately?
- Do deep links such as `/components/button` resolve when opened directly on a static host?

## Known gaps

- No theme switcher yet: the current site ships five themes plus a brand colour picker.
- No bulk "expand all code" control; each demo toggles on its own.
- Search indexes page text and headings; component props are not indexed.