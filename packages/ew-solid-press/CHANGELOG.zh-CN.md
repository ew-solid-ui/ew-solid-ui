# 更新日志

`ew-solid-press` 的所有重要变更都记录在这里。格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循[语义化版本](https://semver.org/lang/zh-CN/)。

## [未发布]

## [0.0.7-beta.3] - 2026-12-30

### 新增

- 组件属性进入本地搜索索引：每个组件页额外产出一条路径指向 `#props` 的条目，正文带上属性名、类型与当前语言的说明，搜索 `loadingIcon` 可以直接落到组件页的 API 表格。
- 组件页标题改用条目里本地化的 `name`（缺失时回退到人性化的 id），生成的侧栏标签同步更准确。

### 变更

- `vite` 的 peer 区间收窄为 `^6.4.6 || ^7.3.8 || ^8.1.7`：Vite 开发服务器远程代码执行漏洞（AVD-2026-1968828）修复前的版本会被拒绝。各工作区包与 CLI 模板出于同样原因把下限提到 `^6.4.6`。

### 修复

- 虚拟主题模块改为先求值主题入口、再注入 `theme.css`。顺序反转时组件库样式会落在主题样式之后，同特异性的主题规则在级联里输掉，文字悄悄回退成组件库字号——表现为大纲标题变成 14px 而不是主题的 12px。
- `ew-solid-press init` 生成 `vite: ^6.4.6`；原先的区间仍会命中 AVD-2026-1968828 的受影响版本，也会和收窄后的 peer 区间冲突。
- 包 `exports` 补上 `default` 条件与兼容用的 `main` 字段，`import { defineDocsConfig } from 'ew-solid-press'` 在 jiti 与旧版 pnpm 下都能加载；此前因为只有 `import` 条件，会报 `No "exports" main defined`。
- 站点配置里的 `vite.plugins` 真正进入 Vite 插件链：`devSite` / `buildSite` 原先写死 `[createDocsPlugin(config), solid()]`，项目侧插件从不执行（连 `configureServer` 都不会被调用）。用户插件现在排在框架插件与 `solid()` 之间，既保证 JSX 转换最后执行，又允许项目代码挂到开发服务器上，例如监听组件数据目录、新增条目时重启。
- SSG 预渲染不再被 `[rds error]: (unavailable) ... is not available!` 刷屏：在 import 服务端产物之前给 `localStorage` / `sessionStorage` 装上内存垫片，并过滤 `ew-responsive-store` 在 SSR 下报的存储不可用提示（它本身已回退到内存）。`ControlPanel` 等组件渲染如常，水合后客户端仍使用真实存储。
- `installSsrStorage()` 在原生 `localStorage` getter 本身抛错时（Node 的 `--experimental-webstorage` 没有后端文件）不再崩溃，并且保留已经可用的存储实例。
- 属性扫描改在屏蔽字符串的源码副本上进行，示例 `code` 模板里形如 `props: [` 的片段不再替换真实属性表；字符串里的转义换行会被保留，屏蔽后的行号与原文件一致。
- 描述里的花括号（例如 `{ name, src, lrc? }`）会读到自己的闭合花括号，而不是在第一个 `}` 处被截断，正文因此能进入索引。
- `componentDocs.propsTable` 关闭时不再生成 `#props` 条目，因为那种情况下页面上没有对应锚点。
