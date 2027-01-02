import type { ComponentProps } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { Mentions as RawMentions } from './Mentions'

// 既有用例都在验证面板内容与交互，统一关掉 portal 让面板留在渲染容器内，
// 否则每个断言都要跑到 document 里查；portal 行为由文件末尾的专项用例覆盖。
// Existing cases assert panel content and interactions, so portal is off to keep the panel inside
// the render container; portal behaviour has dedicated cases at the end of this file.
const Mentions = (props: ComponentProps<typeof RawMentions>) => (
  <RawMentions {...props} appendTo={false} />
)

const ITEMS = [
  { key: 'alice', label: 'Alice', value: 'alice' },
  { key: 'bob', label: 'Bob', value: 'bob' },
  { key: 'carol', label: 'Carol', value: 'carol', disabled: true },
]

describe('Mentions', () => {
  it('渲染 textarea 与占位文案', () => {
    const { getByRole } = render(() => (
      <Mentions value="" items={ITEMS} placeholder="说点什么" />
    ))
    const textarea = getByRole('textbox') as HTMLTextAreaElement
    expect(textarea.tagName).toBe('TEXTAREA')
    expect(textarea.placeholder).toBe('说点什么')
    expect(textarea.value).toBe('')
  })

  it('输入触发字符后按关键字过滤成员并回传 onChange', () => {
    const onChange = vi.fn()
    const { getByRole, getAllByRole, getByText } = render(() => (
      <Mentions value="" items={ITEMS} onChange={onChange} />
    ))
    const textarea = getByRole('textbox') as HTMLTextAreaElement
    fireEvent.input(textarea, { target: { value: 'hi @al' } })
    expect(getAllByRole('option')).toHaveLength(1)
    expect(getAllByRole('option')[0].classList.contains('ewcp-button--text')).toBe(true)

    fireEvent.click(getByText('Alice'))
    expect(onChange).toHaveBeenCalledWith('hi @alice ')
    expect(getByRole('textbox').getAttribute('aria-expanded')).toBeNull()
  })

  it('键盘 ArrowDown + Enter 选中当前项', () => {
    const onChange = vi.fn()
    const onSelect = vi.fn()
    const { getByRole } = render(() => (
      <Mentions value="" items={ITEMS} onChange={onChange} onSelect={onSelect} />
    ))
    const textarea = getByRole('textbox')
    fireEvent.input(textarea, { target: { value: '@' } })
    fireEvent.keyDown(textarea, { key: 'ArrowDown' })
    fireEvent.keyDown(textarea, { key: 'Enter' })
    expect(onChange).toHaveBeenCalledWith('@bob ')
    expect(onSelect).toHaveBeenCalled()
  })

  it('自定义 trigger 只在匹配字符后展开，disabled 时不展开', () => {
    const { getByRole, queryAllByRole } = render(() => (
      <Mentions value="" items={ITEMS} trigger="#" />
    ))
    const textarea = getByRole('textbox')
    fireEvent.input(textarea, { target: { value: 'hi @al' } })
    expect(queryAllByRole('option')).toHaveLength(0)
    fireEvent.input(textarea, { target: { value: 'hi #' } })
    expect(queryAllByRole('option')).toHaveLength(3)

    const disabled = render(() => (
      <Mentions value="" items={ITEMS} disabled />
    ))
    const disabledInput = disabled.getByRole('textbox') as HTMLTextAreaElement
    expect(disabledInput.disabled).toBe(true)
    fireEvent.input(disabledInput, { target: { value: '@' } })
    expect(disabled.queryAllByRole('option')).toHaveLength(0)
  })
})

describe('面板挂载', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('默认挂到 body，撑出 overflow: hidden 的祖先也不会被裁', () => {
    render(() => (
      <div style={{ overflow: 'hidden' }}>
        <RawMentions value="" items={ITEMS} />
      </div>
    ))
    fireEvent.input(document.querySelector('textarea') as HTMLElement, {
      target: { value: '@' },
    })

    const panel = document.querySelector('.ew-mentions__panel') as HTMLElement
    expect(panel.parentElement).toBe(document.body)
    expect(panel.classList.contains('ew-mentions__panel--teleported')).toBe(true)
  })

  it('appendTo={false} 时保持就地定位', () => {
    const { container } = render(() => <RawMentions value="" items={ITEMS} appendTo={false} />)
    fireEvent.input(container.querySelector('textarea') as HTMLElement, {
      target: { value: '@' },
    })

    const panel = container.querySelector('.ew-mentions__panel') as HTMLElement
    expect(panel).toBeTruthy()
    expect(panel.classList.contains('ew-mentions__panel--teleported')).toBe(false)
  })

  it('appendTo 支持自定义容器', () => {
    const portal = document.createElement('div')
    document.body.appendChild(portal)
    render(() => <RawMentions value="" items={ITEMS} appendTo={portal} />)
    fireEvent.input(document.querySelector('textarea') as HTMLElement, {
      target: { value: '@' },
    })

    expect(portal.querySelector('.ew-mentions__panel')).toBeTruthy()
  })
})
