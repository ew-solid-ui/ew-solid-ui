---
title: 主题
description: 预设主题、运行时切换、设计令牌与 Shadow DOM 挂载
---

主题就是一组 CSS 变量。`ThemeProvider` 只负责在 `documentElement` 上写 `data-theme`（深色主题额外写
`data-ew-dark`），组件选择器零改动。

## 预设主题

主题切换器与配色预览是交互式的，Markdown 里无法复现，请到
[在线文档站](https://ew-solid-ui.github.io/ew-solid-ui/#/zh/theme)体验。

| 主题 id | 名称 | 类型 | 说明 |
| --- | --- | --- | --- |
| `classic` | 纸韵 | 浅色（默认） | 取值与 `:root` 一致，`--ew-paper` `#f6f2ea`、`--ew-accent` `#9a5b33` |
| `ink` | 墨夜 | 深色 | 额外写入 `data-ew-dark`，`--ew-paper` `#18191d`、`--ew-accent` `#6bb9a1` |
| `mint` | 薄荷 | 浅色 | `--ew-paper` `#f2faf5`、`--ew-accent` `#2d8f73` |
| `sakura` | 樱粉 | 浅色 | `--ew-paper` `#fff5f7`、`--ew-accent` `#c96286` |
| `sky` | 晴空 | 浅色 | `--ew-paper` `#f5f9fd`、`--ew-accent` `#2e6fb4` |
| `glass` | 琉璃 | 浅色（玻璃质感） | `--ew-paper` 是四段渐变、`--ew-accent` `#2f6fed`，玻璃变量在 `styles/glass.css` |

琉璃（`glass`）是玻璃主题：页面底色是一层柔和渐变，卡片、弹层、输入框与按钮由 `glass.css` 加上背景模糊、
内圈高光与斜向镜面。全量 `styles.css` 已内置；若用 `core.css` + 按组件 CSS，需要额外引入
`ew-solid-ui/styles/glass.css`。不支持 `backdrop-filter` 或系统开启“降低透明度”时会回退为实色表面。

## 切换与运行时接口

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

运行时覆写单个变量用 `setCssVar`：`setCssVar("--ew-accent", "#2d8f73")`。所有组件只引用 `var(--ew-*)`，
因此不需要重编译样式。

主题模式有 `light` / `dark` / `system` / `custom` 四种，由 `useTheme` 的 `mode` / `setMode` 控制；
`system` 跟随 `prefers-color-scheme`，持久化的值会跨标签同步。自定义主题走 `setCustom` 的语义输入：
`baseColor`（必填）、`textColor`、`background`、`scheme`、`gradient` 等，颜色推导复用
`@ew-color-picker/theme` 的 `deriveTokens`，`ThemeProvider` 再把 `--ewcp-*` 映射成 `--ew-accent` /
`--ew-paper` / `--ew-card` / `--ew-ink` / `--ew-line` 等全套 `--ew-*`，未推导的 `shadow`、`glass`
与语义色沿用明暗基底预设。宿主可直接读 `vars()["--ew-paper"]` 铺页面背景，用 `isDark()` 跟随深浅。

## 设计令牌与组件变量

主题之外还有三层可覆写：全局令牌（`--ew-accent`、`--ew-font-size`、`--ew-radius-sm`…）、语义别名
（`--ew-text-color`、`--ew-surface`、`--ew-border-color`…），以及每个组件根节点上的组件变量
（`--ew-card-bg`、`--ew-card-radius`、`--ew-card-padding-x`…）。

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

组件变量命名统一为 `--ew-<组件>-<属性>`，每个组件样式都在根选择器里用注释块标出可定制项，可直接在
DevTools 里查看并覆写。

完整的全局令牌与 83 个组件的可定制变量清单，见
[设计变量](https://ew-solid-ui.github.io/ew-solid-ui/#/zh/variables)。

## Shadow DOM 挂载

组件样式不会自动进入 shadow root；不注入时按钮、输入框、下拉浮层会退回浏览器默认外观，`--ew-*`
变量与浮层样式也一起丢失。用 `?inline` 引入样式插入 shadow root，并且必须排在页面样式之前，页面规则
才能压过库的基础样式。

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

浮层类组件（`Popover` / `Tooltip` / `Select` 下拉等）默认挂到 `document.body`，位于 shadow root
之外：要么在 `document` 里也保留一份库样式，要么把浮层容器一并放进 shadow 并在 `:root` 上重设
`--ew-*` 变量。

需要按 JSON Schema 生成表单时，使用 ew-solid-pro 的 `JsonSchemaForm`（真实复用库内控件），见
[JSON Schema 表单](https://ew-solid-ui.github.io/ew-solid-ui/#/zh/json-schema-form)。