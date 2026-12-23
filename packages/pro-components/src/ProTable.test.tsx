import { fireEvent, render } from '@solidjs/testing-library'
import { describe, expect, it, vi } from 'vitest'
import { ProTable } from './ProTable'

const columns = [
  { key: 'name', title: 'Name', field: 'name' as const },
  { key: 'role', title: 'Role', field: 'role' as const },
]

const rows = [
  { id: '1', name: 'Ada', role: 'developer' },
  { id: '2', name: 'Grace', role: 'designer' },
]

describe('ProTable', () => {
  it('渲染标题、列与数据行', () => {
    const { getByText, container } = render(() => (
      <ProTable title="Members" columns={columns} data={rows} rowKey={row => row.id} />
    ))
    expect(getByText('Members')).toBeTruthy()
    expect(getByText('Name')).toBeTruthy()
    expect(getByText('Ada')).toBeTruthy()
    expect(container.querySelectorAll('.ew-table__row')).toHaveLength(2)
  })

  it('查询区输入后点击搜索回调 values', () => {
    const onSearch = vi.fn()
    const { container, getByText } = render(() => (
      <ProTable
        columns={columns}
        data={rows}
        rowKey={row => row.id}
        query={[{ name: 'name', label: 'Name' }]}
        onSearch={onSearch}
      />
    ))
    const input = container.querySelector('.ew-pro-table__query-item input') as HTMLInputElement
    fireEvent.input(input, { target: { value: 'Ada' } })
    fireEvent.click(getByText('搜索'))
    expect(onSearch).toHaveBeenCalledWith({ name: 'Ada' })
  })

  it('重置清空查询值并回调 onReset', () => {
    const onReset = vi.fn()
    const { container, getByText } = render(() => (
      <ProTable
        defaultQueryValues={{ name: 'Ada' }}
        columns={columns}
        data={rows}
        rowKey={row => row.id}
        query={[{ name: 'name', label: 'Name' }]}
        onReset={onReset}
      />
    ))
    const input = container.querySelector('.ew-pro-table__query-item input') as HTMLInputElement
    expect(input.value).toBe('Ada')
    fireEvent.click(getByText('重置'))
    expect(onReset).toHaveBeenCalled()
    expect(input.value).toBe('')
  })

  it('密度切换更新容器类名并回调', () => {
    const onDensityChange = vi.fn()
    const { container } = render(() => (
      <ProTable
        columns={columns}
        data={rows}
        rowKey={row => row.id}
        onDensityChange={onDensityChange}
      />
    ))
    const radios = container.querySelectorAll('[role="radio"]')
    fireEvent.click(radios[2]!)
    expect(onDensityChange).toHaveBeenCalledWith('small')
    expect(container.querySelector('.ew-pro-table--small')).toBeTruthy()
  })

  it('分页透传给 Pagination 并触发翻页', () => {
    const onChange = vi.fn()
    const { getByText } = render(() => (
      <ProTable
        columns={columns}
        data={rows}
        rowKey={row => row.id}
        pagination={{ page: 1, pageSize: 10, total: 30, onChange }}
      />
    ))
    fireEvent.click(getByText('下一页'))
    expect(onChange).toHaveBeenCalledWith(2, 10)
  })

  it('showOverflowTooltip 透传给 DataTable', () => {
    const { container } = render(() => (
      <ProTable
        columns={columns}
        data={rows}
        rowKey={row => row.id}
        showOverflowTooltip
      />
    ))
    expect(container.querySelector('.ew-table__table--ellipsis')).toBeTruthy()
    // 两个数据列 × 2 行 / Two data columns across two rows
    expect(container.querySelectorAll('.ew-table__ellipsis')).toHaveLength(4)
  })
})
