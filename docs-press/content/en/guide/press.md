---
title: ew-solid-press
description: A static documentation framework on Solid.js and Vite, and the system that powers this site
---

ew-solid-press is a static documentation framework built on Solid.js and Vite — the same system that powers this site. It handles Markdown rendering, component pages, i18n, search and pre-rendering, while `ew-solid-ui` provides the components and design tokens through its official theme.

[Open the official docs](https://ew-solid-ui.github.io/ew-solid-ui/ew-solid-press/) · [View source](https://github.com/ew-solid-ui/ew-solid-ui/tree/main/packages/ew-solid-press)

## 01 Create a site

Scaffold a docs site wired with the `ew-solid-ui` theme, then replace the content and config as needed. Requires Node.js ^20.0.0 or >=22.0.0; with Vite 7/8 use ^20.19.0 or >=22.12.0.

```bash
pnpm dlx ew-solid-press init my-docs --theme ew-solid-ui
cd my-docs
pnpm install
pnpm dev
```

## 02 Configuration

The config lives in `ew-solid-press.config.ts`, where themes, locales, navigation and plugins are declared.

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

## 03 Core capabilities

| Capability | Description |
| --- | --- |
| SSG | Pre-renders every route to real HTML, so deep links never 404; hydration happens on the client. |
| Component docs | Generates component pages, prop tables, demo code and version badges from component data. |
| Plugins | `configResolved`, `markdownIt`, `transformHtml`, `extendRoutes`, `buildStart` and `buildEnd`, ordered by enforce. |
| i18n | Localized content, per-locale `themeConfig`, locale-aware in-site links and page-preserving language switching. |
| Theme | A token-driven default theme, or install the `ew-solid-ui` theme package to reuse its components and design tokens. |
| Search & SEO | Local search index, canonical links, `sitemap.xml` and a 404 page are built in. |

## 04 Relationship with ew-solid-ui

They work independently: `ew-solid-press` alone ships a complete default theme, and pointing the theme at `ew-solid-press-theme-ew-solid-ui` lets the docs share buttons, icons, anchors, back-to-top and design tokens with the library.

Full guides, the plugin API and the theme contract live at [the ew-solid-press docs](https://ew-solid-ui.github.io/ew-solid-ui/ew-solid-press/).