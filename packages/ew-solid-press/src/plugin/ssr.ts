import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build, createServer, preview as vitePreview } from 'vite'
import solid from 'vite-plugin-solid'
import { scanContent } from '../content'
import { installSsrStorage } from '../runtime/ssr-storage'
import type { ResolvedDocsConfig, RouteRecord, SearchDoc } from '../types'
import { createDocsPlugin } from './index'
import {
  absolutePageUrl,
  createPageHtml,
  pageAssetsFromManifest,
  resolveSiteUrl,
  type PageAssets,
} from './html'
import {
  applyConfigResolved,
  applyExtendRoutes,
  applyTransformHtml,
  runBuildEnd,
  runBuildStart,
} from './plugins'

/** 运行时以源码发布，由站点构建按 client / ssr 模式分别编译 */
const packageRoot = fileURLToPath(new URL('..', import.meta.url))

const clientEntry = (): string => join(packageRoot, 'src/runtime/entry-client.tsx')
const serverEntry = (): string => join(packageRoot, 'src/runtime/entry-server.tsx')

const outputFile = (outDir: string, path: string): string =>
  path === '/' ? join(outDir, 'index.html') : join(outDir, path.replace(/^\/+/, ''), 'index.html')

const readTitle = (head: string, fallback: string): string => {
  const match = head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  return match ? match[1].trim() : fallback
}

const writeSearchIndex = async (outDir: string, docs: SearchDoc[]): Promise<void> => {
  await writeFile(join(outDir, 'search-index.json'), JSON.stringify(docs), 'utf-8')
}

const writeSitemap = async (config: ResolvedDocsConfig, routes: RouteRecord[]): Promise<void> => {
  // siteUrl 缺失或不是绝对地址时跳过 sitemap，不阻断构建 / Skip when siteUrl is missing or not absolute
  if (!resolveSiteUrl(config.siteUrl)) return
  const urls = routes
    .map(route => `  <url><loc>${absolutePageUrl(config.siteUrl, config.base, route.path)}</loc></url>`)
    .join('\n')
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
  await writeFile(join(config.outDir, 'sitemap.xml'), xml, 'utf-8')
}

export interface BuildResult {
  routes: number
  outDir: string
  duration: number
}

/**
 * SSR 里没有 window，ew-responsive-store 会把「storage 不可用」当异常上报，然后回退到内存存储。
 * 这是预渲染的预期状态，逐页打出来会淹掉真实报错；这里只屏蔽这一条，其余日志照常输出。
 * 构建进程内一直生效，进程结束即消失。
 *
 * In SSR there is no window, so ew-responsive-store reports "storage unavailable" and falls back
 * to memory. That is expected while prerendering and would drown real errors; drop exactly that
 * line and keep the rest. It lasts for the build process only.
 */
const muteSsrStorageNotice = (): void => {
  const originalError = console.error
  // 该库的日志形如 console.error('[rds error]: (unavailable)', Error(...))，只匹配前缀
  // The library logs console.error('[rds error]: (unavailable)', Error(...)), so match the prefix
  const ssrStorageNotice = /^\[rds error\]: \(unavailable\)/
  console.error = (...args: unknown[]) => {
    const first = args[0]
    if (typeof first === 'string' && ssrStorageNotice.test(first)) {
      return
    }
    originalError(...(args as Parameters<typeof console.error>))
  }
}

/** 两阶段构建：客户端产物 + SSR 入口，再逐页预渲染成独立 HTML */
export const buildSite = async (config: ResolvedDocsConfig): Promise<BuildResult> => {
  const startedAt = Date.now()
  applyConfigResolved(config)
  await runBuildStart(config)
  const { routes: scanned, searchDocs } = scanContent(config)
  const routes = applyExtendRoutes(config, scanned)
  if (!routes.length) throw new Error('[ew-solid-press] 没有扫描到任何内容，请检查 srcDir 与 locales.dir')

  const ssrOut = join(config.root, '.ew-solid-press', 'server')

  await build({
    configFile: false,
    root: config.root,
    base: config.base,
    logLevel: 'info',
    plugins: [createDocsPlugin(config), solid({ ssr: true })],
    build: {
      outDir: config.outDir,
      emptyOutDir: true,
      manifest: true,
      target: 'es2020',
      rollupOptions: { input: { app: clientEntry() } },
    },
  })

  await build({
    configFile: false,
    root: config.root,
    base: config.base,
    logLevel: 'warn',
    plugins: [createDocsPlugin(config), solid({ ssr: true })],
    build: {
      ssr: serverEntry(),
      outDir: ssrOut,
      emptyOutDir: true,
      target: 'es2020',
      rollupOptions: {
        output: { format: 'esm', entryFileNames: 'server.mjs', chunkFileNames: 'chunks/[name]-[hash].mjs' },
      },
    },
  })

  const manifestFile = join(config.outDir, '.vite', 'manifest.json')
  const manifest = JSON.parse(await readFile(manifestFile, 'utf-8')) as Record<
    string,
    { file: string; css?: string[]; isEntry?: boolean; imports?: string[] }
  >
  const assets: PageAssets = pageAssetsFromManifest(config.base, manifest)

  // 不能用 ?t= 之类的时间戳做缓存刷新：分块里回引的是不带 query 的 ../server.mjs，
  // 加了 query 就会变成两份模块实例，Context 等单例状态被复制，useContext 直接失效。
  // Do not cache-bust with a query (e.g. ?t=): chunks re-import ../server.mjs without it, so a
  // timestamp yields a second module instance, duplicating singletons such as Context.
  // 必须在 import 服务端产物之前装好：外部依赖（如 ew-responsive-store）在模块顶层就会
  // 探测 localStorage，那时 bundle 里自带的兜底还没执行
  // Install before importing the server bundle: externals such as ew-responsive-store probe
  // localStorage at module scope, earlier than the bundle's own fallback
  installSsrStorage()
  muteSsrStorageNotice()
  const server = (await import(pathToFileURL(join(ssrOut, 'server.mjs')).href)) as {
    render: (path: string) => Promise<{ app: string; head: string; hydration: string }>
  }

  for (const route of routes) {
    // 预渲染出错时带上路径，否则只能看到组件内部抛的那句话
    // Include the path when prerendering fails; otherwise only the inner error shows up
    const { app, head, hydration } = await server.render(route.path).catch((error: unknown) => {
      throw new Error(`[ew-solid-press] 预渲染 ${route.path} 失败 / prerender failed: ${(error as Error).message}`)
    })
    const title = readTitle(head, route.title ? `${route.title} · ${config.title}` : config.title)
    const description =
      (route.meta?.description as string | undefined) || config.description || config.title
    const html = applyTransformHtml(
      config,
      createPageHtml({
        config,
        title,
        description,
        head,
        app,
        assets,
        path: route.path,
        lang: config.locales.find(locale => locale.key === route.locale)?.lang,
        hydration,
      }),
      route.path,
    )
    const file = outputFile(config.outDir, route.path)
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, html, 'utf-8')
  }

  const notFound = applyTransformHtml(
    config,
    createPageHtml({
      config,
      title: `404 · ${config.title}`,
      description: config.description,
      head: '',
      app: '',
      assets,
      path: '/404',
      empty: true,
    }),
    '/404',
  )
  await writeFile(join(config.outDir, '404.html'), notFound, 'utf-8')

  await writeSearchIndex(config.outDir, searchDocs)
  await writeSitemap(config, routes)
  await runBuildEnd(config, { outDir: config.outDir, routes: routes.length })

  return { routes: routes.length, outDir: config.outDir, duration: Date.now() - startedAt }
}

export const devSite = async (config: ResolvedDocsConfig, port?: number): Promise<void> => {
  applyConfigResolved(config)
  const server = await createServer({
    configFile: false,
    root: config.root,
    base: config.base,
    // 站点没有 index.html，由 docs 插件在导航请求时补 HTML 外壳
    // No index.html exists; the docs plugin serves the shell for navigation requests.
    appType: 'custom',
    logLevel: 'info',
    plugins: [createDocsPlugin(config), solid()],
    // 没有 index.html 可扫描，显式告诉 Vite 依赖预构建的入口
    optimizeDeps: { entries: [clientEntry()] },
    server: { port: port ?? 5173 },
  })
  await server.listen()
  server.printUrls()
}

export const previewSite = async (config: ResolvedDocsConfig, port?: number): Promise<void> => {
  const server = await vitePreview({
    configFile: false,
    root: config.root,
    base: config.base,
    build: { outDir: config.outDir },
    preview: { port: port ?? 4173 },
    plugins: [
      {
        name: 'ew-solid-press:preview-html-fallback',
        /**
         * 预渲染产物是 path/index.html，Vite 预览默认把未知路径回退到首页，
         * 深链会看到首页内容。这里先把无扩展名路径改写成目录下的 index.html。
         * Prerendered pages live at path/index.html; Vite preview otherwise falls back to the
         * home page for deep links, so rewrite extension-less paths to their index.html.
         */
        configurePreviewServer(preview) {
          preview.middlewares.use((req, _res, next) => {
            const pathname = (req.url ?? '/').split(/[?#]/)[0] || '/'
            if (/\.[a-z0-9]+$/i.test(pathname)) {
              next()
              return
            }
            req.url = `${pathname.replace(/\/+$/, '')}/index.html`
            next()
          })
        },
      },
    ],
  })
  server.printUrls()
}