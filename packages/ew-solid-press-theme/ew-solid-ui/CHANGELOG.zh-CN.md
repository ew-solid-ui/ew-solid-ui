# 更新日志

`ew-solid-press-theme-ew-solid-ui` 的所有重要变更都记录在这里。格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循[语义化版本](https://semver.org/lang/zh-CN/)。

## [未发布]

## [0.0.9-beta.2] - 2026-12-30

### 变更

- 主题改用组件库自己的布局组件，不再手写结构：`<footer>` / `<main>` / `<aside>` 由 `LayoutFooter` / `LayoutContent` / `LayoutSider` 的 bare 模式渲染，横向排布交给 `Flex`，语义块交给 `Container`，文本交给 `Text`。主题 CSS 只保留尺寸、边框与令牌——组件接管后的 `display` / `gap` / `align` 规则已删除，断点会改间距的那些行也不再传 `gap`。
- 保留的原生标签都补了原因注释：页面标题仍是 `h1`–`h3`（字号由主题掌控），三栏骨架仍是 grid（Flex 在 grid 里表达不了 `align-items: start`），断点内隐藏的区块仍是原生（Flex 会把 `display` 写成内联样式）。

### 新增

- 主题的 E2E：`theme-layout`（地标、壳层、页脚对齐、大纲字号、组件页、1000px 中间断点、横向溢出）、`theme-mobile-layout`（820px 隐藏、抽屉侧栏、页脚换行）与 `theme-visual`（整页、页脚、大纲、首页基线）。布局用例进 CI，视觉基线只留本地。
