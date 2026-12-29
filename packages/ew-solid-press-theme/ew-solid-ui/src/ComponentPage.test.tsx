import { describe, expect, it } from 'vitest'
import { fireEvent, render, waitFor } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { DocsProvider, type DocsContextValue, type DocsPageModule, type RouteRecord } from 'ew-solid-press/runtime'
import { ComponentPage } from './ComponentPage'

const T = {
  expandCode: '展开代码',
  collapseCode: '收起代码',
  version: '版本',
} as Record<string, string>

const docsValue = (route: RouteRecord): DocsContextValue =>
  ({
    config: {
      title: 'Docs',
      description: '',
      base: '/',
      locales: [],
      themeConfig: {},
      componentDocs: { propsTable: true, versionBadge: true },
      redirects: {},
    },
    routes: [],
    route,
    currentPath: route.path,
    lang: 'zh-CN',
    localeBase: '/zh/',
    themeConfig: {},
    t: (key: string) => T[key] ?? key,
    navigate: () => {},
    openSearch: () => {},
  }) as unknown as DocsContextValue

const ROUTE = {
  id: 'button',
  path: '/zh/components/button',
  locale: 'zh',
  layout: 'component',
  file: '/content/zh/components/button.tsx',
  title: 'Button',
} as unknown as RouteRecord

const TABS_ROUTE = {
  ...ROUTE,
  id: 'tabs',
  path: '/zh/components/tabs',
  file: '/content/zh/components/tabs.tsx',
  title: 'Tabs',
} as unknown as RouteRecord

/** 一个组件条目，带两段示例代码，用来验证批量展开 / 收起 */
const mod = {
  default: [
    {
      id: 'button',
      name: 'Button',
      desc: '按钮',
      demo: () => null,
      code: 'const a = 1',
      demos: [{ title: '次要样式', demo: () => null, code: 'const b = 2' }],
    },
  ],
} as unknown as DocsPageModule

/** 另一个组件页，只有一段代码，用来验证切换页面后的状态复位 */
const tabsMod = {
  default: [
    {
      id: 'tabs',
      name: 'Tabs',
      desc: '标签页',
      demo: () => null,
      code: 'const t = 1',
    },
  ],
} as unknown as DocsPageModule

const mount = (route: RouteRecord = ROUTE, pageMod: DocsPageModule = mod) =>
  render(() => (
    <DocsProvider value={docsValue(route)}>
      <ComponentPage route={route} mod={pageMod} />
    </DocsProvider>
  ))

const actions = (container: HTMLElement) =>
  [...container.querySelectorAll('button')].find(
    node => node.textContent === '展开代码' || node.textContent === '收起代码',
  )
const sources = (container: HTMLElement) => [
  ...container.querySelectorAll('.ew-doc-demo__source button[aria-expanded]'),
]
const expanded = (container: HTMLElement) =>
  sources(container).map(node => node.getAttribute('aria-expanded'))

describe('ComponentPage 批量展开', () => {
  it('点一次全部展开，再点一次全部收起', async () => {
    const { container } = mount()

    expect(actions(container)?.textContent).toBe('展开代码')
    expect(expanded(container)).toEqual(['false', 'false'])

    fireEvent.click(actions(container)!)
    await waitFor(() => expect(expanded(container)).toEqual(['true', 'true']))
    expect(actions(container)?.textContent).toBe('收起代码')

    fireEvent.click(actions(container)!)
    await waitFor(() => expect(expanded(container)).toEqual(['false', 'false']))
  })

  it('单块先展开后再执行批量操作，以批量结果为准', async () => {
    const { container } = mount()

    fireEvent.click(sources(container)[0])
    await waitFor(() => expect(expanded(container)).toEqual(['true', 'false']))

    fireEvent.click(actions(container)!)
    await waitFor(() => expect(expanded(container)).toEqual(['true', 'true']))

    fireEvent.click(actions(container)!)
    await waitFor(() => expect(expanded(container)).toEqual(['false', 'false']))
  })

  it('切换到另一个组件页后批量状态复位', async () => {
    const [view, setView] = createSignal<{ route: RouteRecord; mod: DocsPageModule }>({
      route: ROUTE,
      mod,
    })
    const { container } = render(() => (
      <DocsProvider value={docsValue(view().route)}>
        <ComponentPage route={view().route} mod={view().mod} />
      </DocsProvider>
    ))

    fireEvent.click(actions(container)!)
    await waitFor(() => expect(expanded(container)).toEqual(['true', 'true']))

    setView({ route: TABS_ROUTE, mod: tabsMod })

    await waitFor(() => expect(actions(container)?.textContent).toBe('展开代码'))
    expect(expanded(container)).toEqual(['false'])
  })
})