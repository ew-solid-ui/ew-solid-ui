# ew-solid-ui

![npm version](https://img.shields.io/npm/v/ew-solid-ui)
![npm downloads](https://img.shields.io/npm/dm/ew-solid-ui)
![license](https://img.shields.io/npm/l/ew-solid-ui)
![typescript](https://img.shields.io/badge/TypeScript-5-3178C6)
![solid](https://img.shields.io/badge/Solid.js-1.9-446b9e)

**English | [中文](./README.zh-CN.md)**

**A styled Solid.js + TypeScript component library — 91 ready-to-use components, ProTable / ProForm, ECharts charts, built-in themes and a full admin scaffold. CSS design tokens, no CSS-in-JS runtime.**

91 core components, ProComponents (`ProTable` / `ProForm` / `ProLayout` / `JsonSchemaForm`), bits micro-interactions, ECharts charts, 6 themes (including the translucent Glass layer), built-in zh/en copy, a headless hook layer and 142 bundled icons. No CSS-in-JS runtime, no business dependencies.

```bash
pnpm add ew-solid-ui solid-js
```

**[Documentation](https://ew-solid-ui.github.io/ew-solid-ui/)** · **[Domestic mirror](https://ew-solid-ui.eveningwater.com/#/)** · **[Playground](https://ew-solid-ui.github.io/ew-solid-ui/#/en/playground)** · **[Examples](https://ew-solid-ui.github.io/ew-solid-ui/examples/)** · **[Full admin demo](https://ew-solid-ui.github.io/ew-solid-ui/full/)** · **[Website](https://www.eveningwater.com)**

![ew-solid-ui in action: switching themes and scrolling through the component showcase](https://raw.githubusercontent.com/ew-solid-ui/ew-solid-ui/main/docs/public/demo.gif)

- Repository: https://github.com/ew-solid-ui/ew-solid-ui
- Documentation: `docs/` — `pnpm docs:dev` → http://localhost:5181
- Domestic mirror: https://ew-solid-ui.eveningwater.com/#/
- Playground (interactive samples + embedded online editor): https://ew-solid-ui.github.io/ew-solid-ui/#/en/playground
- Examples page: https://ew-solid-ui.github.io/ew-solid-ui/examples/ (local: `pnpm dev` → http://localhost:5180)
- Full admin demo: https://ew-solid-ui.github.io/ew-solid-ui/full/ (accounts: `admin / admin123`, `viewer / viewer123`)
- My website: https://www.eveningwater.com

## Table of contents

- [Features](#features)
- [How it compares](#how-it-compares)
- [Packages](#packages)
- [Requirements](#requirements)
- [Install](#install)
- [Quick start](#quick-start)
- [Server-side rendering (SSR)](#server-side-rendering-ssr)
- [Solid 2.x roadmap](#solid-2x-roadmap)
- [Themes](#themes)
- [Internationalization](#internationalization)
- [Components](#components)
- [Icons](#icons)
- [Code block](#code-block)
- [AutoImage](#autoimage)
- [Headless](#headless)
- [ProComponents (optional package)](#procomponents-optional-package)
- [Charts (optional package)](#charts-optional-package)
- [Bits (optional package)](#bits-optional-package)
- [Admin solution (optional package)](#admin-solution-optional-package)
- [Utilities](#utilities)
- [ew-color-picker based components](#ew-color-picker-based-components)
- [Per-component imports](#per-component-imports)
- [Documentation & Playground](#documentation--playground)
- [Development](#development)
- [Changelog](#changelog)
- [Release](#release)
- [Contributing](#contributing)
- [License](#license)

## Features

- **Token-driven theming** — every component CSS rule references `var(--ew-*)`; a theme is just a set of variable values
- **Complete component set** — 91 core components, plus companion packages: `ew-solid-pro` (ProCard / ProDescriptions / ProTable / ProForm / ProList / ProLayout / JsonSchemaForm), `ew-solid-bits` (effects and animated backgrounds), `ew-solid-charts` (ECharts wrappers) and `ew-solid-ui-admin` (one-stop admin solution)
- **6 themes** — Classic / Ink (dark) / Mint / Sakura / Sky plus the Glass layer (backdrop blur, inner rim and specular sheen), switched by a single `data-theme` attribute
- **Built-in i18n** — `zh-CN` and `en-US` dictionaries for tables, pagination, dialogs, date panels, color picker buttons and more
- **142 bundled icons** — 139 dependency-free line icons plus GitHub / Gitee / GitCode brand marks, with `size` / `color` / `spin` / `ariaLabel`
- **Three layers** — pure utilities → headless hooks (`useSelect`, `useModal`, `useDatePicker`, `useStorage`, `createChat`) → styled components
- **No runtime styling** — plain CSS; import everything or only the components you use
- **Fully typed** — TypeScript everywhere with shipped declarations
- **Tree-shakeable** — per-component entry points such as `ew-solid-ui/components/button`
- **Accessible by default** — keyboard navigation, focus restore, Esc / outside-click dismissal, ARIA wiring
- **Composable by design** — higher-level components reuse the base ones (`Button`, `InputField`, `Checkbox`, `Icon`, `Modal`…) instead of re-implementing them

## How it compares

ew-solid-ui is deliberately opinionated: it ships **styled, token-driven components** rather than
unstyled primitives, so a table, a form and a theme work on day one. That is the main difference from
the rest of the Solid ecosystem.

| | ew-solid-ui | Kobalte / Ark UI | Suid | Tailwind-based kits (Solid Bootstrap, Flowbite SolidJS, Mystic UI) |
| --- | --- | --- | --- | --- |
| Model | 91 styled components plus ProComponents, charts, bits and an admin shell | Unstyled, accessible primitives | Port of Material-UI (MUI) | Components styled with Tailwind / Bootstrap classes |
| Styling | CSS variables as design tokens; 6 themes and light / dark / system / custom modes | Bring your own, usually Tailwind | MUI theme system | Tailwind or Bootstrap tokens |
| Distribution | Main package + `ew-solid-pro` / `ew-solid-charts` / `ew-solid-bits` / `ew-solid-ui-admin` | Single package | Single package | Single package |
| Starting a project | `pnpm create ew-solid-ui my-app --template full` | Assemble the stack yourself | Assemble the stack yourself | Assemble the stack yourself |
| Copy | zh-CN / en-US built in through `LocaleProvider` | App-side | App-side | App-side |

### When not to pick ew-solid-ui

- You want fully headless primitives and your own design system on top — use Kobalte or Ark UI;
- Your app has to share one Tailwind token pipeline across everything — a Tailwind-based kit fits better;
- You only need one or two components and would rather not adopt a design system at all.

> The table reflects the positioning each project states in its own documentation
> ([Kobalte](https://kobalte.dev/), [Ark UI](https://ark-ui.com/), [Suid](https://github.com/swordev/suid),
> [Solid Bootstrap](https://solid-libs.github.io/solid-bootstrap/),
> [Flowbite SolidJS](https://flowbite.com/docs/getting-started/solid-js/),
> [Mystic UI](https://mystic-ui.vercel.app/)) as of December 2026. It is not a performance benchmark, and
> these projects keep evolving — check their docs for the current capabilities.

## Packages

| Package | What you get | Peer dependencies |
| --- | --- | --- |
| `ew-solid-ui` | 91 styled components, 6 themes, zh/en copy, headless hooks, pure utils, icon set | `solid-js` ^1.9 |
| `ew-solid-pro` | `ProCard` / `ProDescriptions` / `ProTable` / `ProForm` / `ProList` / `ProLayout` / `JsonSchemaForm` | `ew-solid-ui`, `solid-js` |
| `ew-solid-bits` | Text effects, Lottie playback, border beam and four animated backgrounds | `solid-js` (`lottie-web` optional) |
| `ew-solid-charts` | ECharts wrappers: line / area / bar / pie / donut / scatter | `solid-js` (`echarts` optional) |
| `ew-solid-ui-admin` | Admin layout, auth helpers, CRUD pages and router adapter | `ew-solid-ui`, `ew-solid-pro`, `ew-solid-bits`, `ew-solid-charts`, `solid-js` (`@solidjs/router` optional) |
| `create-ew-solid-ui` | One-command scaffold: `pnpm create ew-solid-ui` for the admin template, `--template full` for a complete RBAC console, `--template chat` for the AI chat template, `--template mini` for a Hello World starter | — |

`echarts`, `lottie-web` and `@solidjs/router` are optional peers: without them the rest of the library still works, and only the corresponding feature is unavailable.

## Requirements

- **Solid.js** `^1.9` — a peer dependency provided by the host app
- **Modern browsers** — ES2020, CSS custom properties, `:focus-visible`; no IE support
- **Node.js 18+** for local development, docs and builds

## Install

```bash
pnpm add ew-solid-ui
# beta channel
pnpm add ew-solid-ui@beta
```

`solid-js` is a peer dependency (`^1.9`) provided by the host application.

## Quick start

**1. Install** — the library plus its `solid-js` peer:

```bash
pnpm add ew-solid-ui solid-js
```

**2. Import the stylesheet once** — the full bundle, or only the parts you use:

```ts
import 'ew-solid-ui/styles.css'            // tokens + themes + every component
import 'ew-solid-ui/styles/core.css'       // tokens + themes only (on-demand setups)
import 'ew-solid-ui/components/button.css' // one component; its dependencies come along
```

**3. Mount the providers** — theme, locale, toasts and confirm dialogs live at the app root:

```tsx
import { render } from 'solid-js/web'
import {
  Button,
  ConfirmHost,
  LocaleProvider,
  ThemeProvider,
  Toasts,
  enUS,
} from 'ew-solid-ui'
import 'ew-solid-ui/styles.css'

render(
  () => (
    <ThemeProvider defaultTheme="classic">
      <LocaleProvider locale={enUS}>
        <Button variant="primary">Get started</Button>
        <Toasts />
        <ConfirmHost />
      </LocaleProvider>
    </ThemeProvider>
  ),
  document.getElementById('root')!,
)
```

**4. Use the components** — everything is typed and controlled through plain props:

```tsx
import { createSignal } from 'solid-js'
import { Button, InputField, Modal } from 'ew-solid-ui'

const [open, setOpen] = createSignal(false)

<InputField label="Name" placeholder="Type a name" />
<Button variant="primary" onClick={() => setOpen(true)}>
  Save
</Button>
<Modal open={open()} title="Saved" onClose={() => setOpen(false)}>
  Everything is stored locally.
</Modal>
```

**5. Need more?** ProComponents, charts, bits and the admin shell install separately — see
[Packages](#packages) — and `pnpm create ew-solid-ui my-app --template full` scaffolds a complete
admin console with routes, auth and CRUD pages.

## Server-side rendering (SSR)

The library is CSR-first, but components never touch `window` / `document` while rendering on the
server, so `renderToString` does not throw; `pnpm test:ssr` keeps that baseline green
(`src/ssr/smoke.spec.tsx`):

- **Fully rendered**: presentational components such as `Icon`, `Avatar`, `Tag`, `Card`, `Table`, `DataTable`, `List`, `Descriptions`, `Timeline`, `Tabs`, `Progress`, `Bubble`, `BubbleList` and `Welcome`.
- **Static markup, then hydration**: controls built on `@ew-color-picker/*`, such as `Button`, `Checkbox`, `Switch`, `Select`, `InputField`, `NumberInput`, `Dropdown`, `DatePicker`, `ColorPicker`, `Conversations` items and `Sender` buttons. The server emits the vendor static markup — real `ewcp-*` classes, the button text and the initial input values — inside the host span, and the imperative instance takes over on mount, so interactions (opening, typing, selecting) only start after hydration.

The first HTML response therefore already carries the copy and the input values, which covers SEO and
no-JS reading; what waits for the client is interactivity. In SolidStart, hydrate as usual and keep
browser-derived state inside `onMount` / `createEffect`.

## Solid 2.x roadmap

ew-solid-ui targets Solid 1.x today. Support for Solid 2.x is planned for **0.1.x**, and a dedicated
`solid-2` branch is reserved for it — but development has **not started**: Solid 2.x itself and the
tooling around it (`vite-plugin-solid`, SolidStart and the ecosystem packages this library builds on)
are still moving, so porting now would mean chasing a moving target.

- The `0.0.x` line keeps receiving features and fixes for Solid 1.x;
- once the upstream toolchain settles, the port lands on the `solid-2` branch and ships as `0.1.x`;
- follow the [Solid repository](https://github.com/solidjs/solid) for the 2.0 status.

## Themes

Components never hard-code colors; a theme only overrides CSS variables, so switching themes touches no selector.

```tsx
import { ThemeSwitcher } from 'ew-solid-ui'

<ThemeSwitcher variant="dots" />
<ThemeSwitcher variant="tabs" />
```

| Theme id | Name | Type |
| --- | --- | --- |
| `classic` | Classic | Light (default) |
| `ink` | Ink | Dark |
| `mint` | Mint | Light |
| `sakura` | Sakura | Light |
| `sky` | Sky | Light |
| `glass` | Glass | Light (translucent, `styles/glass.css`) |

- Persistence key defaults to `ew-ui-theme`; isolate multiple apps with `<ThemeProvider storageKey="xxx">`
- Dark themes also set `data-ew-dark`, so host styles can target `[data-ew-dark] .my-xxx`
- Override a single token at runtime:

```ts
import { setCssVar, removeCssVar } from 'ew-solid-ui'

setCssVar('--ew-accent', '#7c5cff') // applies immediately
removeCssVar('--ew-accent')         // fall back to the theme value
```

**Avoid the flash of default theme** by applying the attribute synchronously in `<head>`:

```html
<script>
  try {
    document.documentElement.setAttribute(
      'data-theme',
      localStorage.getItem('ew-ui-theme') || 'classic',
    )
  } catch (e) {}
</script>
```

## Internationalization

Components ship with Chinese and English copy (table empty/loading states, pagination, date panels, confirm dialogs, color picker buttons, password strength…). Chinese is the default; wrap the app in `LocaleProvider` to switch. Explicit props always win over the dictionary.

```tsx
import { LocaleProvider, enUS, zhCN, type LocaleMessages } from 'ew-solid-ui'

<LocaleProvider locale={enUS}>
  <App />
</LocaleProvider>

// Custom dictionary: start from zhCN and override what you need
const ja: LocaleMessages = {
  ...zhCN,
  pagination: { ...zhCN.pagination, prev: '前へ', next: '次へ' },
}
```

You can also import from `ew-solid-ui/locale` directly: `LocaleProvider`, `useLocale`, `zhCN`, `enUS`, `LocaleMessages`.

## Components

| Component | Description |
| --- | --- |
| `Button` | Wraps `@ew-color-picker/button`: variants, sizes, block, renders `<a>` when `href` is provided |
| `Typography` | `Text` / `Title` / `Paragraph` / `Link` atoms: semantic colors, emphasis, inline code, ellipsis, copy |
| `IconText` | Icon + text alignment atom: one line, centred, fixed gap, icon hidden from screen readers |
| `Space` | Flex + gap spacing with direction, wrap, alignment and `split` |
| `Divider` | Horizontal / vertical divider with dashed and labeled variants |
| `Flex` | Thin `display: flex` wrapper: direction, wrap, gap, align, justify |
| `Grid` | `Row` / `Col` 12-column grid with gutter and xs–xl breakpoints |
| `Layout` | `Layout` / `Header` / `Sider` / `Content` / `Footer` shell, collapsible sider |
| `Alert` | Info / success / warning / error banner with description, close and action |
| `Tag` | Semantic tones, closable and checkable tags |
| `Avatar` | Image avatar with text / icon fallback, circle or square |
| `Empty` | Empty state with built-in line illustration and actions |
| `Spin` | Standalone spinner or overlay mask when wrapping content |
| `Skeleton` | Title / avatar / paragraph placeholders with shimmer |
| `Form` | `createForm` + `Form` / `FormItem`: values, rules, validation, layouts |
| `Radio` | `Radio` / `RadioGroup` with options or children, horizontal / vertical |
| `Switch` | `role=switch` toggle with sizes, loading and labels |
| `ThemeSwitcher` | Theme picker with dots / tabs / select variants, reading `ThemeProvider` |
| `Slider` | Native range slider with gradient track and step |
| `SliderPro` | antd-style custom slider: range, marks, tooltip, vertical and keyboard |
| `Rate` | Star rating with half stars, clear-on-click and keyboard |
| `Tabs` | Line / card tabs with four positions and arrow-key navigation |
| `Menu` | vertical / inline / horizontal menu with submenus |
| `Dropdown` | Tooltip-positioned menu with click / hover trigger and danger items |
| `Drawer` | Four-direction sliding panel with Esc / mask close |
| `Popover` | Tooltip-based card overlay with title and enterable content |
| `Descriptions` | Grid description list with span and bordered mode |
| `List` | antd-style list: `dataSource` / `renderItem`, `List.Item` + `List.Item.Meta`, header/footer, grid, pagination, loading and empty |
| `ListItem` | Item container with `actions` and `extra`; `ListItem.Meta` for avatar/title/description |
| `Statistic` | Number statistic with precision, separators and prefix/suffix |
| `Progress` | Line / circle progress with status and sizes |
| `Timeline` | Timeline with colors, icons and alternate layout |
| `Collapse` | Collapse panels with accordion mode and disabled items |
| `Upload` | Click / drag upload with custom request, limits and progress |
| `Tree` | Expandable tree with selection, checkable cascade and indeterminate |
| `Cascader` | Multi-column cascading select with clear and disabled options |
| `TreeSelect` | Trigger + dropdown tree; single or checkable multi-select |
| `Transfer` | Two-panel moving list with search and select-all |
| `AutoComplete` | Input with filtered suggestions and keyboard navigation |
| `Bubble` / `BubbleList` | Chat bubbles and list: role alignment, four variants, typing, loading dots, auto scroll |
| `Sender` | Message input: auto-grow, Enter to send, IME safe, loading switches to stop, optional speech |
| `Conversations` | Conversation list with grouping, active state and Dropdown actions |
| `Welcome` / `Prompts` | Chat home welcome block and prompt cards |
| `Suggestion` | Quick-reply pills with an overflow Popover |
| `VideoPlayer` | Wraps `ew-video-player-pro`: progress, volume, speed, qualities, fullscreen, custom controls; lazy HLS |
| `AudioPlayer` | Wraps `ew-audio-player`: playlist, lyrics, cycle / once / random modes |
| `Segmented` | Radio-group segmented control with an equal-width sliding thumb |
| `Carousel` | Slide / fade / blinds / 3D transitions with seamless `loop`, autoplay, dragging and four dot positions |
| `Result` | Result page with semantic status or HTTP code, title, description and actions |
| `FloatButton` | Fixed viewport action button with optional Tooltip, built on Button |
| `BackTop` | Back-to-top button appearing past a scroll threshold, built on FloatButton |
| `Notification` | Top-right notification card stack: types, actions, key dedupe, hover pause |
| `Splitter` | Two-pane draggable splitter with keyboard-adjustable separator |
| `Scrollbar` | Custom scrollbar: hides the native bars, derives the thumb from the content ratio and supports dragging, track clicks, always-on and native modes |
| `Affix` | Pins content past offsetTop while keeping placeholder height |
| `Calendar` | Month grid with a switchable month view, fullscreen layout and custom cells |
| `InputOTP` | Segmented code input: auto advance, backspace, paste distribution, mask |
| `Mentions` | Textarea @-mentions with trigger filtering, keyboard pick and Shift+Enter newline |
| `Anchor` | Anchor nav: scroll spy, nested items, custom scroll container |
| `Breadcrumb` | Hierarchy trail with links, click handlers and a custom separator |
| `Watermark` | Canvas tiled watermark: multi-line text / image, rotation, gap, fullscreen |
| `Masonry` | Measured masonry: shortest-column placement, fixed column / height, responsive columns & gutter, itemRender and onLayoutChange |
| `Canvas` | WebGL / 2D container with a DPR cap, responsive sizing, background pause, context-loss recovery, SSR placeholder and loading slot |
| `QRCode` | QR codes via lazily loaded qrcode: levels, colors, margin, fallback |
| `Tour` | Step-by-step tour with spotlight, placement-aware panel and controlled step |
| `LoadingOverlay` | Absolute loading mask with determinate / indeterminate progress, percentage and fade-out |
| `ControlPanel` | Schema-driven control panel with heading / toggle / range / select / action rows, kbd badges, reset and persistence |
| `InputField` / `PasswordField` / `TextareaField` | Single-line inputs wrap `@ew-color-picker/input`; textarea stays native for auto-resize; shared shell with prefix/suffix, error and hint |
| `Checkbox` | Wraps `@ew-color-picker/checkbox`: tri-state (`indeterminate`), JSX label, form attributes |
| `ChipGroup` | Controlled chip / tab group with counts and `allowEmpty` |
| `StatusBadge` | Semantic badge (`default` / `muted` / `primary` / `success` / `warning` / `danger`) |
| `Icon` | 130 bundled 24×24 line icons plus 3 brand marks and 1 multi-color picture, `currentColor`, zero dependencies |
| `CodeBlock` | built-in lightweight code block (tsx/css/html/json/bash/md) with optional highlight.js entry, copy button, token-themed |
| `RichTextEditor` | Adapter-based rich text container: contenteditable fallback, wangEditor adapter factory, controlled value, readOnly / disabled, loading and error slots |
| `CodeEditor` | Adapter-based code editor: embeds ew-code-editor by default with two-way postMessage, Monaco adapter factory, language / theme switching, auto layout and controlled value |
| `Markdown` | marked-based renderer where every node renderer can be replaced (images → `EWImage` preview, code → `CodeBlock` highlighting) |
| `Select` | Wraps `@ew-color-picker/select`: ARIA listbox, keyboard navigation, teleported dropdown |
| `Tooltip` | Tooltip built on `@ew-color-picker/tooltip`: auto placement, four triggers, themed popper |
| `Modal` | Portaled dialog with scroll lock, focus restore, Esc / mask closing |
| `ConfirmHost` + `confirmDialog` | Imperative confirm dialog returning `Promise<boolean>` |
| `Toasts` + `toast` | Imperative toasts powered by `ew-message`: `success / error / info / warning`, click-to-close, auto dismiss |
| `Card` | Container with header / cover / body / actions; used by PcMobData mobile cards |
| `DataTable` | Desktop-only generic table with row selection, loading and empty state |
| `PcMobData` | Composition: DataTable on wide screens, Card list on narrow screens (`hideOnMobile`) |
| `Pagination` | Collapsing pagination with size changer, quick jumper, custom total and `itemRender` |
| `DatePicker` / `TimePicker` / `DateTimePicker` | Hand-built calendar and hour/minute panels |
| `DateRangePicker` | Date range: two-click selection, in-range highlighting, hover preview, year jump and bounds |
| `TimeRangePicker` | Time range: pick both ends in one panel; reversed values swap automatically |
| `DateTimeRangePicker` | Date range + time range combined, with optional time |
| `ColorPicker` | Wraps [ew-color-picker](https://github.com/eveningwater/ew-color-picker), fully re-themed with library tokens; pass `gradient` for the gradient panel (stops, linear/radial, angle, interpolation) |
| `NumberInput` | Numeric input built on `@ew-color-picker/input-number`: stepping, precision, clamping, variants |
| `EWImage` | Lazy loading, skeleton, failure fallback, `object-fit`, click-to-preview via `ew-viewer` (zoom / rotate / flip / fullscreen) |
| `AutoImage` | Long-image cropping with hover panning via `ew-auto-image` (`scale`) |

## Icons

```tsx
import { Icon, iconPaths, brandIconPaths } from 'ew-solid-ui'

<Icon name="close" />
<Icon name="search" size="lg" />
<Icon name="warning" color="var(--ew-warn)" />
<Icon name="loading" spin />
<Icon name="success" ariaLabel="Done" />
<Icon name="github" size="lg" color="#181717" />

// Multi-color picture: own viewBox, default size and per-node colors
<Icon name="upload-picture" ariaLabel="Drop to upload" />

// Raw paths, for custom rendering
const paths = iconPaths['chevron-down']
```

All icons are 24×24 line icons stroked at 1.75 with `currentColor`; brand marks are filled single-path logos.
Multi-color pictures (0.0.9) live in `picturePaths`: every node carries its own `fill` / `stroke` / `transform`
and each entry registers a `viewBox` plus a default size, so the root never tints them.
The full gallery lives in the docs site (`#/en/basic` → Icons), and the keys are always the source of truth:

```ts
Object.keys(iconPaths)      // 140 line icons
Object.keys(brandIconPaths) // github, gitee, gitcode
Object.keys(picturePaths)   // upload-picture
```

| Group | Names |
| --- | --- |
| Navigation | `chevron-up/down/left/right`, `arrow-up/down/left/right`, `sort`, `menu` |
| Actions | `close`, `check`, `plus`, `minus`, `edit`, `trash`, `copy`, `save`*, `share`*, `undo`*, `redo`*, `refresh`, `upload`, `download`, `search`, `filter`, `pin`, `more`, `dots-vertical`* |
| Status & feedback | `loading`, `success`, `warning`, `error`, `info`, `help`*, `bell`, `message`, `volume`, `volume-x`* |
| Data & analytics | `chart`, `chart-pie`*, `dashboard`*, `activity`*, `trending-up`*, `trending-down`*, `table`*, `grid`, `list`, `layers`, `database` |
| Users & organization | `user`, `user-plus`*, `users`*, `building`*, `briefcase`*, `key`*, `log-in`*, `log-out`*, `shield`, `lock`, `settings` |
| Commerce | `credit-card`*, `wallet`*, `money`*, `shopping-cart`*, `package`*, `truck`*, `receipt`*, `gift`*, `tag` |
| Devices & network | `phone`*, `mobile`*, `printer`*, `wifi`*, `server`* |
| Media & files | `play`*, `pause`*, `image`, `empty`, `file`, `folder`, `inbox`*, `archive`*, `clipboard`*, `qr-code`*, `cloud`, `history`* |
| Theme & color | `sun`, `moon`, `palette`, `droplet`, `contrast`, `eyedropper`, `swap` |
| Immersive & 3D | `fullscreen`, `fullscreen-exit`, `gyroscope`, `camera-reset` |
| Tools & impact | `bullet`, `shot`, `sledge`, `tape`, `glass-pane` |
| Product semantics | `bulb`, `book`, `graduation-cap`, `puzzle`, `flame`, `trophy` |
| Brand (filled) | `github`*, `gitee`*, `gitcode`* |
| Pictures (multi-color) | `upload-picture` |

`*` marks the icons added in **0.0.5** (43 in total: 40 line icons + 3 brand marks); everything else shipped in 0.0.4 and earlier. The four immersive icons (`fullscreen`, `fullscreen-exit`, `gyroscope`, `camera-reset`) and the five tool icons (`bullet`, `shot`, `sledge`, `tape`, `glass-pane`) were added in **0.0.12**; the three audio icons (`music`, `disc`, `waveform`) and the six product-semantic icons (`bulb`, `book`, `graduation-cap`, `puzzle`, `flame`, `trophy`) were added in **0.0.13**.

When `ariaLabel` is omitted the SVG is hidden from assistive technology; provide it for standalone meaningful icons.

## Code block

```tsx
import { CodeBlock } from 'ew-solid-ui'

<CodeBlock language="tsx" title="TSX" code={source} />
<CodeBlock language="bash" code="pnpm add ew-solid-ui" />
<CodeBlock language="json" copyable={false} wrap code={json} />

// Collapse long snippets behind an expand / collapse toggle
<CodeBlock language="tsx" collapsible code={longSource} />
<CodeBlock language="tsx" collapsible defaultExpanded maxHeight={320} code={longSource} />
```

Languages: `ts/tsx`, `js/jsx`, `css`, `html/vue/svg`, `json`, `bash`, `markdown`; unknown languages fall back to
escaped plain text. Colors come from `--ew-*`, so all five themes including dark work automatically.
`collapsible` caps the collapsed height at `maxHeight` (200px by default); the toggle label follows `LocaleProvider`.

## AutoImage

Long images (chat screenshots, comics, infographics) cropped to a fixed ratio; hovering pans the image inside the frame and a bottom hint shows the current position. Wraps [`ew-auto-image`](https://eveningwater.github.io/ew-viewer/packages/auto-image.html) and re-themes the vendor class names with library tokens.

```tsx
import { AutoImage } from 'ew-solid-ui'

// default 16:9 crop
<AutoImage src="/long.png" alt="Long image" />

// taller crop, hover pans inside the frame
<AutoImage src="/long.png" scale={2} />
```

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `src` | `string` | — | Long image URL (required) |
| `scale` | `number` | `16 / 9` | Aspect ratio of the crop (not a zoom factor); preview height = width / `scale` |
| `alt` | `string` | vendor default | Image alt text |
| `class` | `string` | — | Extra class on the host element |

Notes:

- `ew-auto-image@0.0.1`'s `style.css` is missing the rules for the hover layer (`.ew-auto-image-item-show`), so it would cover the crop by default. The library hides it and lets the vendor toggle it on hover — see `src/components/auto-image/auto-image.css`.
- Changing `src` / `scale` / `direction` recreates the vendor instance; the wrapper `div` is the mount container, so several instances can share one container.
- Per-component import: `ew-solid-ui/components/auto-image.css` already includes the vendor styles.

## Headless

```tsx
import { useSelect, useModal, useDatePicker, useDismiss } from 'ew-solid-ui/headless'

const select = useSelect({
  options: () => options,
  value,
  onChange: setValue,
})

<div ref={select.setRootRef}>
  <button {...select.getTriggerProps()}>{select.selected()?.label}</button>
  <Show when={select.open()}>
    <ul {...select.getMenuProps()}>
      <For each={options}>
        {(option, i) => <li {...select.getItemProps(option, i())}>{option.label}</li>}
      </For>
    </ul>
  </Show>
</div>
```

The styled `Modal` / `DatePicker` are thin wrappers around these hooks; `Select` now delegates behavior to
`@ew-color-picker/select`, and `useSelect` remains available for fully custom dropdowns.

State that survives reloads is one hook away — `useStorage` wraps `ew-responsive-store` and re-exports its helpers:

```tsx
import { useStorage, StoreType } from 'ew-solid-ui/headless'

const { value, setValue, remove } = useStorage('demo-theme', 'light', { storage: StoreType.LOCAL })

setValue(prev => (prev === 'light' ? 'dark' : 'light'))
```

Same-key instances share one manager, so values sync across components and browser tabs; SSR and private mode
fall back to memory automatically.

State shared across modules doesn't have to be persisted — `createMemoryStore` keeps it in memory:

```tsx
import { createEffect } from 'solid-js'
import { createMemoryStore } from 'ew-solid-ui/headless'

export const appStore = createMemoryStore({ count: 0, theme: 'light' as 'light' | 'dark' })

appStore.setState({ theme: 'dark' })               // writable outside components
appStore.setState(state => ({ count: state.count + 1 }))
appStore.getState()                                // plain snapshot for IndexedDB / JSON
createEffect(() => console.log(appStore.state.count)) // tracks count only
```

`state` is a read-only proxy; `subscribe(listener, { immediate })` runs on every non-empty update and returns
an idempotent unsubscriber. Merging is shallow, so nested objects must be replaced as a whole.

Chat state lives in the headless layer too:

```tsx
import { createChat } from 'ew-solid-ui/headless'

const chat = createChat({
  request: ({ messages, signal }) =>
    fetch('/api/chat', { method: 'POST', body: JSON.stringify({ messages }), signal })
      .then(res => res.body!.pipeThrough(new TextDecoderStream())),
})

await chat.send('Hello') // chunks append to the last assistant message
chat.abort()             // abort, message status becomes done
```

Need a production-shaped admin? `pnpm create ew-solid-ui my-console --template full`
ships RBAC roles and permissions, login guards, keep-alive route cache, a mock service layer
you can point at a real API, and complete users / orders / products flows.

A complete chat app is one command away: `pnpm create ew-solid-ui my-chat --template chat`.
The generated project shares its source with the [live AI chat page](https://ew-solid-ui.github.io/ew-solid-ui/#/en/chat):
conversation list, streaming answers, Markdown rendering, stop / regenerate, export and theme switching.
Without an API key it runs in demo mode; add a key to talk to a real model.

For the smallest runnable project use `pnpm create ew-solid-ui my-app --template mini`:
it only ships `src/App.tsx` (Hello, World plus one button), theme and toast hosts — no router, auth or extra dependencies.

## ProComponents (optional package)

Schema-driven, heavyweight components live in their own package and reuse base components:

```bash
pnpm add ew-solid-pro
```

```tsx
import { ProCard, ProForm, ProTable } from 'ew-solid-pro'
import 'ew-solid-pro/styles.css'

<ProTable
  title="Members"
  columns={columns}
  data={rows}
  rowKey={row => row.id}
  query={[{ name: 'name', label: 'Name' }]}
  onSearch={setQuery}
  pagination={{ page, pageSize: 10, total, onChange: setPage }}
/>
```

Includes `ProCard` (avatar / tabs / collapse / actions), `ProDescriptions` (schema + custom render),
`ProForm` (field schema, grid, visibility, built-in actions), `ProTable` (query bar, density, pagination),
`ProList` (card grid, keyword filter) and `ProLayout` (sider navigation + breadcrumb header).
All of them compose `ew-solid-ui` primitives (`Button`, `InputField`, `Select`, `DataTable`, `Pagination`,
`List`, `Layout`, `Menu`, `Breadcrumb`); `ew-solid-ui/pro` re-exports the same API when `ew-solid-pro`
is installed.

### JSON Schema Form

`JsonSchemaForm` turns a JSON Schema into a real ew-solid-ui form — widgets are the library's own
`InputField`, `TextareaField`, `NumberInput`, `Select`, `Checkbox` and `Switch`, templates reuse
`Button` and `Alert`. No rjsf / React runtime is involved.

```tsx
import { JsonSchemaForm } from 'ew-solid-pro'

<JsonSchemaForm
  schema={{
    type: 'object',
    required: ['name'],
    properties: {
      name: { type: 'string', title: 'Name' },
      role: { type: 'string', title: 'Role', enum: ['Developer', 'Designer'] },
      tags: { type: 'array', title: 'Tags', items: { type: 'string' } },
    },
  }}
  onSubmit={data => save(data)}
/>
```

Supported: scalar types + `enum`, nested `object` (fieldset), `array` (add / remove / move),
`required`, `minLength` / `maxLength` / `pattern`, `minimum` / `maximum`, `minItems` / `maxItems`,
`format: email / date / textarea`, `ui:order`, `ui:widget`, `ui:placeholder`, `ui:help`,
`ui:options` (`addable` / `removable` / `orderable`), error summary and live validation.

## Charts (optional package)

Charts ship as a separate package so ECharts stays optional:

```bash
pnpm add ew-solid-charts echarts
```

```tsx
import { Chart } from 'ew-solid-charts'
import 'ew-solid-charts/styles.css'

<Chart
  type="line"
  categories={['Jan', 'Feb', 'Mar']}
  series={[{ name: 'Visits', data: [820, 932, 901] }]}
  height={280}
/>
```

Six types (`line` / `area` / `bar` / `pie` / `donut` / `scatter`), automatic theming from `--ew-*` tokens,
`loading` / `empty` states and an `options` escape hatch. `ew-solid-ui/charts` re-exports the same API when
`ew-solid-charts` is installed.

## Bits (optional package)

Small, dependency-free interaction effects live in their own package and are **not** installed
together with `ew-solid-ui` — add them only when you actually need them:

```bash
pnpm add ew-solid-bits
```

```tsx
import { CountUp, Marquee, ShinyText } from 'ew-solid-bits'
import 'ew-solid-bits/styles.css'

<ShinyText>ew-solid-ui</ShinyText>
<CountUp value={1280} prefix="$" />
<Marquee content={() => <div>...</div>} />
```

Includes `ShinyText`, `GradientText`, `Marquee`, `SpotlightCard`, `CountUp` and `Typewriter`,
plus `Lottie` playback, `BorderBeam` and four animated backgrounds: `AuroraBackground`, `DotGridBackground`,
`GridBeamsBackground` and `ParticleField`. Lottie uses an optional `lottie-web` peer.
Everything is token-driven and respects `prefers-reduced-motion`. `ew-solid-ui/bits` re-exports the
same API, but it still needs `ew-solid-bits` to be installed (and its stylesheet imported).

## Admin solution (optional package)

`ew-solid-ui-admin` builds a ready-to-use admin shell on top of `ew-solid-ui` and `ew-solid-pro`:

```bash
pnpm add ew-solid-ui-admin ew-solid-pro ew-solid-bits
```

Inside this repo you can start the local demo (login / layout / permission / CRUD):

```bash
pnpm dev:admin   # http://localhost:5186
```

```tsx
import { AdminProvider, AdminLayout, createAuth } from 'ew-solid-ui-admin'
import 'ew-solid-bits/styles.css'
import 'ew-solid-ui-admin/styles.css'

const auth = createAuth({ onSignIn: values => login(values) })

<AdminProvider>
  <AdminLayout
    title="Console"
    navItems={[{ key: '/dashboard', label: 'Dashboard' }]}
    selectedKey="/dashboard"
    user={auth.user()}
  >
    {/* page content */}
  </AdminLayout>
</AdminProvider>
```

- `AdminLayout` — sider navigation, breadcrumb, multi tabs, theme switch and user dropdown; a drawer menu on mobile
- `createAuth` — sign-in state, role / permission checks and localStorage persistence; `AuthButton` hides actions by role / permission
- `LoginPage` / `PageContainer` / `DashboardPage` / `CrudTable` / `FormPage` / `DetailPage` / `ExceptionPage` cover common admin pages
- `CrudTable` ships create / edit / delete with confirmation; `AdminProvider` mounts the confirm dialog and toast hosts

For router integration use `ew-solid-ui-admin/router` (optional `@solidjs/router` peer). It adds login
guarding, permission checks and generates the menu, breadcrumb and tabs from the current route:

```tsx
import { AdminRouter, type AdminRoute } from 'ew-solid-ui-admin/router'

const routes: AdminRoute[] = [
  { path: '/dashboard', meta: { title: 'Dashboard' }, component: Dashboard },
  { path: '/users', meta: { title: 'Users', roles: ['admin'] }, component: UserList },
]

<AdminRouter routes={routes} auth={auth} layout={{ title: 'Console' }} />
```

## Utilities

```ts
import { cn, parseDate, formatDate, buildCalendar, hexToHsl, readableTextColor } from 'ew-solid-ui'
```

No DOM and no Solid dependency — they run (and are unit-tested) in plain Node. Color helpers
(`hexToHsl`, `readableTextColor`, `getColorBrightness`, …) are implemented by `@ew-color-picker/utils`;
HSL uses `s / l` in 0-100.

For more primitives (`isString` / `isNumber` / `clamp` / `debounce` / `throttle` / `on` / `off` /
`isHTMLElement` and so on) use
[`@ew-color-picker/utils`](https://www.npmjs.com/package/@ew-color-picker/utils) instead of hand-written
`typeof` / `instanceof` checks:

```bash
pnpm add @ew-color-picker/utils
```

It is already in this library's `dependencies`, so installation size barely moves, and `sideEffects: false`
means only the functions you use are bundled. Declare it in your own `package.json` all the same — do not
rely on dependency hoisting: the default pnpm (isolated) layout cannot resolve it at all, and under npm the
resolved version is not yours to control. `isHTMLElement` uses `instanceof HTMLElement`, so call it on the
client only (`onMount`, event handlers).

## ew-color-picker based components

`Button`, `Checkbox`, `Select`, `InputField`, `PasswordField`, `ColorPicker`, `Tooltip`, `NumberInput` and `Toasts` do not reimplement behavior;
they wrap the corresponding `@ew-color-picker/*` / `ew-message` packages (`TextareaField` stays native because the vendor has no textarea):

- Dependencies: `ew-color-picker`, `@ew-color-picker/{core,button,checkbox,select,input,input-number,tooltip,style,utils}`; `ew-message` for toasts
- Vendor CSS is generated by `pnpm vendor:css` into `src/styles/vendor/`, rewriting `.ew-` → `.ewcp-` and scoping `:root` to `.ewcp-scope` so it never collides with library classes. Outputs: `ew-color-picker.css` (panel), `ew-color-picker-{input,button,checkbox,select,tooltip,input-number}.css`, `ew-message.css`
- `src/styles/vendor/ew-color-picker-tokens.css` bridges every `--ewcp-*` variable to the library `--ew-*` tokens, so all 6 themes (including dark ink and glass) apply without per-rule overrides
- Re-run `pnpm vendor:css` after upgrading `ew-color-picker` (`pnpm build` already does it)
- The panel theme is fully owned by `color-picker.css`: container, hue/alpha bars, thumbs, SL cursor, inputs, mode switcher, preset swatches, clear/confirm buttons, disabled and `focus-visible` states all map to `--ew-*` tokens

The Solid wrappers only handle lifecycle, controlled sync and rendering JSX (`children`, `label`,
`renderLabel`) into DOM nodes; vendor CSS is inlined into the matching per-component stylesheets.

## Per-component imports

```ts
import { Button } from 'ew-solid-ui'
// or
import { Button } from 'ew-solid-ui/components/button'
```

## Documentation & Playground

```bash
pnpm docs:dev    # docs site with zh/en switch, 5 live themes, Playground (http://localhost:5181)
pnpm docs:build  # static build into docs-dist/
```

- Published site: https://ew-solid-ui.github.io/ew-solid-ui/ (deployed by the `Deploy Docs` GitHub Actions workflow on every push to `main`)
- The site is a small Vite + Solid app that reuses the library itself: every component page carries live demos, props tables and copyable code
- The Playground offers interactive samples and embeds the online editor via `ew-iframe-editor`, preloading each sample as Solid TypeScript code

The online editor loads `ew-solid-ui` and the companion packages from npm (via esm.sh) through an import map, so publishing a new version is enough to keep its Solid template up to date.

## Development

```bash
pnpm install
pnpm dev            # examples page (http://localhost:5180)
pnpm docs:dev       # documentation site (http://localhost:5181)
pnpm dev:admin      # admin demo (http://localhost:5186)
pnpm typecheck      # tsc --noEmit
pnpm test           # vitest: components, hooks, utils, admin helpers
pnpm build          # tsup output + merged styles
pnpm docs:build     # static docs
```

Quality gates before a commit: `pnpm typecheck` and `pnpm test` — 117 test files / 562 cases cover the
component layer, the headless hooks, the pure utils and the admin helpers.

Build output:

| File | Description |
| --- | --- |
| `dist/index.mjs` / `dist/index.cjs` | Main entry (ESM / CJS) |
| `dist/headless.mjs` | Headless hooks entry |
| `dist/locale.mjs` | Locale entry (`LocaleProvider` / `zhCN` / `enUS`) |
| `dist/components/*.mjs` | Per-component entries |
| `dist/index.d.ts` | Type declarations |
| `dist/styles.css` | Full bundled styles (including `ew-color-picker` vendor CSS) |
| `dist/styles/*.css` | Standalone tokens / themes / reset |
| `dist/styles/vendor/*.css` | `ew-color-picker` styles (`.ewcp-` prefix) |
| `dist/components/*.css` | Per-component styles (`button`, `field`, `checkbox`, `select`, `color-picker`, `tooltip`, `number-input` inline their vendor CSS) |

## Style conventions

- All CSS variables use the `--ew-` prefix and live in `src/styles/tokens.css`
- Class names follow BEM-like `.ew-{component}`, `.ew-{component}--{modifier}`, `.ew-{component}__{element}`
- Component CSS must not contain hard-coded colors — only `var(--ew-*)`
- Component roots do not rely on a global reset; import `ew-solid-ui/styles/reset.css` when needed
- Composite components compose base components (`Button`, `Checkbox`, `InputField`, `Icon`, `Modal`…) instead of re-implementing native controls; when a `Button` variant gets close, override its CSS rather than writing a raw `<button>`

## Project structure

```
src/
├── index.ts                # public entry
├── theme/                  # tokens, preset themes, ThemeProvider, useTheme
├── locale/                 # LocaleProvider / useLocale / zhCN / enUS
├── headless/               # useSelect / useModal / useDatePicker / useDismiss / createChat / useFileView / useFileDrop / useVoiceInput
├── components/             # styled components (xxx.tsx + xxx.css + index.ts)
├── utils/                  # cn / color / date pure functions
└── styles/                 # tokens.css / themes.css / reset.css
    └── vendor/             # ew-color-picker styles (.ewcp- prefix, generated)
packages/
├── pro-components/         # ew-solid-pro: ProTable / ProForm / ProLayout …
├── admin/                  # ew-solid-ui-admin: layout, login, CRUD pages, router adapter
├── ew-solid-bits/          # ew-solid-bits: effects and animated backgrounds
├── ew-solid-charts/        # ew-solid-charts: ECharts wrappers
└── cli/                    # create-ew-solid-ui: project scaffold
examples/                   # local examples page (pnpm dev)
docs/                       # documentation site + Playground (pnpm docs:dev)
scripts/                    # build-css.mjs / vendor-color-picker-css.mjs / release.mjs / verify-release.mjs / plan-release-tags.mjs
```

## Changelog

Release notes live in [CHANGELOG.md](./CHANGELOG.md) (Chinese: [CHANGELOG.zh-CN.md](./CHANGELOG.zh-CN.md)) and are also rendered on the docs site: https://ew-solid-ui.github.io/ew-solid-ui/#/en/changelog

## Release

Releases are tag-driven and validated before anything reaches npm.

1. In a feature PR, bump the target package version and add the same entry to both
   `CHANGELOG.md` and `CHANGELOG.zh-CN.md`.
2. Merge to `main`. The Release Bot verifies the version, tag shape and both changelogs, then creates
   `v0.0.10` (stable) or `v0.0.10-beta.1` (beta).
3. The tag triggers `Release`, which builds, typechecks, tests, publishes every package with npm
   provenance, smoke-tests the published tarballs and creates the GitHub Release.

`package.json` always keeps the stable version; beta builds are injected temporarily by the release
workflow. Local `pnpm release:beta` / `pnpm release:stable` are emergency fallbacks: they run the same
`verify-release.mjs` checks but do not produce provenance.

| Channel | Version | Install |
| --- | --- | --- |
| beta | `vX.Y.Z-beta.N` tag | `npm install ew-solid-ui@beta` |
| nightly | `X.Y.Z-nightly.YYYYMMDD` | `npm install ew-solid-ui@nightly` |
| stable | `vX.Y.Z` tag | `npm install ew-solid-ui` |

Betas ship the root only; when `ew-solid-pro` is installed its peer range does not accept
prereleases, so use `npm i ew-solid-ui@beta --legacy-peer-deps`. Every pull request also gets a
pkg.pr.new preview build with install commands posted in the PR.

## Contributing

Issues and pull requests are welcome.

## License

MIT License

---

**Author**: eveningwater
**Repository**: https://github.com/ew-solid-ui/ew-solid-ui
