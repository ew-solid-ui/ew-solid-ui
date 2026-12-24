---
title: Themes
description: Preset themes, runtime switching, design tokens and mounting inside Shadow DOM
---

A theme is just a set of CSS variables. `ThemeProvider` only writes `data-theme` (plus `data-ew-dark`
for dark themes) on `documentElement`; component selectors never change.

## Preset themes

The theme switcher and colour previews are interactive, so they cannot be reproduced in Markdown; try
them on the [live site](https://ew-solid-ui.github.io/ew-solid-ui/#/en/theme).

| Theme id | Name | Type | Notes |
| --- | --- | --- | --- |
| `classic` | Classic | Light (default) | Same values as `:root`, `--ew-paper` `#f6f2ea`, `--ew-accent` `#9a5b33` |
| `ink` | Ink | Dark | Also writes `data-ew-dark`, `--ew-paper` `#18191d`, `--ew-accent` `#6bb9a1` |
| `mint` | Mint | Light | `--ew-paper` `#f2faf5`, `--ew-accent` `#2d8f73` |
| `sakura` | Sakura | Light | `--ew-paper` `#fff5f7`, `--ew-accent` `#c96286` |
| `sky` | Sky | Light | `--ew-paper` `#f5f9fd`, `--ew-accent` `#2e6fb4` |
| `glass` | Glass | Light (translucent) | `--ew-paper` is a four-stop gradient, `--ew-accent` `#2f6fed`; glass variables live in `styles/glass.css` |

Glass is the translucent theme: the page is a soft gradient, while cards, popups, inputs and buttons get
backdrop blur, an inner rim and a specular sheen from `glass.css`. It ships inside the full `styles.css`;
with `core.css` plus per-component files, also import `ew-solid-ui/styles/glass.css`. Browsers without
`backdrop-filter`, and users who enable reduced transparency, fall back to an opaque surface.

## Switching and runtime API

```tsx
import { ThemeProvider, useTheme } from 'ew-solid-ui'

<ThemeProvider defaultTheme="classic" storageKey="my-app-theme">
  <App />
</ThemeProvider>

const { themeId, mode, themes, setTheme, setMode, setCustom, resetTheme, vars, isDark } = useTheme()
setTheme('ink')       // 预设配色 / a preset palette
setMode('system')     // 跟随系统 / follow the system
setCustom({ baseColor: '#2d8f73', background: '#f2faf5' })
document.body.style.background = vars()['--ew-paper'] ?? ''
```

Override a single variable at runtime with `setCssVar`: `setCssVar("--ew-accent", "#2d8f73")`.
Components only reference `var(--ew-*)`, so no style rebuild is needed.

Themes have four modes — `light` / `dark` / `system` / `custom` — driven by `mode` / `setMode` from
`useTheme`; `system` follows `prefers-color-scheme` and persisted values sync across tabs. Custom themes
take semantic input through `setCustom`: `baseColor` (required), `textColor`, `background`, `scheme`,
`gradient` and more; color derivation reuses `deriveTokens` from `@ew-color-picker/theme`, and
`ThemeProvider` maps `--ewcp-*` onto the full `--ew-*` set (`--ew-accent`, `--ew-paper`, `--ew-card`,
`--ew-ink`, `--ew-line`…), while underived `shadow`, `glass` and semantic colors come from the light-dark
baseline preset. Hosts can paint with `vars()["--ew-paper"]` and follow `isDark()`.

## Design tokens and component variables

Besides themes there are three override layers: global tokens (`--ew-accent`, `--ew-font-size`,
`--ew-radius-sm`…), semantic aliases (`--ew-text-color`, `--ew-surface`, `--ew-border-color`…) and
per-component variables declared on each component root (`--ew-card-bg`, `--ew-card-radius`,
`--ew-card-padding-x`…).

```css
/* 1. Global: replace base tokens and every component follows */
:root {
  --ew-accent: #2e6fb4;
  --ew-font-size: 15px;
  --ew-radius-sm: 6px;
}

/* 2. Scoped: only affects one region */
.dark-zone {
  --ew-surface: #212329;
  --ew-text-color: #e8e4dd;
}

/* 3. Component: override the variables declared on the component root */
.my-panel .ew-card {
  --ew-card-bg: transparent;
  --ew-card-border: transparent;
  --ew-card-radius: 0;
}
```

Component variables follow the `--ew-<component>-<property>` naming, and each component stylesheet
lists its customizable entries in a comment block at the root selector, so you can inspect and override
them in DevTools.

See [Design variables](https://ew-solid-ui.github.io/ew-solid-ui/#/en/variables) for the full list of
global tokens and customizable variables across 83 components.

## Mounting inside Shadow DOM

Component CSS does not cross into a shadow root by itself; without injecting it, buttons, inputs and
dropdowns fall back to browser defaults and the `--ew-*` variables and popup styles are lost. Import the
CSS with `?inline`, append it to the shadow root and keep it before your page styles so page rules can
still override the base.

```ts
import baseCss from 'ew-solid-ui/styles.css?inline'
// 只用 core + 按组件样式时逐个引入 / With core plus per-component files, import them one by one
import coreCss from 'ew-solid-ui/styles/core.css?inline'
import buttonCss from 'ew-solid-ui/styles/button.css?inline'

const host = document.createElement('div')
const shadow = host.attachShadow({ mode: 'open' })
const style = document.createElement('style')
style.textContent = baseCss
// 顺序：库样式在前，页面样式在后，后者才能覆盖前者
// Order: library styles first, page styles after, so the page can override the base
shadow.append(style, pageStyle, stage)
```

Overlays (`Popover` / `Tooltip` / `Select` dropdowns and friends) mount on `document.body`, outside the
shadow root: either keep a copy of the library CSS on the document, or bring the overlay container into
the shadow and redefine the `--ew-*` variables on `:root`.

To render forms from a JSON Schema, use `JsonSchemaForm` from ew-solid-pro (it reuses the real library
controls); see [JSON Schema Form](https://ew-solid-ui.github.io/ew-solid-ui/#/en/json-schema-form).