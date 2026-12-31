import { readFileSync } from 'node:fs'
import { readFile, readdir } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'
import type { Plugin, ViteDevServer } from 'vite'
import { scanContent } from '../content'
import { toRuntimeConfig } from '../config/schema'
import type { DocsThemeRef, ResolvedDocsConfig, RouteRecord } from '../types'
import { compileMarkdown, highlightCode } from './markdown'
import { redirectBootstrap, themeBootstrap } from './html'
import { applyExtendRoutes } from './plugins'

const VIRTUAL_CONFIG = 'virtual:ew-solid-press/config'
const VIRTUAL_ROUTES = 'virtual:ew-solid-press/routes'
const VIRTUAL_DEMOS = 'virtual:ew-solid-press/demos'
const VIRTUAL_THEME = 'virtual:ew-solid-press/theme'
const VIRTUAL_CLIENT = 'virtual:ew-solid-press/client'
const RESOLVED_PREFIX = '\0ew-solid-press:'

const toImportPath = (file: string): string => file.replace(/\\/g, '/')

/** 内置默认主题以源码发布，运行时用绝对路径避开站点根目录的模块解析 */
const builtInTheme = (): DocsThemeRef => ({
  entry: fileURLToPath(new URL('../src/theme-default/index.ts', import.meta.url)),
  css: fileURLToPath(new URL('../src/theme-default/styles.css', import.meta.url)),
})

/** 客户端入口同样以源码发布，由 vite-plugin-solid 在开发期编译 */
const clientEntry = (): string => fileURLToPath(new URL('../src/runtime/entry-client.tsx', import.meta.url))

/**
 * 主题虚拟模块的源码：先求值主题入口、再注入 theme.css。
 * 入口自己会 import 组件库样式，主题样式必须排在它之后，否则同特异性的主题规则会被组件库
 * 规则覆盖（字号、间距会悄悄回退到库默认值）。
 * Theme virtual module source: evaluate the entry first, then inject `theme.css`. The entry imports
 * the library styles itself, and the theme sheet has to come last or same-specificity library rules
 * win over the theme.
 */
export const themeModuleSource = (theme: { entry: string; css?: string }): string =>
  [
    `export * from ${JSON.stringify(toImportPath(theme.entry))}`,
    theme.css ? `import ${JSON.stringify(toImportPath(theme.css))}` : '',
  ]
    .filter(Boolean)
    .join('\n')

/**
 * 开发期 HTML 外壳：站点根目录没有物理 index.html，导航请求由插件补一份。
 * 与构建产物保持同样的首屏脚本（主题、旧链接跳转、自定义 head）。
 * Dev HTML shell: sites have no index.html on disk, so navigation requests get one from the plugin.
 */
const createDevShell = (config: ResolvedDocsConfig): string => {
  const lang = config.locales[0]?.lang ?? 'en'
  return `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${config.title}</title>
    <script>${themeBootstrap(config.themeConfig.darkTheme ?? 'dark')}</script>
    <script>${redirectBootstrap(config)}</script>
    ${config.head.join('\n    ')}
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/@id/${VIRTUAL_CLIENT}"></script>
  </body>
</html>`
}

/** 从站点根目录解析主题包，保证用户项目安装的主题能被找到 */
const resolveFromRoot = (root: string, specifier: string): string =>
  createRequire(join(root, 'package.json')).resolve(specifier)

/**
 * 主题包的运行时依赖。主题以源码发布、直接从 node_modules 运行，Vite 不会预构建它们的依赖，
 * CJS 包（如 highlight.js）在浏览器里会缺少 default 导出；显式加入依赖预构建即可解决。
 * Theme packages run from source inside node_modules, so Vite never optimizes their dependencies.
 * Pre-bundling them keeps CJS packages such as highlight.js working in the browser.
 */
const themeRuntimeDeps = (config: ResolvedDocsConfig): string[] => {
  const theme = config.theme
  // 内置主题跟包一起安装，浏览器侧只用到 minisearch
  if (theme === 'default') return ['minisearch']
  if (typeof theme !== 'string') return []
  try {
    const file = resolveFromRoot(config.root, `${theme}/package.json`)
    const pkg = JSON.parse(readFileSync(file, 'utf-8')) as {
      dependencies?: Record<string, string>
    }
    // peerDependencies 由宿主应用提供，通常还会被 aliases 指到源码；把它们塞进预构建会让
    // esbuild 绕开 Solid 插件去编译 JSX（浏览器里报 "React is not defined"），也会复制单例，
    // 所以只预构建主题自己的 dependencies。
    // Peers are provided by the host app and are commonly aliased to sources. Pre-bundling them
    // makes esbuild compile JSX without the Solid plugin ("React is not defined") and duplicates
    // modules, so only the theme's own dependencies are included.
    return Object.keys(pkg.dependencies ?? {}).filter(
      name => name !== 'ew-solid-press' && name !== 'solid-js',
    )
  } catch {
    return []
  }
}

/** 主题解析：default 走内置主题，包名从站点解析，对象形态直接使用入口路径 */
const resolveTheme = (config: ResolvedDocsConfig): DocsThemeRef => {
  const theme = config.theme
  if (theme === 'default') return builtInTheme()
  if (typeof theme === 'string') {
    const entry = resolveFromRoot(config.root, theme)
    let css: string | undefined
    try {
      css = resolveFromRoot(config.root, `${theme}/theme.css`)
    } catch {
      // 主题把样式自行 import 进入口时允许不提供 theme.css
    }
    return { entry, css }
  }
  return {
    entry: isAbsolute(theme.entry) ? theme.entry : resolve(config.root, theme.entry),
    css: theme.css ? (isAbsolute(theme.css) ? theme.css : resolve(config.root, theme.css)) : undefined,
  }
}

const renderRoutesModule = (routes: RouteRecord[]): string => {
  const records = routes.map(route => {
    const fields = [
      `path: ${JSON.stringify(route.path)}`,
      `locale: ${JSON.stringify(route.locale)}`,
      `layout: ${JSON.stringify(route.layout)}`,
      `file: ${JSON.stringify(route.file)}`,
      `title: ${JSON.stringify(route.title ?? '')}`,
      route.id ? `id: ${JSON.stringify(route.id)}` : '',
      route.group ? `group: ${JSON.stringify(route.group)}` : '',
      `meta: ${JSON.stringify(route.meta ?? {})}`,
      `load: () => import(${JSON.stringify(toImportPath(route.file))})`,
    ].filter(Boolean)
    return `  { ${fields.join(', ')} }`
  })
  return `export default [\n${records.join(',\n')}\n]`
}

const renderDemosModule = (config: ResolvedDocsConfig): string => {
  const dir = `/${config.componentDocs.demosDir.replace(/^\/|\/$/g, '')}`
  return [
    `const modules = import.meta.glob(${JSON.stringify(`${dir}/**/*.tsx`)})`,
    `const sources = import.meta.glob(${JSON.stringify(`${dir}/**/*.tsx`)}, { query: '?raw', import: 'default', eager: true })`,
    `export const loadDemoModule = (name) => modules[${JSON.stringify(dir + '/')} + name + '.tsx']`,
    `export const demoSource = (name) => sources[${JSON.stringify(dir + '/')} + name + '.tsx'] ?? ''`,
  ].join('\n')
}

/** 递归收集示例目录下的 .tsx 文件 */
const collectDemoFiles = async (dir: string): Promise<string[]> => {
  const entries = await readdir(dir, { withFileTypes: true }).catch(() => [])
  const files: string[] = []
  for (const entry of entries) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) files.push(...(await collectDemoFiles(full)))
    else if (entry.name.endsWith('.tsx')) files.push(full)
  }
  return files
}

/** 示例源码在构建期预高亮，与 Markdown 代码块共用 shiki 配色 */
const renderDemoHighlights = async (config: ResolvedDocsConfig): Promise<string> => {
  const dir = join(config.root, config.componentDocs.demosDir)
  const theme = {
    light: config.markdown.theme?.light ?? 'github-light',
    dark: config.markdown.theme?.dark ?? 'github-dark',
  }
  const map: Record<string, string> = {}
  for (const file of await collectDemoFiles(dir)) {
    const name = relative(dir, file).split(sep).join('/').replace(/\.tsx$/, '')
    const source = await readFile(file, 'utf8')
    map[name] = await highlightCode(source.replace(/\n$/, ''), 'tsx', theme, true)
  }
  return [
    `const demoHtml = ${JSON.stringify(map)}`,
    `export const demoHighlighted = (name) => demoHtml[name] ?? ''`,
  ].join('\n')
}

const isInside = (file: string, dir: string): boolean => {
  const rel = relative(dir, file)
  return rel !== '' && !rel.startsWith('..') && !rel.startsWith(sep)
}

export interface DocsPluginOptions {
  /** 监听内容变化时附加的目录（组件数据目录等） */
  watchDirs?: string[]
}

/** Vite 插件：Markdown 转换、虚拟模块、开发期搜索索引与热更新 */
export const createDocsPlugin = (config: ResolvedDocsConfig, options: DocsPluginOptions = {}): Plugin => {
  let server: ViteDevServer | undefined
  const theme = resolveTheme(config)
  const contentDirs = [
    config.srcDir,
    resolve(config.root, config.componentDocs.dataDir),
    resolve(config.root, config.componentDocs.demosDir),
    ...(options.watchDirs ?? []),
  ]

  const invalidateVirtual = (moduleId: string): void => {
    if (!server) return
    const mod = server.moduleGraph.getModuleById(`${RESOLVED_PREFIX}${moduleId}`)
    if (mod) server.moduleGraph.invalidateModule(mod)
  }

  return {
    name: 'ew-solid-press',
    enforce: 'pre',

    config() {
      // 只设置站点级基础配置，构建产物的 outDir 由 CLI 的构建流程控制
      const userVite = config.vite as Record<string, unknown>
      const userSsr = (userVite.ssr ?? {}) as Record<string, unknown>
      const userSsrResolve = (userSsr.resolve ?? {}) as Record<string, unknown>
      // 站点页面与主题都用包名引入 runtime；若被外置，SSR 时会加载到另一份实例，
      // 报「useDocs must be used inside <DocsProvider>」。框架自身永远参与打包。
      // Pages and themes import the runtime by package name; externalising it gives SSR a
      // second module instance and breaks useDocs. Always bundle the framework itself.
      const noExternal = [
        'ew-solid-press',
        ...config.ssr.noExternal,
        ...((userSsr.noExternal as string[] | undefined) ?? []),
      ]
      const conditions = [
        ...config.ssr.conditions,
        ...((userSsrResolve.conditions as string[] | undefined) ?? []),
      ]
      // 只有配置了 SSR 相关项时才覆盖，避免影响 Vite 默认的依赖外置策略
      const ssr = noExternal.length || conditions.length
        ? {
            ...userSsr,
            ...(noExternal.length ? { noExternal } : {}),
            ...(conditions.length ? { resolve: { ...userSsrResolve, conditions } } : {}),
          }
        : userSsr
      // 主题依赖以源码运行在 node_modules 里，需要显式参与依赖预构建
      const themeDeps = themeRuntimeDeps(config)
      const userOptimize = (userVite.optimizeDeps ?? {}) as { include?: string[] }
      const optimizeDeps = themeDeps.length
        ? {
            ...userOptimize,
            include: [...new Set([...(userOptimize.include ?? []), ...themeDeps])],
          }
        : undefined

      return {
        base: config.base,
        publicDir: 'public',
        ...userVite,
        ...(Object.keys(ssr).length ? { ssr } : {}),
        ...(optimizeDeps ? { optimizeDeps } : {}),
      }
    },

    resolveId(id) {
      if (id === VIRTUAL_CONFIG) return `${RESOLVED_PREFIX}config`
      if (id === VIRTUAL_ROUTES) return `${RESOLVED_PREFIX}routes`
      if (id === VIRTUAL_DEMOS) return `${RESOLVED_PREFIX}demos`
      if (id === VIRTUAL_THEME) return `${RESOLVED_PREFIX}theme`
      // 开发期入口直接指向包内的源码，交给 Vite 编译
      if (id === VIRTUAL_CLIENT) return clientEntry()
      return null
    },

    async load(id) {
      if (id === `${RESOLVED_PREFIX}config`) {
        return `export default ${JSON.stringify(toRuntimeConfig(config))}`
      }
      if (id === `${RESOLVED_PREFIX}routes`) {
        const { routes } = scanContent(config)
        return renderRoutesModule(applyExtendRoutes(config, routes))
      }
      if (id === `${RESOLVED_PREFIX}demos`) {
        return [renderDemosModule(config), await renderDemoHighlights(config)].join('\n')
      }
      if (id === `${RESOLVED_PREFIX}theme`) {
        return themeModuleSource(theme)
      }
      return null
    },

    async transform(_code, id) {
      // 带查询串的请求（?raw / ?url）留给 Vite 自己处理，否则 Markdown 会被编译成页面模块，
      // 调用方拿不到字符串默认导出
      // Requests carrying a query (?raw / ?url) go back to Vite; otherwise the Markdown would be
      // compiled into a page module and the caller gets no string default export
      if (id.includes('?')) return null
      if (!id.endsWith('.md') || !isInside(id, config.srcDir)) return null
      const source = await readFile(id, 'utf-8')
      // frontmatter 只作为页面元信息，不参与 Markdown 渲染
      const compiled = await compileMarkdown(matter(source).content, config.markdown, {
        file: `/${relative(config.root, id).split(sep).join('/')}`,
        plugins: config.plugins,
      })
      return { code: compiled.code, map: null }
    },

    configureServer(devServer) {
      server = devServer
      devServer.middlewares.use(async (req, res, next) => {
        if (!req.url) return next()
        const url = req.url.split('?')[0]
        const target = `${config.base}search-index.json`.replace(/\/+/g, '/')
        if (url === target || url === '/search-index.json') {
          const { searchDocs } = scanContent(config)
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(JSON.stringify(searchDocs))
          return
        }
        // 站点没有物理 index.html：带 html 的导航请求补一份外壳，静态资源仍交给 Vite
        // Sites have no index.html on disk: serve a generated shell for navigations and let Vite
        // handle asset requests.
        if (req.method !== 'GET' || !(req.headers.accept ?? '').includes('text/html')) return next()
        if (/\.[^/]+$/.test(url)) return next()
        try {
          const html = await devServer.transformIndexHtml(url, createDevShell(config))
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(html)
        } catch (error) {
          next(error)
        }
      })
    },

    handleHotUpdate(ctx) {
      const changed = ctx.file
      if (!contentDirs.some(dir => isInside(changed, dir))) return
      invalidateVirtual('routes')
      invalidateVirtual('demos')
      ctx.server.ws.send({ type: 'full-reload' })
      return []
    },
  }
}