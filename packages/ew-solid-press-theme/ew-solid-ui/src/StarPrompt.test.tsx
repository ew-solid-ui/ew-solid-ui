import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from '@solidjs/testing-library'
import { readStorage, writeStorage } from '@ew-color-picker/utils'
import { DocsProvider, type DocsContextValue } from 'ew-solid-press/runtime'
import { StarPrompt } from './StarPrompt'

const REPO = 'ew-solid-ui/ew-solid-ui'
const PROMPT_KEY = `ew-doc-star-prompt:${REPO}`
const STAR_KEY = `ew-doc-stars:${REPO}`
/** 与组件内的 SHOW_DELAY / RETRY_DELAY 保持一致 / Mirrors SHOW_DELAY and RETRY_DELAY in the component */
const SHOW_DELAY = 8000
const RETRY_DELAY = 10000

const docsValue = (): DocsContextValue =>
  ({
    config: { title: 'Docs', description: '', base: '/', locales: [], themeConfig: {}, componentDocs: {}, redirects: {} },
    routes: [],
    route: {
      path: '/',
      locale: 'zh',
      layout: 'doc',
      file: '/content/index.md',
      title: 'Docs',
    },
    currentPath: '/',
    lang: 'zh-CN',
    localeBase: '/zh/',
    themeConfig: { starPrompt: { repo: REPO, goal: 100 } },
    t: (key: string) => key,
    navigate: () => {},
    openSearch: () => {},
  }) as unknown as DocsContextValue

const mount = () =>
  render(() => (
    <DocsProvider value={docsValue()}>
      <StarPrompt />
    </DocsProvider>
  ))

const bodyText = () => document.body.textContent ?? ''

beforeEach(() => {
  localStorage.clear()
  // 存储层对写入失败有内存兜底，清 localStorage 不足以复位，用同一层写回 0
  // The storage layer falls back to memory, so reset through it rather than localStorage alone
  writeStorage(PROMPT_KEY, 0)
  // 上一个用例残留的焦点节点会让 isEditing 一直为真 / A leftover focused node keeps isEditing true
  ;(document.activeElement as HTMLElement | null)?.blur?.()
  vi.useFakeTimers()
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({ ok: true, json: async () => ({ stargazers_count: 42 }) })),
  )
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('StarPrompt', () => {
  it('首次延迟后才弹出，并展示接口返回的 Star 数', async () => {
    mount()
    expect(bodyText()).not.toContain('帮我们冲到 100 个 Star')

    await vi.advanceTimersByTimeAsync(SHOW_DELAY)

    expect(bodyText()).toContain('帮我们冲到 100 个 Star')
    expect(bodyText()).toContain('42')
  })

  it('输入框聚焦时顺延，失焦后再等一轮才弹出', async () => {
    mount()
    const input = document.createElement('input')
    document.body.appendChild(input)
    input.focus()

    await vi.advanceTimersByTimeAsync(SHOW_DELAY)
    expect(bodyText()).not.toContain('帮我们冲到 100 个 Star')

    input.blur()
    await vi.advanceTimersByTimeAsync(RETRY_DELAY)
    expect(bodyText()).toContain('帮我们冲到 100 个 Star')
    input.remove()
  })

  it('关闭后写入冷却时间，重新挂载不再弹出', async () => {
    const first = mount()
    await vi.advanceTimersByTimeAsync(SHOW_DELAY)
    expect(bodyText()).toContain('帮我们冲到 100 个 Star')

    // 关闭走 Modal 的 onClose：点「稍后再说」
    const later = [...document.querySelectorAll('button')].find(node =>
      node.textContent?.includes('稍后再说'),
    )
    later?.click()
    expect(readStorage<number>(PROMPT_KEY, 0)).toBeGreaterThan(0)

    first.unmount()
    mount()
    await vi.advanceTimersByTimeAsync(SHOW_DELAY)
    expect(bodyText()).not.toContain('帮我们冲到 100 个 Star')
  })

  it('接口失败时沿用兜底值', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('network down')
      }),
    )
    mount()
    await vi.advanceTimersByTimeAsync(SHOW_DELAY)

    expect(bodyText()).toContain('帮我们冲到 100 个 Star')
    expect(bodyText()).toContain('5')
  })

  it('aria-valuenow 不超过目标值', async () => {
    writeStorage(STAR_KEY, { count: 120, at: Date.now() })
    mount()
    await vi.advanceTimersByTimeAsync(SHOW_DELAY)

    const bar = document.querySelector('.ew-doc-star-prompt__bar')
    expect(bar?.getAttribute('aria-valuenow')).toBe('100')
    // 计数仍展示真实值 / The counter still shows the real number
    expect(bodyText()).toContain('120')
  })

  it('卸载后不再触发定时器', async () => {
    const view = mount()
    view.unmount()
    await vi.advanceTimersByTimeAsync(SHOW_DELAY)

    expect(bodyText()).not.toContain('帮我们冲到 100 个 Star')
  })
})