import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from '@solidjs/testing-library'
import { ThemeProvider } from 'ew-solid-ui'
import { ChatApp } from './ChatApp'
import type { ChatSession } from './storage'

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

describe('ChatApp 会话落盘', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('防抖到期前卸载时同步补写最新消息，之后不再写入', () => {
    localStorage.setItem(KEY, JSON.stringify(seedSession('最新的流式片段')))

    const writes: string[] = []
    const original = localStorage.setItem.bind(localStorage)
    vi.spyOn(localStorage, 'setItem').mockImplementation((key: string, value: string) => {
      writes.push(key)
      original(key, value)
    })

    const { unmount } = mount()

    // 300ms 防抖还没到期，此时还没有落盘
    expect(writes.filter(key => key === KEY)).toHaveLength(0)

    unmount()

    // 卸载时立即补写，且写入的是包含最新消息的会话快照
    expect(writes.filter(key => key === KEY)).toHaveLength(1)
    expect(localStorage.getItem(KEY)).toContain('最新的流式片段')

    // 卸载后推进计时器，迟到的写入不能再发生
    vi.advanceTimersByTime(1000)
    expect(writes.filter(key => key === KEY)).toHaveLength(1)
  })
})
