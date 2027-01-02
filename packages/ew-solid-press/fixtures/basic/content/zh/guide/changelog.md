---
title: 更新日志
description: ew-solid-press 的版本记录与版本策略。
---

## 版本策略

`ew-solid-press` 遵循语义化版本，但在 API 收敛到稳定前停留在 `0.0.x`：补丁版本也可能包含破坏性
变更，主题包与框架分开计版本。预发布版本发布到 `beta` 标签，所以 `latest` 始终指向最新的稳定版。

```bash
pnpm add -D ew-solid-press            # 最新稳定版
pnpm add -D ew-solid-press@beta       # 最新预发布版
pnpm add -D ew-solid-press@0.0.4 ew-solid-press-theme-ew-solid-ui@0.0.6  # 两个包一起锁定
```

## 怎么跟进更新

- 每次发布对应一个 git tag：框架是 `ew-solid-press-vX.Y.Z`，ew-solid-ui 主题是
  `ew-solid-press-theme-vX.Y.Z`
- 本页是框架与主题包的唯一来源，与改动在同一个提交里更新；仓库根目录的 `CHANGELOG.md` 只记录 `ew-solid-ui` 本身
- `npm view ew-solid-press versions --json` 可以列出全部已发布版本
- 破坏性变更写在「变更 / Changed」分类下，跨 `0.0.x` 小版本升级前先看这一段

## 0.0.7-beta.5 — 2027-01-02

同批发布：`ew-solid-press@0.0.7-beta.5`、`ew-solid-press-theme-ew-solid-ui@0.0.9-beta.4`。

### 修复

- 侧栏范围里只有当前页时不再渲染空的翻页容器：`.ew-doc-prevnext` 自带 `margin-top` 与上边框，
  没有邻居时会单独留在正文底部，看起来像一条悬空的分隔线

## 0.0.7-beta.4 — 2027-01-02

同批发布：`ew-solid-press@0.0.7-beta.4`、`ew-solid-press-theme-ew-solid-ui@0.0.9-beta.3`、
`ew-solid-press-theme-minimal@0.0.2-beta.1`。

### 新增

- 文档站顶部导航接入主题切换器：6 套预设主题圆点 + 品牌色自定义面板，面板里可切明暗与跟随系统，
  选择会写进 `localStorage` 并在刷新后保留；≤820px 收回成单个明暗按钮，避免圆点挤占标题

- 组件 props 进入本地搜索索引：每个组件页多一条指向 `#props` 的条目，正文带上属性名、类型与当前
  语言的说明，搜索 `loadingIcon` 可直接落到 API 表
- 组件页标题改用条目的本地化 `name`，侧边栏自动生成的标签也随之准确
- 两套主题的 API 段都输出 `id="props"` 锚点，搜索结果有稳定的落点
- 组件页终于有 markdown 页本来就有的右侧目录：条目由组件的示例与属性表推导，且在渲染前就算好，
  预渲染的页面保持三列，hydration 后不会再把正文宽度挤一下
- 组件页补上上一页 / 下一页（`ew-solid-ui` 主题与内置 default 主题），顺序与自动生成的侧栏一致
  （分组声明顺序、组内按条目 id）；minimal 主题这一版还没有翻页
- 示例区块通过新增的 `demoAnchor` 输出稳定的 `demo-<n>` 锚点，目录与两套主题共用同一套 id

### 变更

- `resolvePrevNext` 现在也遍历 `layout: 'component'` 的路由，并接受可选的 `{ groups, lang }`：侧栏为
  `'auto'` 或没配时按侧栏自己的生成顺序翻页，与侧栏保持一致
- `ew-solid-ui` 主题的组件页 API 表改用组件库的 `DataTable`：横向滚动与行悬停交给 `.ew-table`，
  主题按令牌对齐原来的表格字号与内边距，并补回单元格四边边框；正文里的「更多」与「编辑此页」
  链接改用 `Typography.Link`，页面标题 / 分区标题 / 示例标题改用 `Typography.Title`，翻页地标改用
  `Container as="nav"`（字号与断点仍由主题样式掌控）；侧栏与顶部导航的链接改走 `Button` 的 plain
  变体，保留 `a` 语义与主题样式的同时拿到统一的焦点环；页脚外链改用 `Typography.Link`，顶部 logo
  改用 `EWImage` 的 `plain` 形态（直出原生 `img`）

### 修复

- SSG 预渲染在导入服务端产物前安装内存版 `localStorage` / `sessionStorage`，并过滤
  `ew-responsive-store` 在 SSR 下必然上报的存储不可用日志，构建不再每个 demo 报一条错误
- props 解析改为在字符串掩码后的结构上进行：demo 代码里长得一样的 `props: [` 不再顶掉真实属性表，
  `{ name, src, lrc? }` 这类含花括号的说明能完整读取，转义换行不影响行号对齐，关闭
  `componentDocs.propsTable` 时不再生成 `#props` 条目

## 0.0.7-beta.3 — 2026-12-30

`ew-solid-ui` 主题改用组件库自己的布局组件，并把 `vite` 钉在 AVD-2026-1968828 影响的区间之外。

### 变更

- 各工作区包与 CLI 模板的 `vite` 下限提到 `^6.4.6`，`ew-solid-press` 的 peer 区间收窄为
  `^6.4.6 || ^7.3.8 || ^8.1.7`；原先的 `^6.0.0 || ^7.0.0 || ^8.0.0` 仍会命中 Vite 开发服务器
  远程代码执行漏洞（AVD-2026-1968828）的受影响版本，新装与脚手架产物现在都落不到那里

### 修复

- 虚拟主题模块改为先求值主题入口、再注入 `theme.css`：顺序反转时组件库样式会落在主题样式之后，
  同特异性的主题规则在级联里输掉，字号会悄悄回退成组件库默认值
- `ew-solid-press init` 生成的 `vite` 范围改为 `^6.4.6`：原先的区间仍会命中开发服务器漏洞的受影响
  版本，也会和收窄后的 peer 区间冲突
- fixture 配置不再在 `theme.entry` 之外同时传 `theme.css`：框架会把它注入到入口之前，级联顺序
  被反转，组件库规则反而压过同特异性的主题规则，主题的字号与间距会被库默认值悄悄替换

同批发布 `ew-solid-press-theme-ew-solid-ui@0.0.9-beta.2`：主题改用组件库的布局组件
（`LayoutFooter` / `LayoutContent` / `LayoutSider` / `Flex` / `Container` / `Text`），并补上覆盖
骨架、页脚、大纲、组件页与两档断点的 E2E；`create-ew-solid-ui@0.0.8-beta.2` 带上 `^6.4.6` 模板，
随下一次主包 Release 一起发布。

## 0.0.7-beta.2 — 2026-12-30

修掉升级后配置加载的回归，并让 `ew-solid-ui` 主题支持 `sidebar: 'auto'` 的分组侧栏。

### 变更

- `@ew-color-picker/utils` 在 `ew-solid-press` 与 `ew-solid-ui` 主题里都对齐到 `^2.0.31`，
  与 `ew-solid-ui` 自身解析到的版本一致

### 修复

- 包的 `exports` 补上 `default` 条件与兼容用的 `main` 字段：配置里写
  `import { defineDocsConfig } from 'ew-solid-press'` 在 jiti / 老版本 pnpm 下也能解析，之前因为只有
  `import` 条件会报 `No "exports" main defined`

同批发布 `ew-solid-press-theme-ew-solid-ui@0.0.9-beta.1`：它的侧栏把 `'auto'` 条目按 `route.group`
收成子分类，组名与顺序取自 `componentDocs.groups`（内置默认主题早已如此）。

## 0.0.7-beta.1 — 2026-12-30

`0.0.7` 线的首个预发布版，汇总「未发布」里的全部改动：站点配置的 `vite.plugins` 进入 Vite 管线、
组件页标题与侧栏分组取自扫描到的条目、组件 props 进入本地搜索索引，SSG 在导入服务端产物前安装
内存版存储垫片。

### 修复

- 站点配置里的 `vite.plugins` 真正执行：`devSite` / `buildSite` 不再写死
  `[createDocsPlugin(config), solid()]`，项目侧插件的 `configureServer` 会被调用，可以自己监听
  组件数据目录，在新增条目时重启或刷新。用户插件夹在框架插件与 `solid()` 之间，JSX 编译顺序不变

## 0.0.6 — 2026-12-10

`0.0.6` 线的首个稳定版，汇总上方 beta 阶段的工作：代码块卡片 + 复制按钮与构建期高亮、
`themeConfig.codeBlock` 与 `themeConfig.imagePreview`、移动端抽屉导航、KaTeX 公式、容器标题与
`::: details` 输出真实 DOM、站内链接重写、支持 CJK 分词的 h2–h4 段落级搜索，以及明确的 Node.js
版本要求（Vite 6 用 20.10+，Vite 7/8 用 20.19+ / 22.12+）。

同批发布主题：`ew-solid-press-theme-ew-solid-ui@0.0.8`、`ew-solid-press-theme-minimal@0.0.1`、
`ew-solid-press-theme-skins@0.0.2`；三个主题的 peer 统一为 `ew-solid-press >=0.0.6 <0.1.0`。

## 0.0.6-beta.8 — 2026-12-09

- `@ew-color-picker/utils` peer 对齐到 `^2.0.30`，与 ew-solid-ui 当前使用的工具函数保持一致
- 与 `ew-solid-press-theme-ew-solid-ui@0.0.8-beta.7`、`ew-solid-press-theme-minimal@0.0.1-beta.2`、
  `ew-solid-press-theme-skins@0.0.2-beta.2` 同批发布

## 0.0.6-beta.7 — 2026-12-09

- `@ew-color-picker/utils` 对齐到 `^2.0.29`，让文档构建与 `ew-viewer` 使用同一份工具函数，而不是
  `node_modules` 里残留的旧副本
- `ew-solid-press-theme-ew-solid-ui@0.0.8-beta.7` 同时修复主题包引入主包源码时因未使用的
  `classifyCss` 参数导致的 typecheck 报错；`0.0.8-beta.6` 卡在 typecheck，没有发到 npm

## 0.0.6-beta.6 — 2026-12-08

- 代码块改为卡片样式并带复制按钮；示例源码在构建期高亮，组件页源码默认保持纯文本，可通过站点
  注册的高亮器接入
- 新增 `themeConfig.codeBlock`（`true | false | 选项对象`），可配置开关、文案、重置延时与容器类名；
  运行时导出 `CodeCopyButton`、`CodeSource` / `HighlightedCode` 与 `resolveCodeBlockOptions`，
  不把高亮依赖打进包
- `ew-solid-press-theme-ew-solid-ui@0.0.8-beta.4` 与 `ew-solid-press-theme-minimal@0.0.1-beta.2`
  补上卡片与复制按钮样式

## 0.0.6-beta.5 — 2026-12-06

- ew-solid-ui 主题新增 `themeConfig.imagePreview`：默认接管 Markdown 正文图片，点击用 `ew-viewer`
  打开大图；支持 `true | false | 选项对象`（画廊、工具栏、滚轮缩放、遮罩关闭、`zIndex` 与缩放区间）
- Markdown 块新增 `ew-doc-block--html` / `ew-doc-block--demo` 类名，主题可以精确区分正文与示例块
- `ThemeConfig` 导出 `ImagePreviewOptions` / `ImagePreviewConfig`，便于在自定义主题里复用

## 0.0.6-beta.4 — 2026-12-06

- 容器标题渲染为真实 DOM（`.custom-block-title`），`::: details` 直接输出原生 `<details>/<summary>`
- 新增 `markdown.math`，支持 `$...$` / `$$...$$`；katex 作为可选 peer，仅在开关打开时动态导入
- ew-solid-ui 主题 `0.0.8-beta.2` 同步容器标题与 details 的样式

## 0.0.6-beta.3 — 2026-12-06

- 最低 Node.js 版本放宽到 `20.0`；Vite 7/8 仍要求 `20.19+`，由其自身校验

## 0.0.6-beta.2 — 2026-12-06

- 最低 Node.js 版本从 `20.19` 降到 `20.10`，兼容更多 CI 镜像

## 0.0.6-beta.1 — 2026-12-06

- 默认主题新增移动端抽屉导航：Esc 关闭、路由切换自动收起、打开时锁定页面滚动
- `themeConfig.nav` 支持分组条目（`items`），渲染为可展开的下拉
- 新增 Playwright E2E 与视觉回归，default / skins / ew-solid-ui 三套主题按顺序运行
- ew-solid-ui 主题 `0.0.8-beta.1` 同步移动端抽屉、导航与滚动锁行为

## 0.0.5 — 2026-12-05

- 新增 `ew-solid-press-theme-skins` 主题包，主题包统一迁入 `packages/ew-solid-press-theme`
- `siteUrl` 不是绝对地址时不再生成 canonical 与 sitemap
- 静态目录链接改为整页跳转，404 页面居中，语言切换在目标语言缺少页面时回退
- 修复预览站按钮与代码块样式，演示站新增更新日志页

## 0.0.4 — 2026-12-04

- 搜索按 `h2`–`h4` 分节建索引：结果显示「页面 > 小节」面包屑，带 `#锚点` 并滚动到对应标题
- 搜索支持正文命中与片段展示，分词走 `Intl.Segmenter`，中文按词匹配而不是只匹配标题
- 重复标题生成唯一锚点（`fixes` / `fixes-1`），搜索条目 id 同步去重，避免 MiniSearch 初始化失败
- 新增 `createContentPlugin`：把 Markdown / HTML 中的站内链接改写成带 `base` 的绝对路径，
  去掉 `.md` 并把 `/index` 归一成目录地址
- `ew-solid-press preview` 的深链按 `path/index.html` 返回预渲染页面，不再回退首页
- `ew-solid-press dev` 改为返回生成的 HTML 外壳并预构建主题依赖，修复主题以源码安装时的空白页与 404
- CLI 与脚手架声明 Node.js `^20.19.0 || >=22.12.0`，声明文件通过 `exports` 的 `types` 条件发布

## 0.0.3 — 2026-12-03

- `socialLinks` 从页脚移到顶部导航右侧，不再被「回到顶部」按钮遮挡
- `init --theme ew-solid-ui` 生成的项目直接安装主题包依赖
- 独立发版流水线支持主题 tag，`ew-solid-press` 与主题可以脱离组件库单独发布

## 0.0.2 — 2026-12-03

- 框架可以独立发版，不再需要跟着组件库升版本
- 声明 Node.js `^20.19.0 || >=22.12.0`，并由 CLI 在加载 Vite 前校验

## 0.0.1 — 2026-12-03

- 首个版本：Markdown 内容、逐路由预渲染、多语言目录、组件文档页、本地搜索，以及
  `default` 与 `ew-solid-ui` 两套主题