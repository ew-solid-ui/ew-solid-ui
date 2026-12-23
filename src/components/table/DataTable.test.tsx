import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { isTextTruncated } from '@ew-color-picker/utils'
import { InputField } from '../field'
import { DataTable, type TableColumn } from './DataTable'

// jsdom 没有布局，溢出判定交给 mock；真实实现来自 utils 的 isTextTruncated
// jsdom has no layout, so the overflow check is mocked; the real one is utils' isTextTruncated
vi.mock('@ew-color-picker/utils', async importOriginal => {
  const actual = await importOriginal<typeof import('@ew-color-picker/utils')>()
  return { ...actual, isTextTruncated: vi.fn(() => false) }
})

interface Row {
  id: string
  title: string
  status: string
}

const rows: Row[] = [
  { id: 'r1', title: '作品一', status: '公开' },
  { id: 'r2', title: '作品二', status: '草稿' },
]

const columns: TableColumn<Row>[] = [
  { key: 'title', title: '标题', field: 'title' },
  { key: 'status', title: '状态', render: row => <span>{row.status}</span> },
]

describe('DataTable', () => {
  it('渲染表头与所有数据行', () => {
    const { getAllByRole, getByRole, getByText } = render(() => (
      <DataTable columns={columns} data={rows} rowKey={row => row.id} />
    ))

    expect(getByRole('table')).toBeTruthy()
    expect(getAllByRole('columnheader').map(cell => cell.textContent)).toEqual(['标题', '状态'])
    expect(getAllByRole('row')).toHaveLength(3)
    expect(getByText('作品一')).toBeTruthy()
    expect(getByText('草稿')).toBeTruthy()
  })

  it('空数据展示自定义空文本', () => {
    const { getAllByRole, getByText } = render(() => (
      <DataTable columns={columns} data={[]} rowKey={row => row.id} emptyText="没有匹配的作品" />
    ))

    expect(getByText('没有匹配的作品')).toBeTruthy()
    expect(getAllByRole('row')).toHaveLength(1)
  })

  it('loading 时只展示加载行', () => {
    const { getAllByRole, getByText } = render(() => (
      <DataTable columns={columns} data={rows} rowKey={row => row.id} loading />
    ))

    expect(getByText('加载中…')).toBeTruthy()
    expect(getAllByRole('row')).toHaveLength(2)
  })

  it('开启选择后行勾选与全选都会回调', () => {
    const onSelect = vi.fn()
    const onSelectAll = vi.fn()
    const { getAllByRole } = render(() => (
      <DataTable
        columns={columns}
        data={rows}
        rowKey={row => row.id}
        selectable
        selectedKeys={[]}
        onSelect={onSelect}
        onSelectAll={onSelectAll}
      />
    ))

    const checkboxes = getAllByRole('checkbox')
    expect(checkboxes).toHaveLength(rows.length + 1)

    fireEvent.click(checkboxes[0])
    expect(onSelectAll).toHaveBeenCalledWith(true)

    fireEvent.click(checkboxes[1])
    expect(onSelect).toHaveBeenCalledWith('r1', true)
  })

  it('点击可排序表头按升序 / 降序 / 取消排序循环', () => {
    const sortable: Row[] = [
      { id: 'r1', title: 'C', status: '公开' },
      { id: 'r2', title: 'A', status: '草稿' },
      { id: 'r3', title: 'B', status: '公开' },
    ]
    const sortColumns: TableColumn<Row>[] = [
      { key: 'title', title: '标题', field: 'title', sorter: true },
      { key: 'status', title: '状态', field: 'status' },
    ]
    const { getAllByRole, getByRole } = render(() => (
      <DataTable columns={sortColumns} data={sortable} rowKey={row => row.id} />
    ))

    const titles = () =>
      getAllByRole('row')
        .slice(1)
        .map(row => row.textContent)

    expect(titles()).toEqual(['C公开', 'A草稿', 'B公开'])

    fireEvent.click(getByRole('button', { name: '排序 标题' }))
    expect(titles()).toEqual(['A草稿', 'B公开', 'C公开'])

    fireEvent.click(getByRole('button', { name: '排序 标题' }))
    expect(titles()).toEqual(['C公开', 'B公开', 'A草稿'])

    fireEvent.click(getByRole('button', { name: '排序 标题' }))
    expect(titles()).toEqual(['C公开', 'A草稿', 'B公开'])
  })

  it('树形表格默认收起，展开后渲染子行', () => {
    interface Node {
      id: string
      name: string
      children?: Node[]
    }
    const tree: Node[] = [
      { id: 'p1', name: '父节点', children: [{ id: 'c1', name: '子节点' }] },
    ]
    const treeColumns: TableColumn<Node>[] = [{ key: 'name', title: '名称', field: 'name' }]
    const { getAllByRole, getByText, getByRole } = render(() => (
      <DataTable
        columns={treeColumns}
        data={tree}
        rowKey={row => row.id}
        childrenField="children"
      />
    ))

    expect(getAllByRole('row')).toHaveLength(2)

    fireEvent.click(getByRole('button', { name: '展开' }))
    expect(getAllByRole('row')).toHaveLength(3)
    expect(getByText('子节点')).toBeTruthy()

    fireEvent.click(getByRole('button', { name: '收起' }))
    expect(getAllByRole('row')).toHaveLength(2)
  })

  it('可编辑表格保存时回传合并草稿后的行', () => {
    const onSave = vi.fn()
    const editColumns: TableColumn<Row>[] = [
      {
        key: 'title',
        title: '标题',
        field: 'title',
        renderEditor: (draft, context) => (
          <InputField
            value={draft.title}
            aria-label="标题输入"
            onInput={value => context.setValue(value)}
          />
        ),
      },
      { key: 'status', title: '状态', field: 'status' },
    ]
    const { getAllByRole, getByRole, getByText } = render(() => (
      <DataTable
        columns={editColumns}
        data={rows}
        rowKey={row => row.id}
        editable
        onSave={onSave}
      />
    ))

    fireEvent.click(getAllByRole('button', { name: '编辑' })[0])
    const input = getByRole('textbox') as HTMLInputElement
    expect(input.value).toBe('作品一')

    fireEvent.input(input, { target: { value: '新标题' } })
    fireEvent.click(getByText('保存'))

    expect(onSave).toHaveBeenCalledWith({ id: 'r1', title: '新标题', status: '公开' })
    expect(getByText('作品一')).toBeTruthy()
  })

  it('virtual 只渲染窗口内的行，滚动后窗口跟随', async () => {
    const many: Row[] = Array.from({ length: 100 }, (_, index) => ({
      id: `r${index}`,
      title: `标题 ${index}`,
      status: '公开',
    }))
    const { container, getByText, queryByText } = render(() => (
      <DataTable
        columns={columns}
        data={many}
        rowKey={row => row.id}
        virtual={{ height: 300, rowHeight: 40, overscan: 0 }}
      />
    ))

    expect(getByText('标题 0')).toBeTruthy()
    expect(container.querySelectorAll('.ew-table__row').length).toBeLessThan(many.length)

    const viewport = container.querySelector('.ew-table__scroll') as HTMLDivElement
    Object.defineProperty(viewport, 'clientHeight', { value: 300, configurable: true })
    viewport.scrollTop = 2000
    fireEvent.scroll(viewport)
    await new Promise(resolve => requestAnimationFrame(() => resolve(undefined)))

    expect(queryByText('标题 0')).toBeNull()
    expect(getByText('标题 50')).toBeTruthy()
    expect(container.querySelectorAll('.ew-table__row')).toHaveLength(8)
  })

  it('showOverflowTooltip 给单元格加省略容器并切换固定布局', () => {
    const { container } = render(() => (
      <DataTable columns={columns} data={rows} rowKey={row => row.id} showOverflowTooltip />
    ))

    expect(container.querySelector('.ew-table__table--ellipsis')).toBeTruthy()
    // 两个数据列 × 2 行 / Two data columns across two rows
    expect(container.querySelectorAll('.ew-table__ellipsis')).toHaveLength(4)
  })

  it('列级 showOverflowTooltip 只包裹该列，并可覆盖表级设置', () => {
    const mixed: TableColumn<Row>[] = [
      { key: 'title', title: '标题', field: 'title', showOverflowTooltip: true },
      { key: 'status', title: '状态', field: 'status', showOverflowTooltip: false },
    ]
    const { container } = render(() => (
      <DataTable columns={mixed} data={rows} rowKey={row => row.id} showOverflowTooltip />
    ))

    const firstRow = container.querySelector('.ew-table__row') as HTMLElement
    const cells = firstRow.querySelectorAll('.ew-table__td')
    expect(cells[0].querySelector('.ew-table__ellipsis')).toBeTruthy()
    expect(cells[1].querySelector('.ew-table__ellipsis')).toBeNull()
  })

  it('只有真正溢出时才弹出 Tooltip', async () => {
    const { container } = render(() => (
      <DataTable columns={columns} data={rows} rowKey={row => row.id} showOverflowTooltip />
    ))
    const cell = container.querySelector('.ew-table__ellipsis') as HTMLSpanElement
    const truncated = vi.mocked(isTextTruncated)
    // persistent 默认为 true，隐藏后节点保留，只摘掉 visible 类 / persistent defaults to true, so hiding only drops the visible class
    const popper = () => document.body.querySelector('.ew-tooltip-popper')
    const visiblePopper = () => document.body.querySelector('.ewcp-tooltip--visible')

    truncated.mockReturnValue(false)
    fireEvent.pointerEnter(cell)
    await Promise.resolve()
    expect(popper()).toBeNull()

    truncated.mockReturnValue(true)
    fireEvent.pointerEnter(cell)
    await Promise.resolve()
    expect(visiblePopper()?.textContent).toContain('作品一')

    fireEvent.pointerLeave(cell)
    await Promise.resolve()
    expect(visiblePopper()).toBeNull()
  })
})
