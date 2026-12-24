---
title: ew-solid-press
description: 基于 Solid.js 与 Vite 的静态文档框架，也是本站使用的文档系统
---

ew-solid-press 是基于 Solid.js + Vite 的静态文档框架，也是本站使用的文档系统。它负责 Markdown 渲染、组件文档页、多语言、搜索与预渲染，`ew-solid-ui` 则作为它的官方主题提供组件与设计令牌。

[打开官方文档](https://ew-solid-ui.github.io/ew-solid-ui/ew-solid-press/) · [查看源码](https://github.com/ew-solid-ui/ew-solid-ui/tree/main/packages/ew-solid-press)

## 01 创建站点

用脚手架生成一个带 `ew-solid-ui` 主题的文档站，再按需替换内容目录与配置。需要 Node.js ^20.0.0 或 >=22.0.0；使用 Vite 7/8 时需 ^20.19.0 或 >=22.12.0。

```bash
pnpm dlx ew-solid-press init my-docs --theme ew-solid-ui
cd my-docs
pnpm install
pnpm dev
```

## 02 配置示例

配置文件为 `ew-solid-press.config.ts`。主题、多语言、导航与插件都在这里声明。

```ts
import { defineDocsConfig } from 'ew-solid-press'

export default defineDocsConfig({
  title: '我的文档',
  base: '/docs/',
  locales: {
    root: { label: 'English', lang: 'en', dir: 'en' },
    zh: { label: '简体中文', lang: 'zh-CN', dir: 'zh', base: '/zh/' },
  },
  theme: 'ew-solid-press-theme-ew-solid-ui',
  themeConfig: {
    darkTheme: 'ink',
    nav: [{ text: '指南', link: '/guide/getting-started' }],
  },
  ssr: { noExternal: ['ew-solid-ui'], conditions: ['ssr'] },
})
```

```bash
ew-solid-press dev      # 开发服务器，支持 HMR
ew-solid-press build    # 预渲染全部路由
ew-solid-press preview  # 预览构建产物
```

## 03 核心能力

| 能力 | 说明 |
| --- | --- |
| SSG | 逐页预渲染并输出真实 HTML，深层链接刷新不 404，客户端按需 hydration。 |
| Component docs | 从组件数据与 demos 自动生成文档页、属性表、示例代码与版本角标。 |
| Plugins | `configResolved` / `markdownIt` / `transformHtml` / `extendRoutes` / `buildStart` / `buildEnd`，按 enforce 排序。 |
| i18n | 多语言内容目录、语言级 `themeConfig`、站内链接自动补前缀，切换语言停留在当前页。 |
| Theme | 内置令牌化默认主题，也可安装 `ew-solid-ui` 主题包复用组件库组件与设计变量。 |
| Search & SEO | 本地搜索索引、canonical、`sitemap.xml` 与 404 页面开箱即用。 |

## 04 与 ew-solid-ui 的关系

两者可以独立使用：只装 `ew-solid-press` 也能用内置主题写文档；把主题指向 `ew-solid-press-theme-ew-solid-ui`，就能让文档站与组件库共享同一套按钮、图标、锚点、返回顶部与设计变量。

完整指南、插件 API 与主题契约见 [ew-solid-press 文档站](https://ew-solid-ui.github.io/ew-solid-ui/ew-solid-press/)。