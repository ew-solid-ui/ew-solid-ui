import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { ThemeProvider } from 'ew-solid-ui'
import { ChatApp } from '../templates/chat/src/ChatApp'
import type { ChatSession } from '../templates/chat/src/storage'

const KEY = 'ew-chat-test-sessions'

const seedSession = (content: string): ChatSession[] => [
  {
    id: 's-1',
    createdAt: 1,
    messages: [{ id: 'm-1', role: 'user', content, status: 'done', createdAt: 1 }],
  },
]

const mount = () =>
  render(() => (
    <ThemeProvider persist={false}>
      <ChatApp storageKey="ew-chat-test" />
    </ThemeProvider>
  ))

/**
 * 用例放在模板目录之外：CLI 会把 templates/<name>/ 整个复制到新项目，
 * 模板里带 vitest / testing-library 的测试会让生成项目的 typecheck 直接失败。
 * The test lives outside the template folder: the CLI copies templates/<name>/ into a new
 * project, and a vitest / testing-library test inside it would break that project's typecheck.
 */
describe('ChatApp 会话落盘', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('防抖到期前卸载时写入更新后的会话，之后不再写入', () => {
    localStorage.setItem(KEY, JSON.stringify(seedSession('历史的最后一条')))

    const writes: string[] = []
    const original = localStorage.setItem.bind(localStorage)
    vi.spyOn(localStorage, 'setItem').mockImplementation((key: string, value: string) => {
      writes.push(key)
      original(key, value)
    })

    const { container, unmount } = mount()

    // 挂载后发送一条新消息，让待写快照与初始快照不同
    const field = container.querySelector('textarea')
    expect(field).toBeTruthy()
    fireEvent.input(field!, { target: { value: '卸载前的新消息' } })
    fireEvent.keyDown(field!, { key: 'Enter' })

    // 300ms 防抖还没到期，此时还没有落盘
    expect(writes.filter(key => key === KEY)).toHaveLength(0)

    unmount()

    // 卸载时立即补写，写入的是包含新消息的会话快照
    expect(writes.filter(key => key === KEY)).toHaveLength(1)
    expect(localStorage.getItem(KEY)).toContain('卸载前的新消息')

    // 卸载后推进计时器，迟到的写入不能再发生
    vi.advanceTimersByTime(1000)
    expect(writes.filter(key => key === KEY)).toHaveLength(1)
  })
})
