import { describe, expect, it } from 'vitest'
import { fireEvent, render, waitFor } from '@solidjs/testing-library'
import { DocsProvider, type DocsContextValue, type DocsPageModule, type RouteRecord } from 'ew-solid-press/runtime'
import { ComponentPage } from './ComponentPage'

const T = {
  expandCode: '展开代码',
  collapseCode: '收起代码',
  version: '版本',
} as Record<string, string>

const docsValue = (): DocsContextValue =>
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
    route: {
      id: 'button',
      path: '/zh/components/button',
      locale: 'zh',
      layout: 'component',
      file: '/content/zh/components/button.tsx',
      title: 'Button',
    },
    currentPath: '/zh/components/button',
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

const mount = () =>
  render(() => (
    <DocsProvider value={docsValue()}>
      <ComponentPage route={ROUTE} mod={mod} />
    </DocsProvider>
  ))

describe('ComponentPage 批量展开', () => {
  it('点一次全部展开，再点一次全部收起', async () => {
    const { container } = mount()
    const action = () =>
      [...container.querySelectorAll('button')].find(
        node => node.textContent === '展开代码' || node.textContent === '收起代码',
      )
    const sources = () => [...container.querySelectorAll('.ew-doc-demo__source button[aria-expanded]')]

    expect(action()?.textContent).toBe('展开代码')
    expect(sources().map(node => node.getAttribute('aria-expanded'))).toEqual(['false', 'false'])

    fireEvent.click(action()!)
    await waitFor(() =>
      expect(sources().map(node => node.getAttribute('aria-expanded'))).toEqual(['true', 'true']),
    )
    expect(action()?.textContent).toBe('收起代码')

    fireEvent.click(action()!)
    await waitFor(() =>
      expect(sources().map(node => node.getAttribute('aria-expanded'))).toEqual(['false', 'false']),
    )
  })
})