import { describe, expect, it } from 'vitest'
import type { RouteRecord, ThemeConfig } from '../types'
import { buildAutoSidebar, matchSidebarKey, resolvePrevNext } from './nav'

const route = (path: string, locale = 'root'): RouteRecord => ({
  path,
  locale,
  layout: 'doc',
  file: `/content${path}.md`,
})

/** 扫描结果按路径字母序，和侧栏展示顺序无关 */
const routes = [
  route('/guide/component-pages'),
  route('/guide/configuration'),
  route('/guide/getting-started'),
  route('/guide/plugins'),
  route('/guide/theming'),
  route('/guide/writing'),
]

const themeConfig: ThemeConfig = {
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
        ],
      },
    ],
  },
}

describe('resolvePrevNext', () => {
  it('follows the sidebar order instead of the path order', () => {
    const start = resolvePrevNext(themeConfig, routes, routes[2], '/')
    expect(start.prev).toBeUndefined()
    expect(start.next?.path).toBe('/guide/configuration')

    const configuration = resolvePrevNext(themeConfig, routes, routes[1], '/')
    expect(configuration.prev?.path).toBe('/guide/getting-started')
    expect(configuration.next?.path).toBe('/guide/writing')

    const plugins = resolvePrevNext(themeConfig, routes, routes[3], '/')
    expect(plugins.prev?.path).toBe('/guide/theming')
    expect(plugins.next).toBeUndefined()
  })

  it('flattens nested sidebar groups', () => {
    const config: ThemeConfig = {
      sidebar: {
        '/guide/': [
          {
            text: '开始',
            items: [
              { text: '安装', link: '/guide/getting-started' },
              { text: '进阶', items: [{ text: '配置', link: '/guide/configuration' }] },
            ],
          },
        ],
      },
    }

    expect(resolvePrevNext(config, routes, routes[1], '/').prev?.path).toBe('/guide/getting-started')
  })

  it('resolves locale-prefixed and locale-relative links', () => {
    const localeRoutes = [
      route('/zh/guide/getting-started', 'zh'),
      route('/zh/guide/configuration', 'zh'),
      route('/zh/guide/plugins', 'zh'),
    ]
    const config: ThemeConfig = {
      sidebar: {
        '/guide/': [
          {
            text: '指南',
            items: [
              { text: '快速开始', link: '/zh/guide/getting-started' },
              { text: '配置参考', link: '/guide/configuration' },
              { text: '插件', link: '/zh/guide/plugins' },
            ],
          },
        ],
      },
    }

    expect(resolvePrevNext(config, localeRoutes, localeRoutes[1], '/zh/').next?.path).toBe(
      '/zh/guide/plugins',
    )
  })

  it('falls back to path order when the route is not in a sidebar group', () => {
    const result = resolvePrevNext({ sidebar: {} }, routes, routes[2], '/')
    expect(result.prev?.path).toBe('/guide/configuration')
    expect(result.next?.path).toBe('/guide/plugins')
  })

  it('ignores external and unknown sidebar links', () => {
    const config: ThemeConfig = {
      sidebar: {
        '/guide/': [{ text: 'Guide', items: [{ text: 'GitHub', link: 'https://github.com/ew-solid-ui/ew-solid-ui' }] }],
      },
    }

    const result = resolvePrevNext(config, routes, routes[2], '/')
    expect(result.prev?.path).toBe('/guide/configuration')
    expect(result.next?.path).toBe('/guide/plugins')
  })

  it('pages through component routes in the auto sidebar order', () => {
    const component = (id: string, group: string): RouteRecord => ({
      path: `/components/${id}`,
      locale: 'root',
      layout: 'component',
      file: '/data.tsx',
      id,
      group,
      title: id,
    })
    const componentRoutes = [
      component('affix', 'basic'),
      component('button', 'basic'),
      component('card', 'data'),
      component('alert', 'feedback'),
      // 同一站点的文档页不参与组件页翻页
      ...routes,
    ]
    const config: ThemeConfig = { sidebar: { '/components/': 'auto' } }
    const options = {
      groups: { basic: { zh: '基础', en: 'Basic' }, data: { zh: '数据', en: 'Data' } },
      lang: 'en',
    }

    // 声明过的分组按配置顺序，未声明的分组排在后面；组内按条目 id
    expect(resolvePrevNext(config, componentRoutes, componentRoutes[0], '/', options).next?.path).toBe(
      '/components/button',
    )
    expect(resolvePrevNext(config, componentRoutes, componentRoutes[1], '/', options).next?.path).toBe(
      '/components/card',
    )
    expect(resolvePrevNext(config, componentRoutes, componentRoutes[2], '/', options).next?.path).toBe(
      '/components/alert',
    )
    const last = resolvePrevNext(config, componentRoutes, componentRoutes[3], '/', options)
    expect(last.prev?.path).toBe('/components/card')
    // 组件页只在组件路由之间翻页，不会翻到指南页
    expect(last.next).toBeUndefined()
  })
})

describe('matchSidebarKey', () => {
  const sidebar = { '/guide/': 'auto', '/components/': 'auto', '/blog': 'auto' } as const

  it('matches the longest prefix and ignores trailing slashes', () => {
    expect(matchSidebarKey(sidebar, '/components')).toBe('/components/')
    expect(matchSidebarKey(sidebar, '/components/button')).toBe('/components/')
    expect(matchSidebarKey(sidebar, '/blog')).toBe('/blog')
    expect(matchSidebarKey(sidebar, '/blog/post-1')).toBe('/blog')
  })

  it('does not match sibling paths or unconfigured routes', () => {
    expect(matchSidebarKey(sidebar, '/guidebook')).toBeUndefined()
    expect(matchSidebarKey(sidebar, '/chat')).toBeUndefined()
  })
})

describe('buildAutoSidebar', () => {
  const component = (
    id: string,
    group: string,
    title: string,
    locale = 'root',
    base = '',
  ): RouteRecord => ({
    path: `${base}/components/${id}`,
    locale,
    layout: 'component',
    file: `/data.tsx`,
    id,
    group,
    title,
  })

  const componentRoutes: RouteRecord[] = [
    component('button', 'basic', 'Button'),
    component('affix', 'basic', 'Affix'),
    component('card', 'data', 'Card'),
    component('alert', 'feedback', 'Alert'),
    component('按钮', 'basic', '按钮', 'zh', '/zh'),
    component('卡片', 'data', '卡片', 'zh', '/zh'),
    component('提示条', 'feedback', '提示条', 'zh', '/zh'),
  ]

  const groups = {
    basic: { zh: '基础', en: 'Basic' },
    data: { zh: '数据展示', en: 'Data' },
  }

  it('folds component pages into sub-categories with localized labels', () => {
    const items = buildAutoSidebar({
      routes: componentRoutes,
      locale: 'zh',
      localeBase: '/zh/',
      scope: '/components/',
      groups,
      lang: 'zh-CN',
    })

    // 未声明的分组排在后面，按 id 排序；组内按标题排序
    expect(items.map(item => item.text)).toEqual(['基础', '数据展示', 'Feedback'])
    expect(items[0].items?.map(item => item.text)).toEqual(['按钮'])
    expect(items[0].items?.[0].link).toBe('/zh/components/按钮')
  })

  it('keeps a group id that collides with an object prototype key', () => {
    const items = buildAutoSidebar({
      routes: [...componentRoutes, component('panel', 'constructor', 'Panel')],
      locale: 'root',
      localeBase: '/',
      scope: '/components/',
      groups,
      lang: 'en',
    })

    // constructor / toString 这类键不是配置里的分组，必须按未声明分组排进侧栏
    expect(items.map(item => item.text)).toContain('Constructor')
  })

  it('picks the label for the active language', () => {
    const items = buildAutoSidebar({
      routes: componentRoutes,
      locale: 'root',
      localeBase: '/',
      scope: '/components/',
      groups,
      lang: 'en',
    })

    expect(items.map(item => item.text)).toEqual(['Basic', 'Data', 'Feedback'])
    expect(items[0].items?.map(item => item.text)).toEqual(['Affix', 'Button'])
  })

  it('keeps doc chapters grouped by their first path segment', () => {
    const items = buildAutoSidebar({
      routes: [route('/guide/getting-started'), route('/guide/plugins')],
      locale: 'root',
      localeBase: '/',
      scope: '/guide/',
    })

    expect(items).toEqual([
      {
        text: 'Guide',
        items: [
          { text: 'Guide', link: '/guide/getting-started' },
          { text: 'Guide', link: '/guide/plugins' },
        ],
      },
    ])
  })

  it('ignores routes outside the scope', () => {
    const items = buildAutoSidebar({
      routes: componentRoutes,
      locale: 'root',
      localeBase: '/',
      scope: '/guide/',
      groups,
    })

    expect(items).toEqual([])
  })

  it('does not list the scope index page inside its own sidebar', () => {
    const items = buildAutoSidebar({
      routes: [
        { path: '/components', locale: 'root', layout: 'page', file: '/content/en/components.tsx', title: 'Components' },
        ...componentRoutes,
      ],
      locale: 'root',
      localeBase: '/',
      scope: '/components/',
      groups,
      lang: 'en',
    })

    expect(items.map(item => item.text)).toEqual(['Basic', 'Data', 'Feedback'])
    expect(items.flatMap(item => item.items ?? []).some(item => item.link === '/components')).toBe(false)
  })
})