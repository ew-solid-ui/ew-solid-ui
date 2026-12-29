import { describe, expect, it, vi, afterEach } from 'vitest'
import { fireEvent, render, waitFor } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { DocsProvider, type DocsContextValue, type RouteRecord } from 'ew-solid-press/runtime'
import { Search } from './Search'

/** 中英各一条：同一个关键词两边都能命中，用来验证按语言分片 */
const INDEX = [
  { id: 'zh-button', path: '/zh/components/button', locale: 'zh', title: '按钮', text: 'button 按钮' },
  { id: 'en-button', path: '/components/button', locale: 'root', title: 'Button', text: 'button Button' },
]

const routeOf = (locale: string): RouteRecord => ({
  path: locale === 'zh' ? '/zh/' : '/',
  locale,
  layout: 'doc',
  file: '/content/index.md',
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Search', () => {
  it('切换语言后按新语言重建索引，不再返回旧语言结果', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ json: async () => INDEX })),
    )
    const [locale, setLocale] = createSignal('zh')

    const value = (): DocsContextValue =>
      ({
        config: { title: 'Docs', description: '', base: '/', locales: [], themeConfig: {}, componentDocs: {}, redirects: {} },
        routes: [],
        get route() {
          return routeOf(locale())
        },
        get currentPath() {
          return '/'
        },
        get lang() {
          return locale() === 'zh' ? 'zh-CN' : 'en'
        },
        localeBase: '/',
        themeConfig: {},
        t: (key: string) => key,
        navigate: () => {},
        openSearch: () => {},
      }) as unknown as DocsContextValue

    const { container } = render(() => (
      <DocsProvider value={value()}>
        <Search open onClose={() => {}} />
      </DocsProvider>
    ))

    const input = () => document.querySelector<HTMLInputElement>('.ew-doc-search__field input')
    await waitFor(() => expect(input()).toBeTruthy())
    fireEvent.input(input()!, { target: { value: 'button' } })

    await waitFor(() =>
      expect(container.ownerDocument.querySelector('.ew-doc-search__path')?.textContent).toBe(
        '/zh/components/button',
      ),
    )

    // 语言切换后同一个查询必须命中另一语言的记录 / The same query must resolve to the new locale
    setLocale('root')
    await waitFor(() =>
      expect(container.ownerDocument.querySelector('.ew-doc-search__path')?.textContent).toBe(
        '/components/button',
      ),
    )
  })
})