import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@solidjs/testing-library'
import { Pagination } from './Pagination'

describe('Pagination', () => {
  it('渲染统计信息、页码与禁用态首尾按钮', () => {
    const { getByText, getByRole } = render(() => (
      <Pagination page={1} pageSize={10} total={100} onChange={() => {}} />
    ))

    expect(getByText('共 100 条 · 第 1 / 10 页')).toBeTruthy()
    expect((getByRole('button', { name: '上一页' }) as HTMLButtonElement).disabled).toBe(true)
    expect((getByRole('button', { name: '下一页' }) as HTMLButtonElement).disabled).toBe(false)
    expect(getByRole('button', { name: '1' }).getAttribute('aria-current')).toBe('page')
  })

  it('点击下一页回调新的页码', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => (
      <Pagination page={1} pageSize={10} total={100} onChange={onChange} />
    ))

    fireEvent.click(getByRole('button', { name: '下一页' }))
    expect(onChange).toHaveBeenCalledWith(2, 10)
  })

  it('页数较多时中间页展示省略号并可跳转', () => {
    const onChange = vi.fn()
    const { getAllByText, getByRole } = render(() => (
      <Pagination page={5} pageSize={10} total={120} onChange={onChange} />
    ))

    expect(getAllByText('…').length).toBe(2)
    expect(getByRole('button', { name: '5' }).getAttribute('aria-current')).toBe('page')
    expect(getByRole('button', { name: '12' })).toBeTruthy()

    fireEvent.click(getByRole('button', { name: '6' }))
    expect(onChange).toHaveBeenCalledWith(6, 10)
  })

  it('showInfo=false 隐藏统计信息且末页禁用下一页', () => {
    const { container, getByRole } = render(() => (
      <Pagination page={10} pageSize={10} total={100} showInfo={false} onChange={() => {}} />
    ))

    expect(container.querySelector('.ew-pagination__info')).toBeNull()
    expect((getByRole('button', { name: '下一页' }) as HTMLButtonElement).disabled).toBe(true)
  })

  it('showTotal 自定义统计文案并带上当前区间', () => {
    const { getByText } = render(() => (
      <Pagination
        page={2}
        pageSize={10}
        total={95}
        onChange={() => {}}
        showTotal={(total, range) => `Total ${total} items · ${range[0]}-${range[1]}`}
      />
    ))
    expect(getByText('Total 95 items · 11-20')).toBeTruthy()
  })

  it('total 为 0 时 showTotal 区间为 0-0', () => {
    const { getByText } = render(() => (
      <Pagination
        page={1}
        pageSize={10}
        total={0}
        onChange={() => {}}
        showTotal={(total, range) => `Total ${total} · ${range[0]}-${range[1]}`}
      />
    ))
    expect(getByText('Total 0 · 0-0')).toBeTruthy()
  })

  it('showSizeChanger 切换每页条数并重置到第一页', () => {
    const onChange = vi.fn()
    const onShowSizeChange = vi.fn()
    const { getByRole, getAllByRole } = render(() => (
      <Pagination
        page={3}
        pageSize={10}
        total={186}
        showSizeChanger
        onChange={onChange}
        onShowSizeChange={onShowSizeChange}
      />
    ))

    expect(getByRole('combobox').textContent).toContain('10 条/页')
    fireEvent.click(getByRole('combobox'))
    const option = screen.getAllByRole('option').find(item =>
      item.textContent?.includes('20 条/页'),
    ) as HTMLElement
    fireEvent.click(option)

    expect(onShowSizeChange).toHaveBeenCalledWith(1, 20)
    expect(onChange).toHaveBeenCalledWith(1, 20)
  })

  it('pageSizeOptions 控制条数可选项', () => {
    const { getByRole, getAllByRole } = render(() => (
      <Pagination
        page={1}
        pageSize={10}
        total={50}
        showSizeChanger
        pageSizeOptions={[10, 5]}
        onChange={() => {}}
      />
    ))
    fireEvent.click(getByRole('combobox'))
    const labels = screen.getAllByRole('option').map(item => item.textContent)
    expect(labels.some(label => label?.includes('5 条/页'))).toBe(true)
    expect(labels.some(label => label?.includes('100 条/页'))).toBe(false)
  })

  it('showQuickJumper 支持回车跳页、越界收敛与非法输入', () => {
    const onChange = vi.fn()
    const { getByRole } = render(() => (
      <Pagination page={1} pageSize={10} total={100} showQuickJumper onChange={onChange} />
    ))
    const input = getByRole('textbox') as HTMLInputElement

    fireEvent.input(input, { target: { value: '4' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onChange).toHaveBeenLastCalledWith(4, 10)

    fireEvent.input(input, { target: { value: '999' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onChange).toHaveBeenLastCalledWith(10, 10)

    const calls = onChange.mock.calls.length
    fireEvent.input(input, { target: { value: 'abc' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onChange.mock.calls.length).toBe(calls)
  })

  it('快速跳页的确认按钮同样生效', () => {
    const onChange = vi.fn()
    const { getByRole, getByText } = render(() => (
      <Pagination page={1} pageSize={10} total={100} showQuickJumper onChange={onChange} />
    ))
    fireEvent.input(getByRole('textbox'), { target: { value: '7' } })
    fireEvent.click(getByText('确定'))
    expect(onChange).toHaveBeenCalledWith(7, 10)
  })

  it('itemRender 可替换上一页、下一页与页码节点', () => {
    const { getByTestId, queryByRole } = render(() => (
      <Pagination
        page={2}
        pageSize={10}
        total={100}
        onChange={() => {}}
        itemRender={(page, type, element) => {
          if (type === 'prev') return <span data-testid="prev">«</span>
          if (type === 'next') return <span data-testid="next">»</span>
          if (type === 'page' && page === 1) return <span data-testid="first">First</span>
          return element
        }}
      />
    ))

    expect(getByTestId('prev').textContent).toBe('«')
    expect(getByTestId('next').textContent).toBe('»')
    expect(getByTestId('first').textContent).toBe('First')
    expect(queryByRole('button', { name: '上一页' })).toBeNull()
  })

  it('itemRender 能区分 jump-prev 与 jump-next 省略号', () => {
    const types: string[] = []
    render(() => (
      <Pagination
        page={5}
        pageSize={10}
        total={120}
        onChange={() => {}}
        itemRender={(_, type, element) => {
          types.push(type)
          return element
        }}
      />
    ))
    expect(types).toContain('jump-prev')
    expect(types).toContain('jump-next')
  })

  it('disabled 关闭翻页、条数切换与跳页', () => {
    const { getByRole } = render(() => (
      <Pagination
        page={2}
        pageSize={10}
        total={100}
        disabled
        showSizeChanger
        showQuickJumper
        onChange={() => {}}
      />
    ))

    expect((getByRole('button', { name: '上一页' }) as HTMLButtonElement).disabled).toBe(true)
    expect((getByRole('button', { name: '下一页' }) as HTMLButtonElement).disabled).toBe(true)
    expect((getByRole('textbox') as HTMLInputElement).disabled).toBe(true)
    expect((getByRole('combobox') as HTMLButtonElement).disabled).toBe(true)
  })
})
