---
title: AI best practices
description: Conventions for every ew-solid-ui package and official template, so hand-written and AI-generated code follow one set of rules
---

This page is for application developers and covers every ew-solid-ui package and official template: core, pro, bits, charts, press, admin, the CLI and the media utilities. The goal is one set of conventions for hand-written and AI-generated code alike, avoiding code that runs but is hard to maintain.

> Each rule maps to a real integration pitfall: layout fighting component defaults, theme variables not applying, missing per-component styles, or a player crashing under SSR. Rules are grouped by package, starting with the shared ones.

## 01 Shared rules

Solid is not React — that is where AI-generated code fails first, followed by component choice and style wiring.

```tsx
// Solid：属性是访问器，不是 React 的 state 快照
const [keyword, setKeyword] = createSignal('')

<input
  class="search"                 // class，不是 className
  value={keyword()}
  onInput={event => setKeyword(event.currentTarget.value)}  // 输入用 onInput
/>

<Show when={keyword()}>…</Show>
<For each={rows()}>{row => <Row item={row} />}</For>
```

| Package | Convention |
| --- | --- |
| `ew-solid-ui` | Core package: components, 6 themes, headless, icons and locales; styles via `styles.css` or core plus per-component files. |
| `ew-solid-pro` | `ProTable` / `ProForm` / `ProLayout` / `JsonSchemaForm`; schema-driven, with its own `ew-solid-pro/styles.css`. |
| `ew-solid-bits` | Motion and decorative components; never put critical interaction or information only inside them. |
| `ew-solid-charts` | ECharts wrappers; `echarts` is a peer, containers need a fixed height, and they are client-only under SSR. |
| `ew-solid-press` | Docs framework; point the theme at `ew-solid-press-theme-ew-solid-ui` and declare math and highlighting in `themeConfig`. |
| `ew-solid-ui-admin` | Admin solution, not published; the CLI template writes it to `src/admin` and its styles load after the core packages. |
| `create-ew-solid-ui` | Scaffold; `admin` / `full` / `chat` / `minimal` templates, so a team starts from one baseline. |
| `ew-viewer` / `ew-auto-image` / `ew-audio-player` / `ew-video-player-pro` | Media utilities usable standalone or through the core components; the players render on the client only. |

## 02 ew-solid-ui core package

The core package is about composition, not rewriting. Use `bare` for layout containers, `hostClass` / `hostStyle` for floating hosts, `label` and `Field` for forms, and `auto-fit` for responsive lists.

```tsx
import { Button, Card, Icon, Tooltip } from 'ew-solid-ui'

// 卡片整块可点：用 Link 的 bare，而不是 <a> 套一堆覆盖样式
<Link bare href={detailHref} class="day-card">
  <Card bare bodyStyle={{ gap: '8px' }}>
    <Text strong>{title}</Text>
    <Text type="secondary">{summary}</Text>
  </Card>
</Link>

// 触发器需要自定义盒子：用宿主出口，不写业务选择器
<Tooltip content="保存" hostClass="toolbar-host" hostStyle={{ display: 'contents' }}>
  <Button variant="ghost" aria-label="保存"><Icon name="save" /></Button>
</Tooltip>
```

```tsx
import { Field, InputField, Select, Switch } from 'ew-solid-ui'

const [email, setEmail] = createSignal('')
const [env, setEnv] = createSignal('prod')
const [enabled, setEnabled] = createSignal(false)

<InputField
  label="邮箱"
  hint="用于接收通知"
  value={email()}
  placeholder="you@example.com"
  onInput={setEmail}
/>

<Field label="环境">
  <Select
    value={env()}
    options={[{ label: '生产', value: 'prod' }, { label: '预发', value: 'stage' }]}
    onSelect={setEnv}
  />
</Field>

// 整行可点、可访问名称都来自 label
<Switch label="启用定时任务" checked={enabled()} onChange={setEnabled} />
```

```bash
# 全量：一个入口，体积最大
import 'ew-solid-ui/styles.css'

# 按需：core 提供 reset + 令牌 + 主题，组件样式逐个引入
# 每个组件文件顶部已 @import 依赖的组件，不必手动补 button / icon
import 'ew-solid-ui/styles/core.css'
import 'ew-solid-ui/components/button.css'
import 'ew-solid-ui/components/select.css'
```

## 03 ew-solid-pro

Pro components describe columns and fields with a schema, so pages only assemble data and actions; never copy a table or form per page. Pro shares the core tokens, so theme overrides apply once.

```tsx
import { ProTable, ProForm, JsonSchemaForm } from 'ew-solid-pro'
import 'ew-solid-pro/styles.css'

// 列与字段用 schema 描述，不要为每个页面重写一套表格 / 表单
const columns = [
  { title: '名称', dataIndex: 'name' },
  { title: '状态', dataIndex: 'status' },
]

<ProTable columns={columns} request={fetchRows} rowKey="id" />
<JsonSchemaForm schema={schema} value={value()} onChange={setValue} />
```

## 04 bits / charts / media packages

bits is decoration and should not carry critical interaction; charts depend on the echarts peer and need a sized container. Players, Canvas, ColorPicker and SliderCaptcha are client-only, so guard them with `isServer` under SSR.

```tsx
import { Chart } from 'ew-solid-charts'
import 'ew-solid-charts/styles.css'

// ECharts 是 peer 依赖；容器必须有确定高度
<Chart
  type="line"
  style={{ height: '280px' }}
  series={[{ name: '访问量', data: [120, 180, 150, 240] }]}
/>
```

## 05 ew-solid-press and themes

Math, code highlighting and since badges are declared in the docs config. The runtime bundles no highlighter, so the site registers one; themes own the styles, so never copy theme CSS into the app.

```ts
import { defineDocsConfig } from 'ew-solid-press'

export default defineDocsConfig({
  title: '我的文档',
  theme: 'ew-solid-press-theme-ew-solid-ui',
  markdown: { math: true },
  themeConfig: {
    darkTheme: 'ink',
    codeBlock: { highlight: true },
  },
})
```

```ts
// 站点自己注册高亮器；运行时包不内置高亮依赖
import { setCodeHighlighter } from 'ew-solid-press/runtime'
import hljs from 'highlight.js'

setCodeHighlighter(code => hljs.highlightAuto(code).value)
```

## 06 Admin and CLI templates

The admin solution is not published; the CLI writes its source to `src/admin` with `@/admin` imports so it can be edited. Load styles in the order core → pro → bits → charts → admin, or variables get overridden.

```tsx
// 样式顺序：核心包 → pro → bits → charts → admin
import 'ew-solid-ui/styles.css'
import 'ew-solid-pro/styles.css'
import 'ew-solid-bits/styles.css'
import 'ew-solid-charts/styles.css'
import 'ew-solid-ui-admin/styles.css'

import { AdminProvider } from 'ew-solid-ui-admin'
import { AdminRouter } from 'ew-solid-ui-admin/router'

<AdminProvider>
  <AdminRouter routes={routes} />
</AdminProvider>
```

```bash
# 交互式创建
pnpm create ew-solid-ui my-app

# 直接选模板：admin（后台）/ full（完整 RBAC）/ chat（AI 对话）/ minimal
pnpm create ew-solid-ui my-admin --template admin
pnpm create ew-solid-ui my-chat --template chat

# 不要图表页
pnpm create ew-solid-ui my-app --no-charts
```

## 07 Prompt template for AI assistants

Paste these conventions at the top of the request; it is cheaper than fixing React-style output afterwards. The site also serves llms.txt with the same rules and a component index for coding assistants.

```text
在 ew-solid-ui 项目里实现 <需求>。

约定：
- Solid.js 语法：class / onInput / createSignal，不要 React 写法
- 优先使用 ew-solid-ui 组件，不写原生 button / input / select / svg
- 样式入口：import 'ew-solid-ui/styles.css'；按需时用 styles/core.css + components/*.css
- 主题只覆盖 --ew-* 变量，不覆盖 .ew-* 组件选择器
- 布局容器用 Link/Card/Layout 的 bare，浮层宿主用 Tooltip/Popover 的 hostClass
- 新 API 标注 since，文档与中英文 CHANGELOG 同步

先给改动文件清单，再给实现。
```

## 08 Pre-commit checklist

| Check | Requirement |
| --- | --- |
| No React patterns | Use `class` / `onInput` / accessor calls; no `className`, `useState` or `useEffect`. |
| No native controls | Replace native `button` / `input` / `select` / `textarea` / `svg` with library components first. |
| Themes change variables only | Override `--ew-*` and component variables, never `.ew-*` selectors or internal DOM. |
| Layout with bare | Use `bare` on `Link` / `Card` / `Layout` children instead of `:has` or fixed-width patches. |
| Floating hosts through their outlet | Use `hostClass` / `hostStyle` on `Tooltip` / `Popover` for host box tweaks. |
| Explicit style entry | Either the full `styles.css` or core plus `components/*.css`; core already ships themes and the vendor variable bridge, so do not import `styles/vendor/*` yourself. |
| Client-only guards | Guard `ColorPicker` / `SliderCaptcha` / players / `Canvas` with `isServer` under SSR. |
| Versions and changelogs | Mark new APIs with `since`, keep both CHANGELOGs in sync and release betas through tags. |