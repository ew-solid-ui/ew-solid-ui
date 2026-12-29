import { describe, expect, it } from 'vitest'
import type { RouteRecord, RuntimeConfig } from '../types'
import { resolveThemeConfig } from './config'
import { alternateLocalePath, localeLink } from './router'

const config = {
  title: 'docs',
  description: '',
  base: '/',
  locales: [
    { key: 'root', label: 'English', lang: 'en', base: '/' },
    { key: 'en', label: 'English', lang: 'en', base: '/en/' },
    {
      key: 'zh',
      label: '简体中文',
      lang: 'zh-CN',
      base: '/zh/',
      themeConfig: {
        nav: [{ text: '指南', link: '/guide/getting-started' }],
        sidebar: { '/guide/': [{ text: '指南', items: [] }] },
      },
    },
  ],
  themeConfig: {
    nav: [{ text: 'Guide', link: '/guide/getting-started' }],
    sidebar: { '/guide/': [{ text: 'Guide', items: [] }] },
    footer: { message: 'MIT' },
  },
  componentDocs: { routePrefix: '/components/', propsTable: true, versionBadge: true, groups: {} },
  redirects: {},
} satisfies RuntimeConfig

describe('localeLink', () => {
  it('prefixes in-site links with the current locale base', () => {
    expect(localeLink('/guide/theming', '/zh/', config.locales)).toBe('/zh/guide/theming')
  })

  it('keeps the root locale unchanged', () => {
    expect(localeLink('/guide/theming', '/', config.locales)).toBe('/guide/theming')
  })

  it('keeps links that already carry a locale prefix', () => {
    expect(localeLink('/zh/guide/theming', '/zh/', config.locales)).toBe('/zh/guide/theming')
  })

  it('keeps explicit links to another locale', () => {
    expect(localeLink('/en/guide/theming', '/zh/', config.locales)).toBe('/en/guide/theming')
  })

  it('ignores external links and hashes', () => {
    expect(localeLink('https://example.com/guide', '/zh/', config.locales)).toBe(
      'https://example.com/guide',
    )
    expect(localeLink('#section', '/zh/', config.locales)).toBe('#section')
  })
})

describe('alternateLocalePath', () => {
  const route = (path: string, locale: string): RouteRecord => ({
    path,
    locale,
    layout: 'doc',
    file: `/content/${path}.md`,
  })
  const routes = [route('/', 'root'), route('/guide/start', 'root'), route('/zh', 'zh'), route('/zh/guide/start', 'zh')]

  it('maps the current page to the same path in the target locale', () => {
    expect(alternateLocalePath(routes, route('/guide/start', 'root'), '/zh/', '/')).toBe(
      '/zh/guide/start',
    )
    expect(alternateLocalePath(routes, route('/zh/guide/start', 'zh'), '/', '/zh/')).toBe(
      '/guide/start',
    )
  })

  it('falls back to the target locale home when the page does not exist', () => {
    expect(alternateLocalePath(routes, route('/guide', 'root'), '/zh/', '/')).toBe('/zh')
  })

  it('maps a locale home to the other locale home', () => {
    expect(alternateLocalePath(routes, route('/zh', 'zh'), '/', '/zh/')).toBe('/')
  })
})

describe('resolveThemeConfig', () => {
  it('merges the locale theme config over the shared one', () => {
    const merged = resolveThemeConfig(config, 'zh')
    expect(merged.nav?.[0].text).toBe('指南')
    const sidebar = merged.sidebar?.['/guide/']
    expect(Array.isArray(sidebar) ? sidebar[0].text : '').toBe('指南')
    // 语言内未声明的字段沿用顶层配置
    expect(merged.footer?.message).toBe('MIT')
  })

  it('falls back to the shared config for the root locale', () => {
    expect(resolveThemeConfig(config, 'root')).toBe(config.themeConfig)
  })
})