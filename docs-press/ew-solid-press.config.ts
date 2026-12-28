import { fileURLToPath } from 'node:url'
import { defineDocsConfig } from 'ew-solid-press'

const repoRoot = fileURLToPath(new URL('..', import.meta.url))

/**
 * ew-solid-press 试点站点：只接 `basic` 与 `data` 两组组件数据，用来验证
 * dataDir 复用、demo 渲染、props 表与本地搜索，再决定是否全量迁移官网。
 * Pilot site for ew-solid-press: wires up the `basic` and `data` component groups only,
 * to verify dataDir reuse, demo rendering, props tables and local search before migrating
 * the whole official site.
 */
export default defineDocsConfig({
  title: 'ew-solid-ui',
  description: 'Solid.js component library documented with ew-solid-press',
  // 部署到子路径时用环境变量覆盖 / override through the env when deployed under a sub path
  base: process.env.EW_SOLID_PRESS_BASE ?? '/',
  srcDir: 'content',
  outDir: 'dist',
  siteUrl: process.env.EW_SOLID_PRESS_SITE_URL ?? 'https://ew-solid-ui.github.io/ew-solid-ui/',
  theme: { entry: './theme.tsx' },
  // 直接引用组件库源码：与服务端渲染构建时的编译条件保持一致
  // Point the aliases at the library sources so the SSR build compiles them the same way
  vite: {
    resolve: {
      alias: [
        { find: /^ew-solid-ui\/styles\.css$/, replacement: `${repoRoot}src/styles/index.css` },
        { find: /^ew-solid-ui\/headless$/, replacement: `${repoRoot}src/headless/index.ts` },
        { find: /^ew-solid-ui\/locale$/, replacement: `${repoRoot}src/locale/index.ts` },
        { find: /^ew-solid-ui$/, replacement: `${repoRoot}src/index.ts` },
        { find: /^ew-solid-charts\/styles\.css$/, replacement: `${repoRoot}packages/ew-solid-charts/src/charts.css` },
        { find: /^ew-solid-charts$/, replacement: `${repoRoot}packages/ew-solid-charts/src/index.ts` },
        { find: /^ew-solid-bits\/styles\.css$/, replacement: `${repoRoot}packages/ew-solid-bits/src/bits.css` },
        { find: /^ew-solid-bits$/, replacement: `${repoRoot}packages/ew-solid-bits/src/index.ts` },
        { find: /^ew-solid-pro\/styles\.css$/, replacement: `${repoRoot}packages/pro-components/src/pro.css` },
        { find: /^ew-solid-pro$/, replacement: `${repoRoot}packages/pro-components/src/index.ts` },
      ],
    },
    server: {
      // 组件数据与组件库源码都在 docs-press 之外，dev 需要放行整个仓库
      // Component data and library sources live outside docs-press, so allow the whole repo in dev
      fs: { allow: [repoRoot] },
    },
  },
  componentDocs: {
    // 直接指向现有文档站的组件数据，不复制代码，也不做软链
    // Point at the existing docs data directly: no copies, no symlinks
    dataDir: '../docs/data',
    routePrefix: '/components/',
    // 侧栏按条目分组收成子分类，键的顺序即展示顺序：先基础包，再扩展包
    // The sidebar folds entries into sub-categories; key order is the display order, base
    // package first and the extension packages after it
    groups: {
      basic: { zh: '基础', en: 'Basic' },
      layout: { zh: '布局', en: 'Layout' },
      form: { zh: '表单', en: 'Form' },
      data: { zh: '数据展示', en: 'Data' },
      feedback: { zh: '反馈', en: 'Feedback' },
      ai: { zh: 'AI 对话', en: 'AI' },
      media: { zh: '媒体', en: 'Media' },
      charts: { zh: '图表', en: 'Charts' },
      bits: { zh: '动效', en: 'Bits' },
      pro: { zh: '高级组件', en: 'Pro' },
    },
  },
  // ew-message 的 ESM 产物是 .js 且没有 type: module，SSG 时被当成 CJS 加载会直接报错，
  // 必须交给 Vite 打包而不是 external
  // ew-message ships ESM as .js without "type": "module"; externalized SSG would load it as CJS
  ssr: {
    noExternal: ['ew-message'],
  },
  locales: {
    root: { label: 'English', lang: 'en', dir: 'en' },
    zh: {
      label: '简体中文',
      lang: 'zh-CN',
      dir: 'zh',
      base: '/zh/',
      themeConfig: {
        nav: [
          { text: '指南', link: '/guide/overview' },
          { text: '组件', link: '/components' },
          { text: 'Playground', link: '/playground' },
          { text: 'AI 对话', link: '/chat' },
          { text: '博客', link: '/blog' },
          { text: '更新日志', link: '/changelog' },
        ],
        sidebar: {
          '/guide/': [
            {
              text: '指南',
              items: [
                { text: '介绍', link: '/guide/overview' },
                { text: '文档框架 ew-solid-press', link: '/guide/press' },
                { text: '主题', link: '/guide/theme' },
                { text: 'JSON Schema 表单', link: '/guide/json-schema-form' },
                { text: '后台方案', link: '/guide/admin' },
                { text: 'CLI 脚手架', link: '/guide/cli' },
                { text: 'Headless 无头逻辑', link: '/guide/headless' },
                { text: '国际化', link: '/guide/i18n' },
                { text: 'AI 最佳实践', link: '/guide/ai-best-practices' },
              ],
            },
            {
              text: '工具',
              items: [
                { text: 'Playground', link: '/playground' },
                { text: 'AI 在线对话', link: '/chat' },
                { text: '设计变量', link: '/variables' },
                { text: '使用案例', link: '/use-cases' },
              ],
            },
            {
              text: '试点',
              items: [{ text: '试点说明', link: '/guide/pilot' }],
            },
          ],
          '/components/': 'auto',
          '/blog': 'auto',
          '/changelog': [{ text: '更新日志', items: [{ text: '更新日志', link: '/changelog' }] }],
        },
      },
    },
  },
  themeConfig: {
    nav: [
      { text: 'Guide', link: '/guide/overview' },
      { text: 'Components', link: '/components' },
      { text: 'Playground', link: '/playground' },
      { text: 'AI chat', link: '/chat' },
      { text: 'Blog', link: '/blog' },
      { text: 'Changelog', link: '/changelog' },
    ],
    sidebar: {
      '/guide/': [
        {
          text: 'Guide',
          items: [
            { text: 'Introduction', link: '/guide/overview' },
            { text: 'Docs framework ew-solid-press', link: '/guide/press' },
            { text: 'Themes', link: '/guide/theme' },
            { text: 'JSON Schema Form', link: '/guide/json-schema-form' },
            { text: 'Admin', link: '/guide/admin' },
            { text: 'CLI scaffold', link: '/guide/cli' },
            { text: 'Headless', link: '/guide/headless' },
            { text: 'Internationalization', link: '/guide/i18n' },
            { text: 'AI best practices', link: '/guide/ai-best-practices' },
          ],
        },
        {
          text: 'Tools',
          items: [
            { text: 'Playground', link: '/playground' },
            { text: 'AI chat', link: '/chat' },
            { text: 'Design variables', link: '/variables' },
            { text: 'Use cases', link: '/use-cases' },
          ],
        },
        {
          text: 'Pilot',
          items: [{ text: 'What this pilot checks', link: '/guide/pilot' }],
        },
      ],
      '/components/': 'auto',
      '/blog': 'auto',
      '/changelog': [{ text: 'Changelog', items: [{ text: 'Changelog', link: '/changelog' }] }],
    },
    search: {},
    // 满足条件后弹一次 Star 引导，关闭后冷却两周 / One star prompt per visitor, snoozed for two weeks
    starPrompt: { repo: 'ew-solid-ui/ew-solid-ui', goal: 100 },
    footer: {
      message: 'MIT License',
      copyright: '© eveningwater',
      links: [
        { text: 'ew-solid-ui', link: 'https://ew-solid-ui.github.io/ew-solid-ui/' },
        { text: 'GitHub', link: 'https://github.com/ew-solid-ui/ew-solid-ui' },
      ],
    },
  },
})