import type { LocalizedLabel, RouteRecord, SidebarItem, ThemeConfig } from '../types'
import { normalizePath } from './router'

/** 路径段转标题：getting-started -> Getting Started */
export const titleCaseSegment = (value: string): string =>
  value
    .split(/[-_]/)
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')

/** 相对语言前缀的路径，用于匹配 themeConfig.sidebar 的 key */
export const relativeToLocale = (path: string, localeBase: string): string => {
  const base = normalizePath(localeBase)
  if (base === '/') return path
  // 语言首页的路径是不带尾斜杠的 /zh，需要与 /zh/guide 一起处理
  if (path !== base && !path.startsWith(`${base}/`)) return path
  return normalizePath(path.slice(base.length)) || '/'
}

/** 把侧栏条目按展示顺序拍平成链接列表，忽略分组标题 */
const flattenLinks = (items: SidebarItem[], result: string[] = []): string[] => {
  for (const item of items) {
    if (item.link?.startsWith('/')) result.push(item.link)
    if (item.items?.length) flattenLinks(item.items, result)
  }
  return result
}

/** 把侧栏里的语言内链接补全前缀，与路由路径对齐 */
const absoluteLink = (link: string, localeBase: string): string => {
  const base = normalizePath(localeBase)
  const normalized = normalizePath(link)
  if (base === '/' || normalized === base || normalized.startsWith(`${base}/`)) return normalized
  return normalizePath(`${base}${normalized}`)
}

export interface DocSiblings {
  prev?: RouteRecord
  next?: RouteRecord
}

export interface PrevNextOptions {
  /** 组件分组名与顺序，'auto' 侧栏的组件页按它排序 / Component group labels and their order */
  groups?: Record<string, LocalizedLabel>
  /** 当前语言，用于从 groups 里取文案 / Current language, used to pick the group label */
  lang?: string
}

/**
 * 计算上一页/下一页：
 * 优先使用当前 sidebar 分组的配置顺序；侧栏是 'auto' 或没配时按侧栏自己的生成顺序
 * （组件页按分组声明顺序、组内按条目 id），保证翻页顺序与侧栏一致。
 * Resolve the previous/next page: the sidebar's configured order wins, and an 'auto' (or missing)
 * sidebar falls back to the order the sidebar itself generates — component pages follow the
 * declared group order and then the entry id — so paging always matches the sidebar.
 */
export const resolvePrevNext = (
  themeConfig: ThemeConfig,
  routes: RouteRecord[],
  route: RouteRecord,
  localeBase: string,
  options: PrevNextOptions = {},
): DocSiblings => {
  // 组件页与文档页共用一套翻页，否则 layout: 'component' 的页面永远拿不到兄弟页
  // Component and doc pages share the pager; filtering on 'doc' alone left layout: 'component'
  // pages without any siblings
  const siblings = routes.filter(
    item => item.locale === route.locale && (item.layout === 'doc' || item.layout === 'component'),
  )
  const byPath = new Map(siblings.map(item => [normalizePath(item.path), item]))
  const current = normalizePath(route.path)

  const configured = themeConfig.sidebar ?? {}
  const relative = relativeToLocale(route.path, localeBase)
  const key = Object.keys(configured)
    .sort((a, b) => b.length - a.length)
    .find(
      item =>
        relative.startsWith(item.replace(/\/+$/, '') + '/') ||
        relative === item.replace(/\/+$/, ''),
    )
  const value = key ? configured[key] : undefined

  let order = [...byPath.keys()]
  if (Array.isArray(value)) {
    const listed = flattenLinks(value)
      .map(link => absoluteLink(link, localeBase))
      .filter(path => byPath.has(path))
    // 只有当前页面也在该分组里时才采用侧栏顺序，避免跨分组时丢失翻页
    if (listed.includes(current)) order = listed
  } else {
    // 侧栏会自己生成，翻页就跟着同一份结果走；自动链接已是站内绝对路径，不用再补语言前缀
    // The sidebar generates its own items, so paging reuses that exact order; auto links are
    // already site-absolute, so they need no locale prefix
    const generated = flattenLinks(
      buildAutoSidebar({
        routes,
        locale: route.locale,
        localeBase,
        scope: key ?? '',
        groups: options.groups,
        lang: options.lang ?? route.locale,
      }),
    )
      .map(link => normalizePath(link))
      .filter(path => byPath.has(path))
    if (generated.includes(current)) order = generated
  }

  const index = order.indexOf(current)
  return {
    prev: index > 0 ? byPath.get(order[index - 1]) : undefined,
    next: index >= 0 ? byPath.get(order[index + 1]) : undefined,
  }
}

/**
 * 找出覆盖当前路径的 sidebar key（最长前缀优先），没配侧栏时返回 undefined。
 * 路由层用它决定 page 布局要不要给侧栏留列宽，主题侧栏也用它取对应的条目。
 * Finds the sidebar key covering the current path (longest prefix wins) or undefined when no
 * key matches. The router uses it to decide whether a page layout gets a sidebar column, and
 * the theme sidebar uses it to pick the matching items.
 */
export const matchSidebarKey = (
  sidebar: NonNullable<ThemeConfig['sidebar']>,
  relativePath: string,
): string | undefined =>
  Object.keys(sidebar)
    .sort((a, b) => b.length - a.length)
    .find(key => {
      const prefix = key.replace(/\/+$/, '')
      return relativePath === prefix || relativePath.startsWith(`${prefix}/`)
    })

export interface AutoSidebarOptions {
  routes: RouteRecord[]
  /** 当前语言 key，对应 RouteRecord.locale */
  locale: string
  /** 当前语言的路径前缀，例如 /zh/ */
  localeBase: string
  /** 当前 sidebar key 覆盖的相对路径，例如 /components/ */
  scope?: string
  /** 组件分组名，键为条目里的 group id */
  groups?: Record<string, LocalizedLabel>
  /** 当前语言（zh-CN 等），用于从 groups 里取对应文案 */
  lang?: string
}

/**
 * 生成 sidebar: 'auto' 的条目：
 * 组件页按条目里的 group 收成子分类（组名与顺序来自 componentDocs.groups），
 * 其它页面仍按路径第一段分组，保持文档章节的原有行为。
 * Builds the `sidebar: 'auto'` items: component pages are folded into sub-categories by their
 * entry `group` (labels and order come from componentDocs.groups), while other pages keep the
 * original first-path-segment grouping for doc chapters.
 */
export const buildAutoSidebar = (options: AutoSidebarOptions): SidebarItem[] => {
  const scope = options.scope ? normalizePath(options.scope) : ''
  const labels = options.groups ?? {}
  const zh = (options.lang ?? options.locale).toLowerCase().startsWith('zh')
  const componentRoutes: RouteRecord[] = []
  const pagesBySegment = new Map<string, SidebarItem[]>()

  for (const route of options.routes) {
    if (route.locale !== options.locale) continue
    const relative = relativeToLocale(route.path, options.localeBase)
    if (relative === '/') continue
    // 只聚合当前 sidebar key 覆盖的路由，避免把其它章节混进来
    if (scope && relative !== scope && !relative.startsWith(`${scope}/`)) continue
    // 章节根上的 page 页面（组件总览、博客列表）是这一区的索引，不在自己的侧栏里再列一次
    // A page route at the scope root (component overview, blog list) indexes the section, so it
    // should not appear inside its own sidebar
    if (scope && relative === scope && route.layout === 'page') continue
    if (route.group) {
      componentRoutes.push(route)
      continue
    }
    const segment = relative.split('/').filter(Boolean)[0]
    const list = pagesBySegment.get(segment) ?? []
    list.push({ text: route.title ?? titleCaseSegment(segment), link: route.path })
    pagesBySegment.set(segment, list)
  }

  const result: SidebarItem[] = []
  if (componentRoutes.length) {
    const ids = [...new Set(componentRoutes.map(route => route.group as string))]
    // 配置里声明过的分组在前并保持声明顺序，没声明的按 id 排在后面
    // Declared groups come first in config order; undeclared ones follow sorted by id
    const ordered = [
      ...Object.keys(labels).filter(id => ids.includes(id)),
      ...ids.filter(id => !Object.prototype.hasOwnProperty.call(labels, id)).sort((a, b) => a.localeCompare(b)),
    ]
    for (const id of ordered) {
      // 组内按条目 id 排序：中英文站顺序一致，也不受本地化标题的排序规则影响
      // Items sort by entry id so both locales share one order regardless of title collation
      const items = componentRoutes
        .filter(route => route.group === id)
        .sort((a, b) => (a.id ?? '').localeCompare(b.id ?? ''))
        .map(route => ({ text: route.title ?? route.id ?? '', link: route.path }))
      const label = labels[id]
      const text = (zh ? (label?.zh ?? label?.en) : (label?.en ?? label?.zh)) ?? titleCaseSegment(id)
      result.push({ text, items })
    }
  }

  for (const [segment, items] of pagesBySegment) {
    result.push({ text: titleCaseSegment(segment), items })
  }
  return result
}