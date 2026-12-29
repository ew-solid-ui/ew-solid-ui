import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { List } from './List'

const data = ['一', '二', '三', '四', '五']

describe('List', () => {
  it('渲染头部、尾部与全部条目', () => {
    const { container, getByText } = render(() => (
      <List header="团队成员" footer="共 5 位成员" dataSource={data} />
    ))

    expect(getByText('团队成员')).toBeTruthy()
    expect(getByText('共 5 位成员')).toBeTruthy()
    expect(container.querySelectorAll('.ew-list__item')).toHaveLength(5)
    expect(getByText('三')).toBeTruthy()
  })

  it('分页只渲染当前页条目，翻页后展示下一页', () => {
    const onChange = vi.fn()
    const { container, getByRole, queryByText, getByText } = render(() => (
      <List dataSource={data} pagination={{ pageSize: 3, onChange }} />
    ))

    expect(container.querySelectorAll('.ew-list__item')).toHaveLength(3)
    expect(getByText('一')).toBeTruthy()
    expect(queryByText('四')).toBeNull()

    fireEvent.click(getByRole('button', { name: '下一页' }))
    expect(onChange).toHaveBeenCalledWith(2, 3)
    expect(container.querySelectorAll('.ew-list__item')).toHaveLength(2)
    expect(getByText('四')).toBeTruthy()
    expect(getByText('五')).toBeTruthy()
  })

  it('loading 时渲染骨架屏而不渲染条目', () => {
    const { container } = render(() => <List loading dataSource={data} />)

    expect(container.querySelector('.ew-list__loading')).toBeTruthy()
    expect(container.querySelectorAll('.ew-list__item')).toHaveLength(0)
  })

  it('空数据时展示自定义空状态', () => {
    const { container, getByText } = render(() => (
      <List dataSource={[]} empty="没有匹配成员" />
    ))

    expect(getByText('没有匹配成员')).toBeTruthy()
    expect(container.querySelectorAll('.ew-list__item')).toHaveLength(0)
  })

  it('children 为假值时仍展示自定义空状态', () => {
    const { getByText } = render(() => (
      <List dataSource={[]} empty="没有匹配结果">
        {false}
      </List>
    ))

    expect(getByText('没有匹配结果')).toBeTruthy()
  })

  it('virtual 只渲染窗口内条目，滚动后窗口跟随', async () => {
    const many = Array.from({ length: 100 }, (_, index) => `行 ${index}`)
    const { container, getByText, queryByText } = render(() => (
      <List
        virtual={{ height: 300, itemHeight: 30, overscan: 0 }}
        dataSource={many}
        renderItem={item => (
          <List.Item>
            <List.Item.Meta title={item} />
          </List.Item>
        )}
      />
    ))

    const viewport = container.querySelector('.ew-list__viewport') as HTMLDivElement
    expect(viewport).toBeTruthy()
    expect(container.querySelectorAll('.ew-list__item').length).toBeLessThan(many.length)
    expect(getByText('行 0')).toBeTruthy()
    expect(queryByText('行 50')).toBeNull()

    Object.defineProperty(viewport, 'clientHeight', { value: 300, configurable: true })
    viewport.scrollTop = 1500
    fireEvent.scroll(viewport)
    await new Promise(resolve => requestAnimationFrame(() => resolve(undefined)))

    expect(queryByText('行 0')).toBeNull()
    expect(getByText('行 50')).toBeTruthy()
    expect(container.querySelectorAll('.ew-list__item')).toHaveLength(10)
    expect((container.querySelector('.ew-list__items') as HTMLElement).style.paddingTop).toBe(
      '1500px',
    )
  })

  it('virtual 与分页同时使用时不启用虚拟滚动', () => {
    const { container } = render(() => (
      <List
        dataSource={data}
        pagination={{ pageSize: 3 }}
        virtual={{ height: 120, itemHeight: 40 }}
      />
    ))

    expect(container.querySelector('.ew-list__viewport')).toBeNull()
    expect(container.querySelectorAll('.ew-list__item')).toHaveLength(3)
  })

  it('ListItem 透传原生属性与点击事件', () => {
    const onClick = vi.fn()
    const { container } = render(() => (
      <List>
        <List.Item class="goods-item" onClick={onClick} aria-label="商品项" tabindex={0}>
          商品内容
        </List.Item>
      </List>
    ))

    const item = container.querySelector('.ew-list__item') as HTMLElement
    expect(item.tagName).toBe('LI')
    expect(item.className).toContain('goods-item')
    expect(item.getAttribute('aria-label')).toBe('商品项')
    expect(item.getAttribute('tabindex')).toBe('0')

    fireEvent.click(item)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('grid.column="auto-fit" 时启用自动列数并写入最小列宽', () => {
    const { container } = render(() => (
      <List
        grid={{ column: 'auto-fit', minColumnWidth: 180, gutter: 12 }}
        dataSource={data}
        renderItem={item => <List.Item>{item}</List.Item>}
      />
    ))
    const root = container.firstElementChild as HTMLElement
    expect(root.className).toContain('ew-list--grid-auto')
    expect(root.style.getPropertyValue('--ew-list-min-column')).toBe('180px')
    expect(root.style.getPropertyValue('--ew-list-columns')).toBe('auto-fit')
  })

  it('variant="plain" 去掉包裹层，仍是语义 li', () => {
    const { container, getAllByRole } = render(() => (
      <List variant="plain" dataSource={['条款一', '条款二']} />
    ))
    const root = container.firstElementChild as HTMLElement

    expect(root.className).toContain('ew-list--plain')
    expect(container.querySelector('.ew-list__main')).toBeNull()
    expect(getAllByRole('listitem')).toHaveLength(2)
  })

  it('List.Item 单独传 variant="plain" 时只保留内容层', () => {
    const { container } = render(() => (
      <ul>
        <List.Item variant="plain">条款</List.Item>
      </ul>
    ))

    expect(container.querySelector('.ew-list__item--plain')).toBeTruthy()
    expect(container.querySelector('.ew-list__main')).toBeNull()
  })

  it('List 的 plain 通过上下文下发给未指定 variant 的条目', () => {
    const { container } = render(() => (
      <List variant="plain">
        <List.Item>条款</List.Item>
      </List>
    ))

    expect(container.querySelector('.ew-list__item--plain')).toBeTruthy()
    expect(container.querySelector('.ew-list__main')).toBeNull()
  })

  it('显式 variant="default" 可退出列表级 plain', () => {
    const { container } = render(() => (
      <List variant="plain">
        <List.Item variant="default">条款</List.Item>
      </List>
    ))

    expect(container.querySelector('.ew-list__item--default')).toBeTruthy()
    expect(container.querySelector('.ew-list__main')).toBeTruthy()
  })

  it('外层 variant 切换时条目形态跟随变化', () => {
    const [variant, setVariant] = createSignal<'default' | 'plain'>('plain')
    const { container } = render(() => (
      <List variant={variant()}>
        <List.Item>条款</List.Item>
      </List>
    ))

    expect(container.querySelector('.ew-list__main')).toBeNull()
    expect(container.querySelector('.ew-list__item--plain')).toBeTruthy()

    setVariant('default')
    expect(container.querySelector('.ew-list__main')).toBeTruthy()
    expect(container.querySelector('.ew-list__item--plain')).toBeNull()

    setVariant('plain')
    expect(container.querySelector('.ew-list__main')).toBeNull()
  })
})
