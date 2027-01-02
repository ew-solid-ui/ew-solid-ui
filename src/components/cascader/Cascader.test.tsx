import type { ComponentProps } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { Cascader as RawCascader } from './Cascader'

// 既有用例都在验证面板内容与交互，统一关掉 portal 让面板留在渲染容器内，
// 否则每个断言都要跑到 document 里查；portal 行为由文件末尾的专项用例覆盖。
// Existing cases assert panel content and interactions, so portal is off to keep the panel inside
// the render container; portal behaviour has dedicated cases at the end of this file.
const Cascader = (props: ComponentProps<typeof RawCascader>) => (
  <RawCascader {...props} appendTo={false} />
)

/** 与 getViewportBounds 的回退保持一致 / Mirrors the fallback in getViewportBounds */
const viewportHeight = () => document.documentElement.clientHeight || window.innerHeight

const createRect = (top: number, height: number) =>
  ({
    top,
    bottom: top + height,
    left: 0,
    right: 240,
    width: 240,
    height,
    x: 0,
    y: top,
    toJSON: () => ({}),
  }) as DOMRect

const OPTIONS = [
  {
    value: 'east',
    label: '华东',
    children: [
      { value: 'shanghai', label: '上海' },
      { value: 'hangzhou', label: '杭州' },
    ],
  },
  { value: 'north', label: '华北', children: [{ value: 'beijing', label: '北京' }] },
]

describe('Cascader', () => {
  it('无值时展示占位文案', () => {
    const { getByText, getByRole } = render(() => (
      <Cascader options={OPTIONS} placeholder="请选择城市" />
    ))
    expect(getByText('请选择城市')).toBeTruthy()
    expect(getByRole('button').getAttribute('aria-expanded')).toBe('false')
  })

  it('逐级展开并选中叶子后回调完整路径', () => {
    const onChange = vi.fn()
    const { getByRole, getByText, getAllByRole } = render(() => (
      <Cascader options={OPTIONS} onChange={onChange} />
    ))
    fireEvent.click(getByRole('button', { name: /请选择/ }))
    expect(getAllByRole('option')).toHaveLength(2)
    expect(getAllByRole('option')[0].classList.contains('ewcp-button--text')).toBe(true)

    fireEvent.click(getByRole('option', { name: /华东/ }))
    fireEvent.click(getByRole('option', { name: /上海/ }))

    expect(onChange).toHaveBeenCalledWith(['east', 'shanghai'])
    expect(getByText('华东')).toBeTruthy()
    expect(getByText('上海')).toBeTruthy()
    expect(getByRole('button', { name: /上海/ }).getAttribute('aria-expanded')).toBe('false')
  })

  it('clearable 时点击清除按钮回调空路径', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => (
      <Cascader options={OPTIONS} value={['east', 'shanghai']} clearable onChange={onChange} />
    ))
    fireEvent.click(getByRole('button', { name: 'clear' }))
    expect(onChange).toHaveBeenCalledWith([])
  })

  it('disabled 时无法展开面板', () => {
    const { getByRole, queryAllByRole } = render(() => (
      <Cascader options={OPTIONS} disabled />
    ))
    const trigger = getByRole('button') as HTMLButtonElement
    expect(trigger.disabled).toBe(true)
    fireEvent.click(trigger)
    expect(queryAllByRole('option')).toHaveLength(0)
  })

  it('下方空间不足时给面板加上向上翻转的类名', () => {
    // happy-dom 没有布局：拦下 rAF 手动触发，面板高度打桩 / No layout in happy-dom: capture rAF and stub the panel height
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      frames.push(callback)
      return frames.length
    })

    const { getByRole, container } = render(() => <Cascader options={OPTIONS} />)
    const root = container.querySelector('.ew-cascader') as HTMLElement
    root.getBoundingClientRect = () => createRect(viewportHeight() - 40, 32)

    fireEvent.click(getByRole('button', { name: /请选择/ }))
    const panel = container.querySelector('.ew-cascader__panel') as HTMLElement
    Object.defineProperty(panel, 'offsetHeight', { configurable: true, value: 300 })
    frames.forEach(callback => callback(0))

    expect(panel.classList.contains('ew-cascader__panel--top')).toBe(true)
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('面板挂载', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('默认挂到 body，撑出 overflow: hidden 的祖先也不会被裁', () => {
    render(() => (
      <div style={{ overflow: 'hidden' }}>
        <RawCascader options={OPTIONS} />
      </div>
    ))
    fireEvent.click(document.querySelector('[aria-haspopup="listbox"]') as HTMLElement)

    const panel = document.querySelector('.ew-cascader__panel') as HTMLElement
    expect(panel.parentElement).toBe(document.body)
    expect(panel.classList.contains('ew-cascader__panel--teleported')).toBe(true)
  })

  it('appendTo={false} 时保持就地定位', () => {
    const { container } = render(() => <RawCascader options={OPTIONS} appendTo={false} />)
    fireEvent.click(document.querySelector('[aria-haspopup="listbox"]') as HTMLElement)

    const panel = container.querySelector('.ew-cascader__panel') as HTMLElement
    expect(panel).toBeTruthy()
    expect(panel.classList.contains('ew-cascader__panel--teleported')).toBe(false)
  })

  it('appendTo 支持自定义容器', () => {
    const portal = document.createElement('div')
    document.body.appendChild(portal)
    render(() => <RawCascader options={OPTIONS} appendTo={portal} />)
    fireEvent.click(document.querySelector('[aria-haspopup="listbox"]') as HTMLElement)

    expect(portal.querySelector('.ew-cascader__panel')).toBeTruthy()
  })

  it('键盘展开时焦点进入面板，Esc 收起并还给触发器', async () => {
    // happy-dom 不给没有 tabindex 的 button 记 activeElement，这里校验 focus 目标本身
    // happy-dom does not track activeElement for a button without tabindex, so assert the target
    const focusSpy = vi.spyOn(HTMLElement.prototype, 'focus')
    render(() => <RawCascader options={OPTIONS} />)
    const trigger = document.querySelector('[aria-haspopup="listbox"]') as HTMLElement
    // 合成 click 的 detail 是 0，等价于键盘激活，鼠标点击是 1 / A synthetic click carries detail 0,
    // which is the keyboard path; pointer clicks carry 1
    fireEvent.click(trigger)
    // 聚焦排在面板内容插入之后的微任务里 / Focusing runs in a microtask after the panel content
    await Promise.resolve()

    const first = document.querySelector('[role="option"]') as HTMLElement
    expect(focusSpy.mock.contexts.at(-1)).toBe(first)

    fireEvent.keyDown(first, { key: 'Escape' })
    expect(document.querySelector('.ew-cascader__panel')).toBeNull()
    expect(focusSpy.mock.contexts.at(-1)).toBe(trigger)
    focusSpy.mockRestore()
  })

  it('鼠标展开面板时不抢焦点', async () => {
    const focusSpy = vi.spyOn(HTMLElement.prototype, 'focus')
    render(() => <RawCascader options={OPTIONS} />)
    const trigger = document.querySelector('[aria-haspopup="listbox"]') as HTMLElement
    fireEvent.click(trigger, { detail: 1 })
    await Promise.resolve()

    expect(document.querySelector('.ew-cascader__panel')).toBeTruthy()
    expect(focusSpy).not.toHaveBeenCalled()
    focusSpy.mockRestore()
  })
})
