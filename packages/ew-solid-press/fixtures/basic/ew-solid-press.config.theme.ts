import { fileURLToPath } from 'node:url'
import { createContentPlugin, defineDocsConfig } from 'ew-solid-press'

const repoRoot = fileURLToPath(new URL('../../../../', import.meta.url))
const themeSrc = fileURLToPath(new URL('../../../ew-solid-press-theme/ew-solid-ui/src/', import.meta.url))

/** 页脚友情链接：与 ew-solid-ui 文档站保持一致，并指向组件库官网 */
const FRIEND_LINKS = [
  { text: 'ew-solid-ui', link: 'https://ew-solid-ui.github.io/ew-solid-ui/' },
  { text: 'ew-color-picker', link: 'https://eveningwater.github.io/ew-color-picker/' },
  { text: 'ew-audio-player', link: 'https://www.npmjs.com/package/ew-audio-player' },
  { text: 'ew-video-player-pro', link: 'https://www.npmjs.com/package/ew-video-player-pro' },
  { text: 'ew-viewer', link: 'https://github.com/eveningwater/ew-viewer' },
  { text: 'ew-message', link: 'https://eveningwater.github.io/ew-message/' },
  { text: 'ew-responsive-store', link: 'https://eveningwater.github.io/ew-responsive-store/' },
]

/** 公式样式走 katex 官方 CDN，各主题演示站共用 */
export const KATEX_CSS =
  '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.47/dist/katex.min.css">'

/**
 * 与默认配置内容一致，只把主题换成 ew-solid-ui 主题包，
 * 用于本地验证主题包的构建与交互。
 * Same content as the default config, but with the ew-solid-ui theme package,
 * used to verify the theme build and interactions locally.
 */
export default defineDocsConfig({
  title: 'ew-solid-press',
  description: 'Static documentation framework for Solid.js',
  base: '/',
  srcDir: 'content',
  outDir: 'dist-theme',
  siteUrl: 'https://example.com/',
  // 只给 entry：主题入口自己先 import 组件库样式、再 import 主题样式。
  // 同时再传 css 会让框架把它排在 entry 之前，组件库样式反而落到主题之后，
  // 主题里同特异性的规则（如 .ew-doc-aside__title 的字号）就会被组件库覆盖。
  // Entry only: the theme entry imports the library styles first and the theme styles after.
  // Passing css as well makes the framework inject it before the entry, which reverses that
  // order and lets library rules win over same-specificity theme rules.
  theme: { entry: `${themeSrc}index.ts` },
  // 案例页的卡片样式只属于演示站，走 public 静态资源引入；公式需要开启 math
  head: ['<link rel="stylesheet" href="/demo.css">', KATEX_CSS],
  markdown: { math: true },
  // 演示站的正文链接同样需要按 base 补前缀，否则部署在子路径下会跳出站点
  plugins: [createContentPlugin()],
  // 直接消费组件库与框架运行时源码，SSR 构建时才能按服务端模式编译
  vite: {
    resolve: {
      alias: [
        {
          find: /^ew-solid-ui\/components\/button\.css$/,
          replacement: `${repoRoot}src/components/button/button.css`,
        },
        { find: /^ew-solid-ui\/styles\.css$/, replacement: `${repoRoot}src/styles/index.css` },
        { find: /^ew-solid-ui$/, replacement: `${repoRoot}src/index.ts` },
        {
          find: /^ew-solid-press\/runtime$/,
          replacement: `${repoRoot}packages/ew-solid-press/src/runtime/index.tsx`,
        },
      ],
    },
  },
  locales: {
    root: { label: 'English', lang: 'en', dir: 'en' },
    zh: {
      label: '简体中文',
      lang: 'zh-CN',
      dir: 'zh',
      base: '/zh/',
      // 语言内主题配置：站内链接会自动补上 /zh 前缀
      themeConfig: {
        nav: [
          {
            text: '指南',
            items: [
              { text: '开始使用', link: '/guide/getting-started' },
              { text: '配置', link: '/guide/configuration' },
              { text: '编写内容', link: '/guide/writing' },
            ],
          },
          { text: '案例', link: '/guide/showcase' },
          { text: '演示', link: '/components/button' },
        ],
        sidebar: {
          '/guide/': [
            {
              text: '指南',
              items: [
                { text: '快速开始', link: '/guide/getting-started' },
                { text: '配置参考', link: '/guide/configuration' },
                { text: '编写内容', link: '/guide/writing' },
                { text: '组件文档页', link: '/guide/component-pages' },
                { text: '主题', link: '/guide/theming' },
                { text: '插件', link: '/guide/plugins' },
                { text: '案例', link: '/guide/showcase' },
                { text: '更新日志', link: '/guide/changelog' },
              ],
            },
          ],
          '/components/': 'auto',
        },
        footer: { message: 'MIT 许可', copyright: '© eveningwater', links: FRIEND_LINKS },
      },
    },
  },
  themeConfig: {
    // ew-solid-ui 的深色主题 id
    darkTheme: 'ink',
    nav: [
      {
        text: 'Guide',
        items: [
          { text: 'Getting started', link: '/guide/getting-started' },
          { text: 'Configuration', link: '/guide/configuration' },
          { text: 'Writing content', link: '/guide/writing' },
        ],
      },
      { text: 'Showcase', link: '/guide/showcase' },
      { text: 'Demo', link: '/components/button' },
    ],
    sidebar: {
      '/guide/': [
        {
          text: 'Guide',
          items: [
            { text: 'Getting started', link: '/guide/getting-started' },
            { text: 'Configuration', link: '/guide/configuration' },
            { text: 'Writing content', link: '/guide/writing' },
            { text: 'Component pages', link: '/guide/component-pages' },
            { text: 'Theming', link: '/guide/theming' },
            { text: 'Plugins', link: '/guide/plugins' },
            { text: 'Showcase', link: '/guide/showcase' },
            { text: 'Changelog', link: '/guide/changelog' },
          ],
        },
      ],
      '/components/': 'auto',
    },
    footer: { message: 'MIT Licensed', copyright: '© eveningwater', links: FRIEND_LINKS },
    socialLinks: [{ icon: 'github', link: 'https://github.com/ew-solid-ui/ew-solid-ui' }],
  },
  componentDocs: {
    dataDir: 'data',
    demosDir: 'demos',
    routePrefix: '/components/',
  },
})