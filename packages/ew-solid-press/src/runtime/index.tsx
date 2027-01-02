/// <reference path="../../types/virtual.d.ts" />
// 消费方直接编译 src/runtime 的 TS 源码，虚拟模块的 ambient 声明必须能被带进来，
// 否则 virtual:ew-solid-press/* 在外部项目里一律 TS2307
// Consumers compile these sources directly, so the ambient declarations for the virtual
// modules must travel with them; otherwise every virtual import fails with TS2307 outside.
import { Show, createEffect, createMemo, createSignal, onCleanup, onMount } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import type { DocsPageModule, RouteRecord, RuntimeConfig } from '../types'
import type { DocsTheme } from '../theme'
import { DocsProvider } from './context'
import { resolveThemeConfig } from './config'
import { createTranslator } from './i18n'
import { matchRoute, normalizePath, stripBase } from './router'
import { matchSidebarKey, relativeToLocale } from './nav'
import { resolveComponentToc, resolveDocEntries } from './component-data'
import { PageMetaProvider, type PageMetaData, type SetPageMeta } from './meta'

export interface AppProps {
  config: RuntimeConfig
  routes: RouteRecord[]
  /** 主题包导出的组件集合，由虚拟模块 virtual:ew-solid-press/theme 注入 */
  theme: DocsTheme
  initial: { route: RouteRecord | null; mod: DocsPageModule | null; path: string }
  /** SSG 阶段用于收集页面 head */
  onPageMeta?: SetPageMeta
}

interface View {
  route: RouteRecord | null
  mod: DocsPageModule | null
  path: string
}

const loadView = async (path: string, routes: RouteRecord[]): Promise<View> => {
  const route = matchRoute(routes, path) ?? null
  const mod = route?.load ? ((await route.load()) as DocsPageModule) : null
  return { route, mod, path }
}

export const App = (props: AppProps) => {
  const [view, setView] = createSignal<View>(props.initial)
  const [searchOpen, setSearchOpen] = createSignal(false)
  const [pageMeta, setPageMeta] = createSignal<PageMetaData>({
    title: props.config.title,
    description: props.config.description,
  })

  const updatePageMeta = (next: PageMetaData): void => {
    setPageMeta(previous =>
      previous.title === next.title && previous.description === next.description ? previous : next,
    )
    props.onPageMeta?.(next)
  }

  createEffect(() => {
    if (typeof document === 'undefined') return
    const value = pageMeta()
    document.title = value.title
    if (!value.description) return
    let tag = document.head.querySelector('meta[name="description"]')
    if (!tag) {
      tag = document.createElement('meta')
      tag.setAttribute('name', 'description')
      document.head.appendChild(tag)
    }
    tag.setAttribute('content', value.description)
  })

  const localeOf = (route: RouteRecord | null) =>
    props.config.locales.find(locale => locale.key === route?.locale) ?? props.config.locales[0]

  const lang = () => localeOf(view().route).lang
  const localeBase = () => localeOf(view().route).base
  const themeConfig = createMemo(() => resolveThemeConfig(props.config, view().route?.locale))
  const t = () => createTranslator(lang())

  // SPA 切换语言后同步 <html lang>，与预渲染输出保持一致
  createEffect(() => {
    if (typeof document === 'undefined') return
    document.documentElement.lang = lang()
  })

  const scrollToHash = (hash: string, tries = 20): void => {
    if (!hash) {
      window.scrollTo({ top: 0 })
      return
    }
    const target = document.getElementById(decodeURIComponent(hash.slice(1)))
    if (target) {
      // 预渲染站点在 SPA 切换后会替换正文节点，平滑滚动会被打断，这里直接定位
      target.scrollIntoView({ block: 'start' })
      return
    }
    // SPA 切换后页面内容可能还没挂载，等几帧再试
    if (tries > 0) window.setTimeout(() => scrollToHash(hash, tries - 1), 50)
  }

  const navigate = async (href: string): Promise<void> => {
    if (!href || href.startsWith('#')) return
    const url = new URL(href, location.href)
    if (url.origin !== location.origin) return
    const path = normalizePath(stripBase(url.pathname, props.config.base))
    if (path === view().path && !url.hash) return
    history.pushState({}, '', url.pathname + url.search + url.hash)
    setView(await loadView(path, props.routes))
    scrollToHash(url.hash)
  }

  onMount(() => {
    // 直接访问带 #锚点 的地址时，等首屏渲染后再定位
    scrollToHash(location.hash)
    const onClick = (event: MouseEvent): void => {
      if (event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const anchor = (event.target as HTMLElement | null)?.closest?.('a')
      if (!anchor) return
      const href = anchor.getAttribute('href')
      if (!href || href.startsWith('#')) return
      if (anchor.target === '_blank' || anchor.hasAttribute('download')) return
      const url = new URL(anchor.href, location.href)
      if (url.origin !== location.origin) return
      const path = normalizePath(stripBase(url.pathname, props.config.base))
      // 站内静态目录或文件（主题预览、附件等）不在路由表里，交给浏览器整页跳转
      // Static folders/files outside the route table (theme previews, assets) get a full page load.
      if (!matchRoute(props.routes, path)) return
      if (path === view().path && url.hash) return
      event.preventDefault()
      void navigate(url.pathname + url.search + url.hash)
    }

    const onPopState = (): void => {
      const path = normalizePath(stripBase(location.pathname, props.config.base))
      void loadView(path, props.routes).then(next => {
        setView(next)
        scrollToHash(location.hash)
      })
    }

    const onKeydown = (event: KeyboardEvent): void => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
      }
    }

    window.addEventListener('click', onClick)
    window.addEventListener('popstate', onPopState)
    window.addEventListener('keydown', onKeydown)
    onCleanup(() => {
      window.removeEventListener('click', onClick)
      window.removeEventListener('popstate', onPopState)
      window.removeEventListener('keydown', onKeydown)
    })
  })

  // 404 也走 page 布局：没有路由时不该给侧栏和大纲留列宽
  const layout = () => view().route?.layout ?? 'page'

  // page 布局默认不留侧栏，但只要 sidebar 配置覆盖了当前路径就照常显示：
  // 组件总览这类整页列表需要侧栏当索引用。
  // Page layouts get no sidebar by default, but a matching sidebar key brings it back: whole-page
  // lists such as the component overview use the sidebar as their index.
  const showSidebar = () => {
    // 没有匹配到路由就是 404，旧站不显示侧栏，这里也不能只靠路径前缀命中
    // Without a matched route this is a 404 page: no sidebar, whatever the path prefix says.
    if (!view().route) return false
    const current = layout()
    if (current === 'home') return false
    if (current !== 'page') return true
    return Boolean(
      matchSidebarKey(
        themeConfig().sidebar ?? {},
        relativeToLocale(view().path, localeBase()),
      ),
    )
  }

  // 组件页的目录不在 markdown 模块上，由条目数据推导出来。这样 SSR 阶段就有目录，
  // 预渲染与 hydration 的列数一致，不会出现先两列后三列、正文宽度跳一下的问题。
  // Component pages carry no outline on their markdown module, so it is derived from the entry
  // data. SSR therefore knows the outline up front and the prerendered column count matches
  // hydration instead of jumping from two columns to three.
  const toc = createMemo(() => {
    const current = view()
    // themeConfig.outline 为 false 时目录整体关闭，组件页也不能凭条目数据再生成一份，
    // 否则关掉目录的站点仍会留出一列右栏把正文挤窄
    // With outline: false the outline is off site-wide, so component pages must not derive one
    // from their entry data either — otherwise the right column stays and squeezes the prose
    if (themeConfig().outline === false) return undefined
    if (current.route?.layout !== 'component') return current.mod?.toc
    if (!current.mod) return undefined
    return resolveComponentToc(
      resolveDocEntries(current.mod),
      current.route.id,
      lang(),
      props.config.componentDocs.propsTable,
    )
  })

  return (
    <DocsProvider
      value={{
        config: props.config,
        routes: props.routes,
        // 用 getter 保持响应式：SPA 导航后语言、路径与翻译都需要跟着 view 更新
        get route() {
          return view().route
        },
        get currentPath() {
          return view().path
        },
        get lang() {
          return lang()
        },
        get localeBase() {
          return localeBase()
        },
        get themeConfig() {
          return themeConfig()
        },
        get t() {
          return t()
        },
        navigate: href => void navigate(href),
        openSearch: () => setSearchOpen(true),
      }}
    >
      <PageMetaProvider onChange={updatePageMeta}>
        <Dynamic
          component={props.theme.Layout}
          toc={toc()}
          showSidebar={showSidebar()}
          showAside={layout() === 'doc' || layout() === 'component'}
          searchOpen={searchOpen()}
          onOpenSearch={() => setSearchOpen(true)}
          onCloseSearch={() => setSearchOpen(false)}
        >
          <Show when={view().route} fallback={<Dynamic component={props.theme.NotFound} />}>
            {route => (
              <Show when={view().mod}>
                {mod => (
                  <>
                    <Show when={route().layout === 'home'}>
                      <Dynamic component={props.theme.Home} route={route()} mod={mod()} />
                    </Show>
                    <Show when={route().layout === 'component'}>
                      <Dynamic component={props.theme.ComponentPage} route={route()} mod={mod()} />
                    </Show>
                    <Show when={route().layout === 'page'}>
                      <Dynamic component={props.theme.PageLayout} route={route()} mod={mod()} />
                    </Show>
                    <Show when={route().layout === 'doc'}>
                      <Dynamic component={props.theme.DocPage} route={route()} mod={mod()} />
                    </Show>
                  </>
                )}
              </Show>
            )}
          </Show>
        </Dynamic>
      </PageMetaProvider>
    </DocsProvider>
  )
}

export { Demo } from './demo'
export { ClientOnly } from './client-only'
export { DocsProvider, useDocs, useDocsOptional } from './context'
export { demoAnchor, resolveComponentToc, resolveDocEntries } from './component-data'
export { CodeCopyButton, CodeSource, HighlightedCode, resolveCodeBlockOptions } from './code-block'
export { getCodeHighlighter, setCodeHighlighter } from './highlight'
export type { CodeSourceProps, HighlightedCodeProps, ResolvedCodeBlockOptions } from './code-block'
export type { CodeHighlighter } from './highlight'
export { withBase, alternateLocalePath, localeLink, matchRoute, normalizePath, stripBase } from './router'
export { resolveThemeConfig } from './config'
export {
  resolvePrevNext,
  relativeToLocale,
  buildAutoSidebar,
  titleCaseSegment,
  matchSidebarKey,
} from './nav'
export { PageMeta } from './meta'
export { DocContent } from './doc-content'
export { isZh, createTranslator, pickLocalized } from './i18n'
export type { DocsTheme, DocsLayoutProps, DocsPageProps } from '../theme'
export type { DocsContextValue } from './context'
export type { PageMetaData } from './meta'
export type {
  CodeBlockConfig,
  CodeBlockOptions,
  DocBlock,
  DocDemo,
  DocEntry,
  DocsPageModule,
  Localized,
  PropRow,
  RouteRecord,
  RuntimeConfig,
  SearchDoc,
  SidebarItem,
  TocItem,
} from '../types'
export type { AppProps as DocsAppProps }