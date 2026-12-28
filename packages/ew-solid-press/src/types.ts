/** ew-solid-press 的公共类型定义，供配置、插件与运行时共用 */
import type { JSX } from 'solid-js'

export interface LocaleConfig {
  /** 展示在语言切换器里的名称 */
  label: string
  /** HTML lang 与内容语言，例如 en / zh-CN */
  lang: string
  /** 相对 srcDir 的内容目录，默认空字符串 */
  dir?: string
  /** 站点内语言前缀，默认根语言为 /，其余为 /<key>/ */
  base?: string
  /** 当前语言的主题配置，按字段覆盖顶层 themeConfig（nav、sidebar、footer 等） */
  themeConfig?: Partial<ThemeConfig>
}

export interface SidebarItem {
  text: string
  link?: string
  items?: SidebarItem[]
  collapsed?: boolean
}

export type SidebarConfig = Record<string, SidebarItem[] | 'auto'>

/** 顶部导航条目：没有 items 时渲染成链接，有 items 时渲染成可展开的分组 */
export interface NavItem {
  text: string
  link?: string
  items?: NavItem[]
  target?: string
  rel?: string
}

/** 图片预览配置：true / false，或传给 ew-viewer 的常用选项 */
export interface ImagePreviewOptions {
  /** 预览形态：'img' 按图片展示（默认），'bg' 作为背景铺满 / Preview mode: 'img' (default) or 'bg' */
  previewMode?: 'img' | 'bg'
  /** 正文全部图片可左右切换，默认 true / All content images can be switched, defaults to true */
  gallery?: boolean
  /** 点击遮罩关闭，默认 true / Close when the mask is clicked, defaults to true */
  closeOnMask?: boolean
  /** 预览层 z-index，默认交给 ew-viewer / Preview z-index, delegated to ew-viewer by default */
  zIndex?: number
  /** 显示缩放 / 旋转工具栏，默认 true / Show the zoom and rotate toolbar, defaults to true */
  toolbar?: boolean
  /** 滚轮缩放，默认 true / Zoom with the wheel, defaults to true */
  wheelZoom?: boolean
  /** 最小缩放比例 / Minimum zoom ratio */
  minScale?: number
  /** 最大缩放比例 / Maximum zoom ratio */
  maxScale?: number
}

export type ImagePreviewConfig = boolean | ImagePreviewOptions

/** 代码块增强选项：复制按钮的开关、文案与外观钩子 */
export interface CodeBlockOptions {
  /** 渲染复制按钮，默认 true / Render the copy button, defaults to true */
  copy?: boolean
  /** 按钮文案，默认取当前语言内置的 copy / copied / Button labels, defaulting to the localized copy / copied */
  labels?: { copy?: string; copied?: string }
  /** 复制成功后恢复文案的毫秒数，默认 1600 / Milliseconds before the label resets, defaults to 1600 */
  resetDelay?: number
  /** 追加到代码块容器的类名，便于主题或站点覆盖外观 / Extra class on the code block container */
  class?: string
  /**
   * 组件页源码高亮开关，默认 false。开启前需要先注册高亮器
   * （`setCodeHighlighter`），运行时本身不内置任何高亮依赖。
   * Enable source highlighting on component pages, off by default. Register a highlighter with
   * `setCodeHighlighter` first; the runtime ships no highlighter of its own.
   */
  highlight?: boolean
}

export type CodeBlockConfig = boolean | CodeBlockOptions

export interface ThemeConfig {
  logo?: string
  nav?: NavItem[]
  sidebar?: SidebarConfig
  outline?: false | { level?: [number, number]; label?: string }
  search?: false | { maxResults?: number }
  editLink?: { pattern: string; text?: string }
  lastUpdated?: boolean
  /**
   * 正文图片点击预览：true / false 或选项对象。默认开启，仅 ew-solid-ui 主题实现。
   * Click-to-preview for content images: true / false or an options object. On by default and
   * implemented by the ew-solid-ui theme only.
   */
  imagePreview?: ImagePreviewConfig
  /**
   * 代码块增强：默认开启卡片外观与复制按钮，传 false 关闭，或传选项对象。
   * Code block enhancement: card styling and a copy button are on by default; pass false
   * to disable or an options object to adjust it.
   */
  codeBlock?: CodeBlockConfig
  footer?: {
    message?: string
    copyright?: string
    /** 页脚友情链接，渲染在版权之后 */
    links?: { text: string; link: string }[]
  }
  /** 顶部导航右侧的社交图标，与 VitePress 一致 */
  socialLinks?: { icon: 'github' | 'x' | 'discord'; link: string }[]
  /**
   * 暗色模式写入 <html data-theme> 的取值，默认 dark。
   * 使用 ew-solid-ui 主题时设为 ink，即可复用组件库的深色令牌。
   * Value written to <html data-theme> in dark mode; defaults to dark.
   * Set it to ink when using the ew-solid-ui theme to reuse the library's dark tokens.
   */
  darkTheme?: string
  /**
   * Star 引导弹窗：配置仓库后，首次访问若干秒弹出一次 Star 提示，关闭后冷却两周。
   * Star prompt: once a repo is configured the prompt appears a few seconds into the first visit
   * and snoozes for two weeks after dismissal.
   */
  starPrompt?: {
    /** GitHub 仓库，形如 owner/name / GitHub repo as owner/name */
    repo: string
    /** 目标 Star 数，默认 100 / Star goal, defaults to 100 */
    goal?: number
  }
}

/** 主题包引用：entry 为主题组件入口，css 为主题样式入口 */
export interface DocsThemeRef {
  entry: string
  css?: string
}

/** 主题配置：default、包名，或显式的入口路径 */
export type DocsThemeOption = string | DocsThemeRef

export interface TocItem {
  id: string
  text: string
  level: number
}

/** Markdown 渲染块的序列化形态，由主题的 DocContent 统一渲染 */
export type DocBlock =
  | { type: 'html'; html: string }
  | { type: 'code'; html: string }
  | { type: 'demo'; name: string; title?: string; since?: string }

/** 主题需要消费的页面模块形态 */
export interface DocsPageModule {
  default?: import('solid-js').Component
  toc?: TocItem[]
  blocks?: DocBlock[]
  meta?: Record<string, unknown>
}

export interface MarkdownConfig {
  theme?: { light?: string; dark?: string }
  containers?: string[]
  lineNumbers?: boolean
  /** 开启 $...$ / $$...$$ 公式，需要安装可选 peer katex / Enable math; requires the optional katex peer */
  math?: boolean
}

/** 分组名：按语言取值，缺一侧时回退到另一侧 / Group label per locale, falling back to the other side */
export interface LocalizedLabel {
  zh?: string
  en?: string
}

export interface ComponentDocsConfig {
  /** 组件数据目录，相对站点根 */
  dataDir: string
  /** 示例目录，相对站点根 */
  demosDir: string
  /** 组件页路由前缀 */
  routePrefix: string
  /**
   * 分组名：键是条目里的 group id，顺序即侧栏分组的顺序。
   * Group labels keyed by the entry `group` id; the key order drives sidebar order.
   */
  groups: Record<string, LocalizedLabel>
  propsTable: boolean
  codeFromSource: boolean
  versionBadge: boolean
}

import type MarkdownIt from 'markdown-it'

/** 文档框架插件：在配置、Markdown、HTML 与构建生命周期上扩展 */
export interface DocsPlugin {
  name: string
  /** 执行顺序：pre 先于内置渲染，post 最后执行 */
  enforce?: 'pre' | 'post'
  /** 配置解析完成，可读取最终的 ResolvedDocsConfig */
  configResolved?(config: ResolvedDocsConfig): void
  /** 注册 markdown-it 插件或自定义规则 */
  markdownIt?(md: MarkdownIt): void
  /** 修改最终 HTML，例如注入脚本或 meta */
  transformHtml?(html: string, ctx: { path: string }): string
  /** 增删改路由，返回的数组会用于预渲染与客户端路由 */
  extendRoutes?(routes: RouteRecord[]): RouteRecord[]
  /** 构建开始时执行 */
  buildStart?(): void | Promise<void>
  /** 构建完成，可生成 RSS、复制额外产物 */
  buildEnd?(ctx: { outDir: string; routes: number }): void | Promise<void>
}

export interface DocsConfig {
  title: string
  description?: string
  base?: string
  /** 用于生成 sitemap，例如 https://example.com */
  siteUrl?: string
  srcDir?: string
  outDir?: string
  cleanUrls?: boolean
  locales?: Record<string, LocaleConfig>
  /** 主题：default（内置）、主题包名，或 { entry, css } 显式入口 */
  theme?: DocsThemeOption
  themeConfig?: ThemeConfig
  markdown?: MarkdownConfig
  componentDocs?: Partial<ComponentDocsConfig>
  /** public 之外需要原样输出的 HTML */
  extraHtml?: string[]
  /** 追加到 <head> 的原始标签 */
  head?: string[]
  /** 旧链接迁移映射：key 为 hash，value 为新路径 */
  redirects?: Record<string, string>
  /** 文档框架插件列表 */
  plugins?: DocsPlugin[]
  vite?: Record<string, unknown>
  /**
   * SSR 依赖处理：需要按服务端模式编译的包（例如提供 "ssr" 导出条件的组件库）。
   * SSR dependencies: packages that must be compiled in server mode, e.g. a
   * component library exposing an "ssr" export condition.
   */
  ssr?: {
    /** 不做 external，交给 Vite 打包的包名 */
    noExternal?: string[]
    /** 解析 exports 时额外启用的条件，例如 ew-solid-ui 的 "ssr" */
    conditions?: string[]
  }
}

export interface ResolvedLocale extends Required<Omit<LocaleConfig, 'base'>> {
  key: string
  base: string
  absDir: string
}

export interface ResolvedDocsConfig {
  root: string
  title: string
  description: string
  base: string
  siteUrl: string
  srcDir: string
  outDir: string
  cleanUrls: boolean
  locales: ResolvedLocale[]
  theme: DocsThemeOption
  themeConfig: ThemeConfig
  markdown: Required<MarkdownConfig>
  componentDocs: ComponentDocsConfig
  extraHtml: string[]
  head: string[]
  redirects: Record<string, string>
  plugins: DocsPlugin[]
  vite: Record<string, unknown>
  ssr: { noExternal: string[]; conditions: string[] }
}

export type PageLayout = 'home' | 'doc' | 'page' | 'component'

export interface RouteRecord {
  /** 站点内绝对路径，已含 base 之外的语言前缀，例如 /zh/guide/ */
  path: string
  locale: string
  layout: PageLayout
  /** 站点根相对路径，用于动态 import，例如 /content/en/guide/index.md */
  file: string
  /** 组件页的条目 id */
  id?: string
  /** 组件页的条目分组，侧栏用它生成子分类 / Entry group, used by the sidebar to build sub-categories */
  group?: string
  title?: string
  /** 前端路由与侧边栏使用的 frontmatter 快照 */
  meta?: Record<string, unknown>
  /** 动态加载页面模块（由虚拟路由模块注入） */
  load?: () => Promise<unknown>
}

export interface SearchDoc {
  id: string
  /** 页面路径，分节条目会带 #锚点 */
  path: string
  locale: string
  /** 小节标题；页面没有小节时就是页面标题 */
  title: string
  /** 面包屑：页面标题 > 小节标题 */
  titles?: string
  text: string
}

export interface ContentScan {
  routes: RouteRecord[]
  searchDocs: SearchDoc[]
}

/** 运行时注入的配置，必须是可 JSON 序列化的子集 */
export interface RuntimeConfig {
  title: string
  description: string
  base: string
  locales: {
    key: string
    label: string
    lang: string
    base: string
    themeConfig?: Partial<ThemeConfig>
  }[]
  themeConfig: ThemeConfig
  componentDocs: Pick<ComponentDocsConfig, 'routePrefix' | 'propsTable' | 'versionBadge' | 'groups'>
  redirects: Record<string, string>
}

export interface Localized {
  zh: string
  en: string
}

export interface PropRow {
  name: string
  type: string
  default?: string
  desc: Localized
}

export interface DocDemo {
  title: Localized
  desc?: Localized
  since?: string
  demo: () => JSX.Element
  code: string
}

/** 组件文档数据契约，兼容现有文档站的 DocEntry 形态 */
export interface DocEntry {
  id: string
  group?: string
  name: Localized | string
  desc?: Localized | string
  badge?: Localized | string
  code?: string
  demo?: () => JSX.Element
  demos?: DocDemo[]
  props?: PropRow[]
  more?: { href: string; label?: Localized | string }
}