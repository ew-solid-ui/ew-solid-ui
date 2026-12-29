import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { scanContent } from './content'
import { resolveConfig } from './config/schema'
import type { DocsConfig } from './types'

const roots: string[] = []

const createSite = (): string => {
  const root = mkdtempSync(join(tmpdir(), 'ew-press-content-'))
  roots.push(root)
  for (const dir of ['content/en', 'content/zh']) mkdirSync(join(root, dir), { recursive: true })
  return root
}

const write = (root: string, file: string, content: string): void => {
  const target = join(root, file)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, content, 'utf-8')
}

const config: DocsConfig = {
  title: 'Docs',
  locales: {
    root: { label: 'English', lang: 'en', dir: 'en' },
    zh: { label: '简体中文', lang: 'zh-CN', dir: 'zh', base: '/zh/' },
  },
}

const createRoute = (root: string) => {
  write(root, 'content/en/index.md', '---\ntitle: Home\n---\n\n# Welcome\n')
  write(root, 'content/en/guide/start.md', '---\ntitle: Start\n---\n\nBody\n')
  write(root, 'content/en/guide/nested/child.md', '# Child Page\n')
  write(root, 'content/en/about.tsx', 'export default () => null\n')
  write(root, 'content/zh/index.md', '---\ntitle: 首页\n---\n')
  write(
    root,
    'data/basic.tsx',
    "export const basicEntries = [\n  {\n    id: 'button',\n    group: 'basic',\n    name: 'Button',\n    demo: () => null,\n  },\n]\n",
  )
}

afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true })
})

describe('scanContent', () => {
  it('maps markdown, tsx pages and localized routes', () => {
    const root = createSite()
    createRoute(root)
    const { routes } = scanContent(resolveConfig(config, root))
    const byPath = new Map(routes.map(route => [route.path, route]))

    expect([...byPath.keys()].sort()).toEqual([
      '/',
      '/about',
      '/components/button',
      '/guide/nested/child',
      '/guide/start',
      '/zh',
      '/zh/components/button',
    ])
    expect(byPath.get('/')).toMatchObject({ locale: 'root', layout: 'doc', title: 'Home' })
    expect(byPath.get('/about')).toMatchObject({ layout: 'page', title: 'About' })
    expect(byPath.get('/components/button')).toMatchObject({ layout: 'component', group: 'basic' })
    expect(byPath.get('/guide/nested/child')?.title).toBe('Child Page')
    expect(byPath.get('/zh')).toMatchObject({ locale: 'zh', title: '首页' })
  })

  it('indexes component descriptions and exported page titles', () => {
    const root = createSite()
    createRoute(root)
    write(root, 'content/en/about.tsx', "export const title = 'About us'\nexport default () => null\n")
    write(
      root,
      'data/basic.tsx',
      `export const basicEntries = [
  {
    id: 'button',
    group: 'basic',
    name: { zh: '按钮', en: 'Button' },
    desc: { zh: '主按钮与次级按钮', en: 'Primary and secondary buttons' },
    demo: () => null,
  },
]
`,
    )
    const { routes, searchDocs } = scanContent(resolveConfig(config, root))
    expect(new Map(routes.map(route => [route.path, route])).get('/about')?.title).toBe('About us')

    const zhDoc = searchDocs.find(doc => doc.path === '/zh/components/button')
    // 中英名称与简介都进索引，两种叫法都能搜到同一页
    expect(zhDoc?.text).toContain('主按钮与次级按钮')
    expect(zhDoc?.text).toContain('Primary and secondary buttons')
    expect(zhDoc?.text).toContain('按钮')
    expect(zhDoc?.text).toContain('Button')
  })

  it('keeps escaped quotes inside exported page titles', () => {
    const root = createSite()
    createRoute(root)
    write(
      root,
      'content/en/whats-new.tsx',
      "export const title = 'What\\'s new'\nexport default () => null\n",
    )
    write(
      root,
      'content/en/greeting.tsx',
      'export const title = "Say \\"hi\\""\nexport default () => null\n',
    )
    const { routes } = scanContent(resolveConfig(config, root))
    const byPath = new Map(routes.map(route => [route.path, route]))

    expect(byPath.get('/whats-new')?.title).toBe("What's new")
    expect(byPath.get('/greeting')?.title).toBe('Say "hi"')
  })

  it('ignores page title declarations inside comments', () => {
    const root = createSite()
    createRoute(root)
    // 块注释里不带 `*` 前缀、独占一行的声明，旧解析器会直接命中，必须靠注释过滤才拿得到真值
    // The declaration in the block comment has no `*` prefix, so only comment filtering keeps the
    // parser from returning it instead of the real export
    write(
      root,
      'content/en/commented.tsx',
      "/*\nexport const title = 'Obsolete title'\n*/\nexport const title = 'Actual title'\nexport default () => null\n",
    )
    write(
      root,
      'content/en/line-commented.tsx',
      "// export const title = 'Line comment title'\nexport const title = 'Actual line title'\nexport default () => null\n",
    )
    const { routes } = scanContent(resolveConfig(config, root))
    const byPath = new Map(routes.map(route => [route.path, route]))

    expect(byPath.get('/commented')?.title).toBe('Actual title')
    expect(byPath.get('/line-commented')?.title).toBe('Actual line title')
  })

  it('正则字面量里的 /* 不会被当成块注释', () => {
    const root = createSite()
    createRoute(root)
    write(
      root,
      'content/en/regex.tsx',
      "const chars = /[/*]/\nexport const title = 'Regex title'\nexport default () => null\n",
    )
    const { routes } = scanContent(resolveConfig(config, root))
    const byPath = new Map(routes.map(route => [route.path, route]))

    expect(byPath.get('/regex')?.title).toBe('Regex title')
  })

  it('demo 里嵌套的 id 不会截断条目名称', () => {
    const root = createSite()
    write(
      root,
      'data/basic.tsx',
      `export default [
  {
    id: 'sample-entry',
    demo: () => { const item = {
      id: 'sample',
    }; return item.id },
    name: 'Expected Name',
  },
]
`,
    )
    const { routes, searchDocs } = scanContent(resolveConfig(config, root))
    const byPath = new Map(routes.map(route => [route.path, route]))

    expect(byPath.get('/components/sample-entry')?.title).toBe('Expected Name')
    expect(searchDocs.find(doc => doc.path === '/components/sample-entry')?.text).toContain(
      'Expected Name',
    )
  })

  it('does not take group or desc from the neighbouring entry', () => {
    const root = createSite()
    write(
      root,
      'data/basic.tsx',
      `export default [
  {
    id: 'first',
    name: 'First',
    demo: () => null,
    props: [
      {
        name: 'disabled',
        desc: { zh: '禁用属性', en: 'Disabled property' },
      },
    ],
  },
  {
    id: 'second',
    group: 'form',
    name: 'Second',
    desc: { zh: '第二项', en: 'Second entry' },
    demo: () => null,
  },
]
`,
    )
    const { routes, searchDocs } = scanContent(resolveConfig(config, root))
    const byPath = new Map(routes.map(route => [route.path, route]))

    // 第一个条目没有 group / desc，不能借用下一个条目的值
    expect(byPath.get('/components/first')?.group).toBeUndefined()
    expect(byPath.get('/components/second')?.group).toBe('form')
    const firstDoc = searchDocs.find(doc => doc.path === '/components/first')
    expect(firstDoc?.text).not.toContain('Disabled property')
    expect(firstDoc?.text).not.toContain('禁用属性')
  })

  it('falls back to the site title for a tsx home page', () => {
    const root = createSite()
    write(root, 'content/en/index.tsx', 'export default () => null\n')
    write(root, 'content/zh/index.tsx', 'export default () => null\n')
    const { routes } = scanContent(resolveConfig(config, root))
    const byPath = new Map(routes.map(route => [route.path, route]))

    expect(byPath.get('/')).toMatchObject({ layout: 'page', title: 'Docs' })
    expect(byPath.get('/zh')?.title).toBe('Docs')
  })

  it('maps chapter index files to their directory instead of the site root', () => {
    const root = createSite()
    createRoute(root)
    write(root, 'content/en/guide/index.md', '---\ntitle: Guide\n---\n\n# Guide\n')
    write(root, 'content/zh/guide/index.md', '---\ntitle: 指南\n---\n\n# 指南\n')
    const { routes, searchDocs } = scanContent(resolveConfig(config, root))
    const byPath = new Map(routes.map(route => [route.path, route]))

    expect(byPath.get('/guide')?.title).toBe('Guide')
    expect(byPath.get('/zh/guide')?.title).toBe('指南')
    // 语言根目录的 index 仍然是首页
    expect(byPath.get('/')?.title).toBe('Home')
    expect(byPath.get('/zh')?.title).toBe('首页')
    expect(searchDocs.filter(doc => doc.path === '/guide' || doc.path === '/zh/guide')).toHaveLength(2)
  })

  it('collects search docs from markdown, page and component routes', () => {
    const root = createSite()
    createRoute(root)
    const { searchDocs } = scanContent(resolveConfig(config, root))

    // 4 篇 markdown + 1 个 .tsx 页面 + 2 个组件页（每个语言一份）
    expect(searchDocs).toHaveLength(7)
    expect(searchDocs.some(doc => doc.path === '/guide/start')).toBe(true)
    // 页面路由只索引标题，正文留空，结果里只有标题可点
    const about = searchDocs.find(doc => doc.path === '/about')
    expect(about?.title).toBe('About')
    expect(about?.text).toBe('')
    expect(searchDocs.every(doc => doc.id.startsWith(`${doc.locale}:`))).toBe(true)
  })

  it('indexes component props with the API anchor', () => {
    const root = createSite()
    createRoute(root)
    write(
      root,
      'data/basic.tsx',
      `export const basicEntries = [
  {
    id: 'sender',
    group: 'ai',
    name: { zh: '发送框', en: 'Sender' },
    demo: () => null,
    props: [
      { name: 'loadingIcon', type: "'stop' | 'spinner'", desc: { zh: '生成中按钮形态', en: 'Busy button form' } },
      { name: 'onCancel', type: '() => void', desc: { zh: '中断回调', en: 'Cancel callback' } },
    ],
  },
]
`,
    )
    const { routes, searchDocs } = scanContent(resolveConfig(config, root))
    const enProps = searchDocs.find(doc => doc.path === '/components/sender#props')
    const zhProps = searchDocs.find(doc => doc.path === '/zh/components/sender#props')

    expect(zhProps?.text).toContain('loadingIcon')
    expect(zhProps?.text).toContain('生成中按钮形态')
    expect(zhProps?.titles).toBe('发送框 > 属性')
    expect(enProps?.text).toContain('Busy button form')
    expect(enProps?.titles).toBe('Sender > Props')
    // 括号配对只截 props，不能把 demo 代码里的同名键算进来
    expect(zhProps?.text).not.toContain('demo')
    expect(routes.find(route => route.path === '/zh/components/sender')?.title).toBe('发送框')
    expect(routes.find(route => route.path === '/components/sender')?.title).toBe('Sender')
  })

  it('ignores look-alike keys in demo code and reads braces inside descriptions', () => {
    const root = createSite()
    createRoute(root)
    write(
      root,
      'data/media.tsx',
      [
        'export const mediaEntries = [',
        '  {',
        "    id: 'player',",
        "    group: 'media',",
        '    demo: () => null,',
        '    code: `',
        '    props: [',
        "      { name: 'fake', desc: { zh: '假属性', en: 'Fake' } },",
        '    ]',
        '    `,',
        '    props: [',
        "      { name: 'tracks', type: '{ name, src, lrc? }[]', desc: { zh: '音轨列表，形如 { name, src, lrc? }', en: 'Track list like { name, src, lrc? }' } },",
        '    ],',
        '  },',
        ']',
        '',
      ].join('\n'),
    )
    const { searchDocs } = scanContent(resolveConfig(config, root))
    const doc = searchDocs.find(item => item.path === '/zh/components/player#props')

    expect(doc?.text).toContain('tracks')
    expect(doc?.text).toContain('音轨列表')
    expect(doc?.text).toContain('lrc?')
    expect(doc?.text).not.toContain('fake')
  })

  it('skips props entries when the props table is disabled', () => {
    const root = createSite()
    createRoute(root)
    write(
      root,
      'data/basic.tsx',
      `export const basicEntries = [
  {
    id: 'button',
    group: 'basic',
    name: 'Button',
    demo: () => null,
    props: [{ name: 'disabled', type: 'boolean', desc: { zh: '禁用', en: 'Disabled' } }],
  },
]
`,
    )
    const enabled = scanContent(resolveConfig(config, root)).searchDocs.filter(doc =>
      doc.path.endsWith('#props'),
    )
    const disabled = scanContent(
      resolveConfig(
        {
          ...config,
          componentDocs: { dataDir: 'data', routePrefix: '/components/', propsTable: false },
        },
        root,
      ),
    ).searchDocs

    // 先证明夹具确实会产出 props 条目，否则禁用断言是无意义的
    // Prove the fixture does produce props entries, otherwise the disabled assertion proves nothing
    expect(enabled.length).toBeGreaterThan(0)
    expect(disabled.some(doc => doc.path.endsWith('#props'))).toBe(false)
  })

  it('keeps line alignment when a string contains an escaped newline', () => {
    const root = createSite()
    createRoute(root)
    write(
      root,
      'data/basic.tsx',
      [
        "const text = 'first \\",
        "second'",
        '',
        'export const basicEntries = [',
        '  {',
        "    id: 'demo',",
        "    group: 'basic',",
        "    name: { zh: '示例', en: 'Demo' },",
        '    demo: () => null,',
        '  },',
        ']',
        '',
      ].join('\n'),
    )
    const { routes } = scanContent(resolveConfig(config, root))

    expect(routes.find(route => route.path === '/zh/components/demo')?.title).toBe('示例')
    expect(routes.find(route => route.path === '/components/demo')?.title).toBe('Demo')
  })

  it('deduplicates anchors for repeated headings', () => {
    const root = createSite()
    write(
      root,
      'content/en/guide/changelog.md',
      '---\ntitle: Changelog\n---\n\n## Fixes\n\nold fix\n\n## Fixes\n\nnew fix\n',
    )
    const { searchDocs } = scanContent(resolveConfig(config, root))
    const paths = searchDocs.map(doc => doc.path)

    expect(paths).toContain('/guide/changelog#fixes')
    expect(paths).toContain('/guide/changelog#fixes-1')
    expect(new Set(searchDocs.map(doc => doc.id)).size).toBe(searchDocs.length)
  })

  it('indexes markdown sections with heading anchors', () => {
    const root = createSite()
    write(
      root,
      'content/en/guide/sections.md',
      '---\ntitle: Sections\n---\n\nIntro text.\n\n## Install\n\nRun pnpm add.\n\n### Options\n\nSome options here.\n',
    )
    const { searchDocs } = scanContent(resolveConfig(config, root))
    const paths = searchDocs.map(doc => doc.path)

    expect(paths).toContain('/guide/sections')
    expect(paths).toContain('/guide/sections#install')
    expect(paths).toContain('/guide/sections#options')
    const install = searchDocs.find(doc => doc.path === '/guide/sections#install')
    expect(install?.title).toBe('Install')
    expect(install?.titles).toBe('Sections > Install')
    expect(install?.text).toContain('pnpm add')
  })

  it('ignores ids that come from demo code instead of entries', () => {
    const root = createSite()
    createRoute(root)
    // 播放器自定义按钮、表格行数据这类 `id: 'xxx'` 不是组件条目
    // Ids inside demo code (player custom controls, table rows) are not component entries
    write(
      root,
      'data/media.tsx',
      [
        "export const mediaEntries = [",
        '  {',
        "    id: 'video-player',",
        "    group: 'media',",
        "    name: 'VideoPlayer',",
        '    demo: () => (',
        '      <VideoPlayer',
        '        customControls={[',
        '          {',
        "            id: 'like',",
        "            title: 'Save to favorites',",
        "            label: '♡',",
        '          },',
        '        ]}',
        '      />',
        '    ),',
        '  },',
        ']',
        '',
        "const treeRows = [{ id: 'p1', name: 'Design system' }]",
        '',
      ].join('\n'),
    )
    const { routes } = scanContent(resolveConfig(config, root))

    expect(routes.filter(route => route.layout === 'component').map(route => route.path).sort()).toEqual([
      '/components/button',
      '/components/video-player',
      '/zh/components/button',
      '/zh/components/video-player',
    ])
  })

  it('groups component pages per locale and uses the route prefix', () => {
    const root = createSite()
    createRoute(root)
    const { routes } = scanContent(resolveConfig(config, root))

    const components = routes.filter(route => route.layout === 'component')
    expect(components.map(route => route.path).sort()).toEqual([
      '/components/button',
      '/zh/components/button',
    ])
    expect(components[0]).toMatchObject({ id: 'button', title: 'Button' })
  })

  it('ignores assets and missing locale directories', () => {
    const root = createSite()
    createRoute(root)
    write(root, 'content/en/logo.svg', '<svg />')
    const resolved = resolveConfig(config, root)
    rmSync(join(root, 'content/zh'), { recursive: true, force: true })

    const { routes } = scanContent(resolved)
    expect(routes.some(route => route.path === '/logo')).toBe(false)
    expect(routes.some(route => route.locale === 'zh' && route.layout !== 'component')).toBe(false)
  })
})