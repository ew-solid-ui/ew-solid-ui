import { describe, expect, it } from 'vitest'
import type { ResolvedDocsConfig } from '../types'
import {
  absolutePageUrl,
  createPageHtml,
  pageAssetsFromManifest,
  resolveSiteUrl,
  stripHtml,
} from './html'

const config = (overrides: Partial<ResolvedDocsConfig> = {}): ResolvedDocsConfig => ({
  root: '/tmp/site',
  title: 'Docs',
  description: 'Site description',
  base: '/docs/',
  siteUrl: 'https://example.com/',
  srcDir: '/tmp/site/content',
  outDir: '/tmp/site/dist',
  cleanUrls: true,
  theme: 'default',
  locales: [
    {
      key: 'root',
      label: 'English',
      lang: 'en',
      dir: 'en',
      base: '/',
      absDir: '/tmp/site/content/en',
      themeConfig: {},
    },
    {
      key: 'zh',
      label: '简体中文',
      lang: 'zh-CN',
      dir: 'zh',
      base: '/zh/',
      absDir: '/tmp/site/content/zh',
      themeConfig: {},
    },
  ],
  themeConfig: { sidebar: {}, outline: { level: [2, 3], label: 'On this page' }, search: {}, darkTheme: 'ink' },
  markdown: {
    theme: { light: 'github-light', dark: 'github-dark' },
    containers: ['tip', 'warning', 'danger', 'details'],
    lineNumbers: false,
    math: false,
  },
  componentDocs: {
    dataDir: 'data',
    demosDir: 'demos',
    routePrefix: '/components/',
    groups: {},
    propsTable: true,
    codeFromSource: false,
    versionBadge: true,
  },
  extraHtml: [],
  head: [],
  redirects: { '#/en/button': '/components/button' },
  plugins: [],
  vite: {},
  ssr: { noExternal: [], conditions: [] },
  ...overrides,
})

const assets = {
  entry: '/docs/assets/main.js',
  styles: ['/docs/assets/main.css'],
  preloads: ['/docs/assets/vendor.js'],
}

describe('createPageHtml', () => {
  it('renders language, assets, canonical and dark theme bootstrap', () => {
    const html = createPageHtml({
      config: config(),
      title: 'Start',
      description: 'Start page',
      head: '',
      app: '<main>content</main>',
      assets,
      path: '/docs/guide/start',
      lang: 'zh-CN',
    })

    expect(html).toContain('<html lang="zh-CN">')
    expect(html).toContain('<link rel="stylesheet" href="/docs/assets/main.css">')
    expect(html).toContain('<link rel="modulepreload" href="/docs/assets/vendor.js">')
    expect(html).toContain('<script type="module" src="/docs/assets/main.js"></script>')
    expect(html).toContain('<link rel="canonical" href="https://example.com/docs/guide/start">')
    expect(html).toContain('var n="ink"')
    expect(html).toContain('<div id="app"><main>content</main></div>')
  })

  it('does not duplicate the title when the page head already has one', () => {
    const html = createPageHtml({
      config: config(),
      title: 'Start · Docs',
      description: 'Start page',
      head: '<title>Start · Docs</title>',
      app: '',
      assets,
      path: '/guide/start',
    })

    expect(html.match(/<title[\s>]/g)).toHaveLength(1)
  })

  it('renders an empty app container for 404 pages', () => {
    const html = createPageHtml({
      config: config(),
      title: '404 · Docs',
      description: '',
      head: '',
      app: 'ignored',
      assets,
      path: '/404',
      empty: true,
    })

    expect(html).toContain('<div id="app"></div>')
    expect(html).not.toContain('ignored')
  })

  it('escapes user content and appends extra head tags', () => {
    const html = createPageHtml({
      config: config({ head: ['<meta name="robots" content="index">'] }),
      title: 'A & B',
      description: '"quoted"',
      head: '',
      app: '',
      assets,
      path: '/',
    })

    expect(html).toContain('<title>A &amp; B</title>')
    expect(html).toContain('content="&quot;quoted&quot;"')
    expect(html).toContain('<meta name="robots" content="index">')
  })
})

describe('pageAssetsFromManifest', () => {
  it('resolves the entry, styles and preloads against base', () => {
    const result = pageAssetsFromManifest('/docs/', {
      'src/main.tsx': {
        file: 'assets/main.js',
        isEntry: true,
        css: ['assets/main.css'],
        imports: ['_vendor'],
      },
      _vendor: { file: 'assets/vendor.js' },
    })

    expect(result).toEqual({
      entry: '/docs/assets/main.js',
      styles: ['/docs/assets/main.css'],
      preloads: ['/docs/assets/vendor.js'],
    })
  })

  it('throws when the client build has no entry', () => {
    expect(() => pageAssetsFromManifest('/', { 'src/x.tsx': { file: 'assets/x.js' } })).toThrow(
      /缺少入口/,
    )
  })
})

describe('stripHtml', () => {
  it('removes tags, scripts and entities', () => {
    expect(stripHtml('<p>Hello <strong>world</strong></p><script>track()</script>')).toBe(
      'Hello world',
    )
  })
})

describe('absolutePageUrl', () => {
  it('keeps the site base when the route already starts with it', () => {
    expect(absolutePageUrl('https://example.com/', '/docs/', '/docs/guide/start')).toBe(
      'https://example.com/docs/guide/start',
    )
  })

  it('prefixes base for routes without it', () => {
    expect(absolutePageUrl('https://example.com/', '/docs/', '/guide/start')).toBe(
      'https://example.com/docs/guide/start',
    )
  })

  it('uses only the origin when siteUrl already contains the mount path', () => {
    expect(
      absolutePageUrl(
        'https://ew-solid-ui.github.io/ew-solid-ui/ew-solid-press/',
        '/ew-solid-ui/ew-solid-press/',
        '/zh/guide/plugins',
      ),
    ).toBe('https://ew-solid-ui.github.io/ew-solid-ui/ew-solid-press/zh/guide/plugins')
  })

  it('keeps the trailing slash of the home page', () => {
    expect(absolutePageUrl('https://example.com/', '/docs/', '/')).toBe('https://example.com/docs/')
  })

  it('assumes https when the protocol is missing', () => {
    expect(resolveSiteUrl('example.com/docs')?.origin).toBe('https://example.com')
  })

  it('skips path-only or malformed siteUrl instead of throwing', () => {
    expect(resolveSiteUrl('/ew-solid-press/')).toBeUndefined()
    expect(resolveSiteUrl('https://')).toBeUndefined()
    expect(resolveSiteUrl('')).toBeUndefined()
  })

  it('omits canonical when siteUrl is not an absolute address', () => {
    const html = createPageHtml({
      config: config({ siteUrl: '/ew-solid-press/' }),
      title: 'Start',
      description: 'Start page',
      head: '',
      app: '',
      assets,
      path: '/guide/start',
    })

    expect(html).not.toContain('rel="canonical"')
  })
})