import type { ComponentProps } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { AutoComplete as RawAutoComplete } from './AutoComplete'

// 既有用例都在验证面板内容与交互，统一关掉 portal 让面板留在渲染容器内，
// 否则每个断言都要跑到 document 里查；portal 行为由文件末尾的专项用例覆盖。
// Existing cases assert panel content and interactions, so portal is off to keep the panel inside
// the render container; portal behaviour has dedicated cases at the end of this file.
const AutoComplete = (props: ComponentProps<typeof RawAutoComplete>) => (
  <RawAutoComplete {...props} appendTo={false} />
)

const OPTIONS = [
  { value: 'apple' },
  { value: 'apricot', label: '杏' },
  { value: 'banana' },
  { value: 'blocked', disabled: true },
]

describe('AutoComplete', () => {
  it('渲染输入框与占位文案', () => {
    const { getByRole } = render(() => (
      <AutoComplete options={OPTIONS} placeholder="搜索水果" />
    ))
    expect((getByRole('textbox') as HTMLInputElement).placeholder).toBe('搜索水果')
  })

  it('输入时回调 onInput 并按关键字过滤候选', () => {
    const onInput = vi.fn()
    const { getByRole, getAllByRole } = render(() => (
      <AutoComplete options={OPTIONS} onInput={onInput} />
    ))
    fireEvent.input(getByRole('textbox'), { target: { value: 'ap' } })
    expect(onInput).toHaveBeenCalledWith('ap')
    const options = getAllByRole('option')
    expect(options).toHaveLength(2)
    expect(options[1].textContent).toBe('杏')
  })

  it('点击候选项回填并触发 onSelect', () => {
    const onSelect = vi.fn()
    const { getByRole, getByText } = render(() => (
      <AutoComplete options={OPTIONS} onSelect={onSelect} />
    ))
    fireEvent.input(getByRole('textbox'), { target: { value: 'ban' } })
    fireEvent.click(getByText('banana'))
    expect(onSelect).toHaveBeenCalledWith({ value: 'banana' })
    expect((getByRole('textbox') as HTMLInputElement).value).toBe('banana')
  })

  it('键盘上下选择后 Enter 确认，无匹配时展示空态', () => {
    const onSelect = vi.fn()
    const { getByRole, getByText, queryByRole } = render(() => (
      <AutoComplete options={OPTIONS} onSelect={onSelect} />
    ))
    const input = getByRole('textbox')
    fireEvent.input(input, { target: { value: 'ap' } })
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onSelect).toHaveBeenCalledWith({ value: 'apple' })

    fireEvent.input(input, { target: { value: 'zzz' } })
    expect(getByText('无匹配项')).toBeTruthy()
    expect(queryByRole('listbox')).toBeNull()
  })

  it('disabled 时聚焦不展开候选', () => {
    const { getByRole, queryByRole } = render(() => <AutoComplete options={OPTIONS} disabled />)
    const input = getByRole('textbox') as HTMLInputElement
    expect(input.disabled).toBe(true)
    fireEvent.focus(input)
    expect(queryByRole('listbox')).toBeNull()
  })

  it('悬停候选项时更新高亮，按下时阻止输入框失焦', () => {
    const { getByRole, getAllByRole } = render(() => <AutoComplete options={OPTIONS} />)
    fireEvent.input(getByRole('textbox'), { target: { value: 'ap' } })
    const options = getAllByRole('option')

    fireEvent.mouseEnter(options[1])
    expect(options[1].getAttribute('aria-selected')).toBe('true')
    expect(options[0].getAttribute('aria-selected')).toBe('false')

    const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true })
    options[1].dispatchEvent(event)
    expect(event.defaultPrevented).toBe(true)
  })
})

describe('面板挂载', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('默认挂到 body，撑出 overflow: hidden 的祖先也不会被裁', () => {
    render(() => (
      <div style={{ overflow: 'hidden' }}>
        <RawAutoComplete options={OPTIONS} />
      </div>
    ))
    fireEvent.input(document.querySelector('input') as HTMLElement, {
      target: { value: 'ap' },
    })

    const panel = document.querySelector('.ew-auto-complete__panel') as HTMLElement
    expect(panel.parentElement).toBe(document.body)
    expect(panel.classList.contains('ew-auto-complete__panel--teleported')).toBe(true)
  })

  it('appendTo={false} 时保持就地定位', () => {
    const { container } = render(() => (
      <RawAutoComplete options={OPTIONS} appendTo={false} />
    ))
    fireEvent.input(container.querySelector('input') as HTMLElement, {
      target: { value: 'ap' },
    })

    const panel = container.querySelector('.ew-auto-complete__panel') as HTMLElement
    expect(panel).toBeTruthy()
    expect(panel.classList.contains('ew-auto-complete__panel--teleported')).toBe(false)
  })

  it('appendTo 支持自定义容器', () => {
    const portal = document.createElement('div')
    document.body.appendChild(portal)
    render(() => <RawAutoComplete options={OPTIONS} appendTo={portal} />)
    fireEvent.input(document.querySelector('input') as HTMLElement, {
      target: { value: 'ap' },
    })

    expect(portal.querySelector('.ew-auto-complete__panel')).toBeTruthy()
  })
})
