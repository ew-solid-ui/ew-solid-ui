import type { ComponentProps } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { TreeSelect as RawTreeSelect } from './TreeSelect'

// 既有用例都在验证面板内容与交互，统一关掉 portal 让面板留在渲染容器内，
// 否则每个断言都要跑到 document 里查；portal 行为由文件末尾的专项用例覆盖。
// Existing cases assert panel content and interactions, so portal is off to keep the panel inside
// the render container; portal behaviour has dedicated cases at the end of this file.
const TreeSelect = (props: ComponentProps<typeof RawTreeSelect>) => (
  <RawTreeSelect {...props} appendTo={false} />
)

const DATA = [
  {
    key: 'docs',
    title: '产品文档',
    children: [
      { key: 'child-1', title: '快速开始' },
      { key: 'child-2', title: '组件规范' },
    ],
  },
  { key: 'other', title: '设计资源' },
]

describe('TreeSelect', () => {
  it('无值时展示占位文案，点击触发器展开树', () => {
    const { getByRole, getByText, queryByText } = render(() => (
      <TreeSelect data={DATA} placeholder="请选择目录" />
    ))
    expect(getByText('请选择目录')).toBeTruthy()
    const trigger = getByRole('button', { name: /请选择目录/ })
    expect(trigger.getAttribute('aria-expanded')).toBe('false')

    fireEvent.click(trigger)
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(queryByText('产品文档')).toBeTruthy()
  })

  it('单选叶子节点后回调 key 并收起面板', () => {
    const onChange = vi.fn()
    const { getByRole, getByText, queryByText } = render(() => (
      <TreeSelect data={DATA} onChange={onChange} />
    ))
    fireEvent.click(getByRole('button', { name: /请选择/ }))
    fireEvent.click(getByRole('button', { name: 'expand' }))
    fireEvent.click(getByText('快速开始'))
    expect(onChange).toHaveBeenCalledWith(['child-1'])
    expect(getByRole('button', { name: /快速开始/ }).getAttribute('aria-expanded')).toBe('false')
    expect(queryByText('设计资源')).toBeNull()
  })

  it('checkable 模式显示已选数量并支持多选', () => {
    const onChange = vi.fn()
    const { getByRole, getByText } = render(() => (
      <TreeSelect
        data={DATA}
        checkable
        value={['child-1', 'child-2']}
        onChange={onChange}
      />
    ))
    expect(getByText('已选 2')).toBeTruthy()
    fireEvent.click(getByRole('button', { name: /已选 2/ }))
    fireEvent.click(getByRole('checkbox', { name: '设计资源' }))
    expect(onChange.mock.calls.at(-1)?.[0]).toEqual(expect.arrayContaining(['other']))
  })

  it('clearable 时点击清空回调空数组', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => (
      <TreeSelect data={DATA} clearable value={['child-1']} onChange={onChange} />
    ))
    fireEvent.click(getByRole('button', { name: '清空' }))
    expect(onChange).toHaveBeenCalledWith([])
  })
})

describe('面板挂载', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('默认挂到 body，撑出 overflow: hidden 的祖先也不会被裁', () => {
    render(() => (
      <div style={{ overflow: 'hidden' }}>
        <RawTreeSelect data={DATA} />
      </div>
    ))
    fireEvent.click(document.querySelector('[aria-haspopup="tree"]') as HTMLElement)

    const panel = document.querySelector('.ew-tree-select__panel') as HTMLElement
    expect(panel.parentElement).toBe(document.body)
    expect(panel.classList.contains('ew-tree-select__panel--teleported')).toBe(true)
  })

  it('appendTo={false} 时保持就地定位', () => {
    const { container } = render(() => <RawTreeSelect data={DATA} appendTo={false} />)
    fireEvent.click(document.querySelector('[aria-haspopup="tree"]') as HTMLElement)

    const panel = container.querySelector('.ew-tree-select__panel') as HTMLElement
    expect(panel).toBeTruthy()
    expect(panel.classList.contains('ew-tree-select__panel--teleported')).toBe(false)
  })

  it('appendTo 支持自定义容器', () => {
    const portal = document.createElement('div')
    document.body.appendChild(portal)
    render(() => <RawTreeSelect data={DATA} appendTo={portal} />)
    fireEvent.click(document.querySelector('[aria-haspopup="tree"]') as HTMLElement)

    expect(portal.querySelector('.ew-tree-select__panel')).toBeTruthy()
  })

  it('键盘展开时焦点进入树，Esc 收起并还给触发器', () => {
    render(() => <RawTreeSelect data={DATA} />)
    const trigger = document.querySelector('[aria-haspopup="tree"]') as HTMLElement
    // 浏览器里 Enter 会派发 click，这里拆成两步模拟 / A real browser turns Enter into a click
    fireEvent.keyDown(trigger, { key: 'Enter' })
    fireEvent.click(trigger)

    const row = document.querySelector('.ew-tree__row[tabindex]') as HTMLElement
    expect(document.activeElement).toBe(row)

    fireEvent.keyDown(row, { key: 'Escape' })
    expect(document.querySelector('.ew-tree-select__panel')).toBeNull()
    expect(document.activeElement).toBe(trigger)
  })
})
