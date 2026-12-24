---
title: Introduction
description: What ew-solid-ui ships, how to install it, the quick start bootstrap, migration from Ant Design / Element Plus, the 0.0.13 upgrade map and SSR support
---

**A complete component library for Solid.js.** 91 components plus ProComponents (ProTable / ProForm / ProLayout / JsonSchemaForm), bits effects and ECharts charts — 6 themes, built-in zh/en copy, no CSS-in-JS runtime.

The live page opens with a hero and two entry buttons (Browse components and Playground). Those buttons are interactive and are not reproduced here; see the live site at https://ew-solid-ui.github.io/ew-solid-ui/#/en/overview.

## Install

```bash
pnpm add ew-solid-ui solid-js
```

The only peer dependency is `solid-js ^1.9`. For styles, either import `ew-solid-ui/styles.css` globally (about 490 kB / 100 kB gzip), or go on demand: import `ew-solid-ui/styles/core.css` (reset + tokens + themes + the vendor variable bridge, about 16 kB) and then the per-component files under `ew-solid-ui/components/*.css`. `core.css` already maps `--ewcp-*` onto the library tokens, and each on-demand file `@import`s the components it depends on (tabs brings its own button and icon), so `styles/vendor/*` needs no manual wiring; with 5~10 components the CSS usually lands around 10 kB gzip.

## Quick start

```tsx
// main.tsx
import { render } from 'solid-js/web'
import {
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
        <App />
        <Toasts />
        <ConfirmHost />
      </LocaleProvider>
    </ThemeProvider>
  ),
  document.getElementById('root')!,
)
```

## Features

### 6 themes

Classic / Ink / Mint / Sakura / Sky / Glass, switched purely by CSS variables.

### Headless hooks

useSelect / useModal / useDatePicker expose behavior and a11y only.

### Built-in i18n

zhCN / enUS bundled, switch with a single LocaleProvider.

### No style runtime

Plain CSS plus tokens; import per-component styles on demand.

## Migrating from Ant Design / Element Plus

Structure follows antd: Tabs / Menu / Dropdown / Select take an items array, Table takes columns + render, Modal takes open / footer. Naming also borrows Element Plus details such as filterable, labelWidth and colon, so experience from either side carries over; the two tables below list what actually changes.

### Ant Design

| Ant Design | `ew-solid-ui` | Note |
| --- | --- | --- |
| `Button type="primary"` | `variant="primary"` | danger / ghost / link / text also move to variant; type keeps the native meaning only |
| `Modal open / onCancel` | `open / onClose` | Controlled; the consumer decides what a close means |
| `maskClosable / keyboard` | `closeOnMask / closeOnEsc` | Toggles for closing on mask click and Escape |
| `Select showSearch / notFoundContent` | `filterable / emptyText` | Search toggle and empty-state text |
| `Select onChange(value, option)` | `onSelect(value)` | Only the value comes back; use renderLabel or your own map for the option |
| `Tabs items / activeKey / tabPosition` | `items / activeKey / position` | Panels come as an items array instead of child components |
| `Table dataSource / columns` | `data / columns` | Columns support render, field and sorter, matching the antd column model |
| `Pagination current` | `page` | The page field is page; pageSize / total / onChange keep their names |
| `Tooltip open（v5）/ visible（v4）` | `visible` | Tooltip keeps visible; Popover is the one using open |
| `Popover open / onOpenChange` | `open / onOpenChange` | Fully controlled, with trigger="click" \| "hover" |
| `Dropdown menu={{ items }}` | `items` | Items sit directly on Dropdown and onSelect returns the key |
| `Menu selectedKeys` | `selectedKey / defaultSelectedKey` | Selection is a single key; multi-select needs to be tracked outside |
| `Upload fileList` | `files / defaultFiles` | Still a controlled array; customRequest / beforeUpload behave the same |
| `Switch checkedChildren` | `checkedText / uncheckedText` | The two side labels are split into two props |
| `Form labelCol` | `labelWidth` | No grid column config; the label width is a plain length |
| `Input` | `InputField` | The text input is InputField, named apart from the native Input |
| `DatePicker.RangePicker` | `DateRangePicker` | Date, time and datetime ranges each have their own component |
| `message.success(...)` | `toast.success(...)` | Imperative call; mount `<Toasts />` once at the root |

### Element Plus

| Element Plus | `ew-solid-ui` | Note |
| --- | --- | --- |
| `v-model 双向绑定` | `value + onInput / onSelect / onOpenChange` | Everything is controlled; there is no v-model, state lives in your signal |
| `el-button type="primary" / plain` | `variant="primary" / variant="plain"` | plain renders the native element with only the interaction base |
| `el-dialog v-model / @close` | `Modal open / onClose` | Open state is controlled and onClose writes back |
| `close-on-click-modal / close-on-press-escape` | `closeOnMask / closeOnEsc` | Toggles for closing on mask click and Escape |
| `el-select v-model + el-option` | `Select value + options` | Options come as an array instead of child components |
| `filterable / no-data-text / @change` | `filterable / emptyText / onSelect` | filterable keeps its name; the empty state and change callback are renamed |
| `el-input v-model` | `InputField value + onInput(value, event)` | The input callback hands back both the value and the native event |
| `el-form :model :rules + formRef.validate()` | `createForm({ rules }) + form.validate()` | Rules live on createForm; validate / validateField return `Promise<boolean>` |
| `el-form-item prop` | `FormItem name` | The field is name, with help / status for error display |
| `el-table :data + el-table-column prop / label` | `DataTable data + columns field / title` | Columns are an array instead of child components |
| `el-table-column 的 scoped slot` | `columns[].render` | render returns JSX and receives row plus index |
| `el-pagination current-page` | `Pagination page` | The page field is page; pageSize / total / onChange keep their names |
| `el-tabs v-model + el-tab-pane` | `Tabs activeKey + items` | Panels are an items array with a controlled activeKey |
| `el-tree :data node-key / show-checkbox` | `Tree data + selectedKeys / checkable` | Selection is a key array; expansion uses defaultExpandedKeys instead of default-expand-all |
| `el-date-picker type="daterange"` | `DateRangePicker` | Date, time and datetime ranges each have their own component |
| `el-upload :file-list` | `Upload files / defaultFiles` | Still a controlled array; customRequest / beforeUpload behave the same |
| `el-switch active-text` | `Switch checkedText / uncheckedText` | The two side labels are split into two props |
| `el-tooltip / el-popover` | `Tooltip visible / Popover open + onOpenChange` | The controlled fields differ: visible on Tooltip, open on Popover |
| `ElMessage.success(...)` | `toast.success(...)` | Imperative call; mount `<Toasts />` once at the root |
| `ElMessageBox.confirm(...)` | `confirmDialog(...)` | Returns `Promise<boolean>`, resolved false on cancel |
| `@element-plus/icons-vue` | `Icon name / registerIcon / paths` | Built-in icons come by name; product icons use registerIcon or raw paths |
| `--el-color-primary / ElConfigProvider` | `--ew-accent / ThemeProvider + LocaleProvider` | The accent is a CSS variable and the locale comes from LocaleProvider |

One convention throughout: no v-model, everything is controlled — value / checked / open / activeKey in, onChange / onSelect / onOpenChange out; list-like components take an items array instead of child components; slots are children plus render-style props (renderLabel / render / footer), with no render props or scoped slots.

Styling differs: antd ConfigProvider tokens and Element Plus `--el-*` variables both become CSS variables here, with ThemeProvider for themes and setCssVar for a single token, and no CSS-in-JS runtime; i18n always goes through LocaleProvider with zhCN / enUS.

The reactivity model is the part worth learning first: Solid props are getters, conditions and lists are expressed with Show / For, and there is no VDOM re-render, so how components are written matters more than what the props are called.

## 0.0.13 upgrade map: the defaults stay, the escape hatches are here

Three breaking defaults are kept on purpose: useStorage still parses JSON, Typography still applies the theme ink and font size, and Flex still writes direction and gap inline. They anchor ecosystem compatibility, so the same traps survive an upgrade — there is simply an explicit switch now.

| Still bites | 0.0.13 escape hatch | Note |
| --- | --- | --- |
| `useStorage('sso_token', '') reads the initial value` | `{ raw: true }` | Parsing is still JSON by default; raw strings written by other systems need the flag, raw and parse are mutually exclusive, and silent drops the parse-error log |
| `Menu / Breadcrumb trigger a full page reload` | `onNavigate={item => item.href && navigate(item.href)}` | Only intercepts when onNavigate is passed; modifier keys, middle clicks and `target="_blank"` still open a new tab |
| `Menu selection has to be computed by hand` | `currentPath="/docs/api"` | Matches the longest href prefix and writes aria-current; use matchPath for custom rules, selectedKey still wins |
| `Flex gap / direction cannot be overridden by media queries` | `gap={{ base: 8, md: 16 }} / direction={{ base: 'column', md: 'row' }}` | Breakpoint maps use CSS variables and media queries, correct on the first SSR paint; scalars stay inline as before |
| `Colour and font size change after switching to Text / Title` | `inherit / as="span"` | Theme colour and font size are still applied by default; pass inherit to follow the parent (colour, size, family and line height together) |
| `Every page hand-writes width: min(1180px, 100% - 32px)` | `<Container>` | size / maxWidth / padding are CSS variables, safe to nest; the page-level main still belongs to LayoutContent |
| `repeat(auto-fit, minmax(230px, 1fr)) cannot be expressed` | `templateColumns + templateGap` | Row passes the CSS Grid template straight through, children are plain elements and Col widths no longer apply |
| `Lyric following reaches into player.audio` | `onTimeUpdate + controllerRef` | AudioPlayer and VideoPlayer expose the same progress and playing events; controllerRef hands out play / pause / seek |
| `List needs to render a bulleted list again` | `variant="plain"` | Drops the wrappers, padding and separators while staying a semantic li; available on List and List.Item |
| `Only need storage but pull in the whole bundle` | `import { useStorage } from 'ew-solid-ui/storage'` | `ew-solid-ui/headless/*` imports helpers one by one; the main entry is unchanged |

## Server-side rendering (SSR)

Presentational components (Icon, Avatar, Tag, Card, DataTable, List, Descriptions, Timeline, Tabs, Progress, Bubble and friends) render fine through renderToString and never touch browser globals.

Form controls now degrade on the server: Button, Checkbox, Select, InputField and NumberInput call the underlying renderStatic so the first response already contains button text, options and inputs. DatePicker, Sender, Conversations and Pagination reuse those controls, so their trigger labels come along.

Heavy interactive widgets are intentionally not SSR-adapted: ColorPicker, SliderCaptcha and the players never sit on a SEO-critical first screen. The server only guarantees they do not touch browser globals or throw; wrap them in a client-only boundary if they must appear on a public page.

Hydration note: on mount the host node is cleared before the underlying instance is created, so the static markup never duplicates.