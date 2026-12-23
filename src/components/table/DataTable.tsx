import { For, Show, createMemo, createSignal, type JSX } from 'solid-js'
import { isNumber, isTextTruncated } from '@ew-color-picker/utils'
import { useLocale } from '../../locale'
import { createVirtualizer } from '../../headless/createVirtualizer'
import { cn } from '../../utils/cn'
import { Button } from '../button'
import { Checkbox } from '../checkbox'
import { Icon } from '../icon'
import { Tooltip } from '../tooltip'

export type TableSortOrder = 'asc' | 'desc'

export interface TableSort {
  key: string
  order: TableSortOrder
}

/** 编辑态下单元格的上下文：草稿行、更新与提交入口 / Cell context while editing: draft row plus update and submit entry points */
export interface TableEditorContext<T> {
  /** 当前行草稿 / Draft of the current row */
  draft: T
  /** 更新本列 field 对应的值 / Update the value behind this column's field */
  setValue: (value: unknown) => void
  /** 局部更新整行草稿 / Patch the whole draft row */
  setDraft: (patch: Partial<T>) => void
  /** 提交当前行 / Commit the current row */
  save: () => void
  /** 取消当前行编辑 / Cancel editing the current row */
  cancel: () => void
}

export interface TableColumn<T> {
  key: string
  title: string
  width?: string
  align?: 'left' | 'center' | 'right'
  render?: (row: T, index: number) => JSX.Element
  field?: keyof T
  /** 排序：true 按 field 值比较，也可传自定义比较函数 / Sorting: true compares field values, or pass a custom comparator */
  sorter?: boolean | ((a: T, b: T) => number)
  /** 编辑态下该列渲染的控件 / Control rendered in this column while editing */
  renderEditor?: (row: T, context: TableEditorContext<T>) => JSX.Element
  /**
   * 单元格溢出时省略并显示提示，覆盖表级 showOverflowTooltip（0.0.13 新增）
   * Clamp the cell and reveal a tooltip on overflow; overrides the table-level
   * showOverflowTooltip (added in 0.0.13)
   */
  showOverflowTooltip?: boolean
}

export interface DataTableProps<T> {
  columns: TableColumn<T>[]
  data: T[]
  /** 行唯一标识 / Unique row key */
  rowKey: (row: T) => string
  loading?: boolean
  emptyText?: string
  /** 是否开启行选择 / Enable row selection */
  selectable?: boolean
  selectedKeys?: string[]
  onSelect?: (key: string, checked: boolean) => void
  onSelectAll?: (checked: boolean) => void
  allChecked?: boolean
  someChecked?: boolean
  /** 子节点字段名，传入后按树形展开渲染 / Name of the children field; when set, rows render as an expandable tree */
  childrenField?: keyof T
  /** 展开的行 key（受控） / Expanded row keys (controlled) */
  expandedKeys?: string[]
  /** 非受控初始展开行 / Initial expanded rows when uncontrolled */
  defaultExpandedKeys?: string[]
  onExpand?: (key: string, expanded: boolean) => void
  /** 受控排序字段 / Controlled sort key */
  sortKey?: string
  sortOrder?: TableSortOrder
  /** 非受控初始排序 / Initial sort when uncontrolled */
  defaultSort?: TableSort
  /** 点击表头时回调，order 为 null 表示取消排序 / Header click callback; a null order means sorting is cleared */
  onSortChange?: (key: string, order: TableSortOrder | null) => void
  /** 开启行编辑，需在列上配置 renderEditor / Enable inline row editing; columns must define renderEditor */
  editable?: boolean
  /** 编辑中的行 key（受控） / Keys of the rows being edited (controlled) */
  editingKeys?: string[]
  /** 非受控初始编辑行 / Initially edited rows when uncontrolled */
  defaultEditingKeys?: string[]
  onEditingChange?: (keys: string[]) => void
  /** 保存某行，row 为合并草稿后的数据 / Save a row; row is the data merged with its draft */
  onSave?: (row: T) => void
  onCancel?: (key: string) => void
  /**
   * 固定行高虚拟滚动：只渲染窗口内的行，表头吸顶。
   * Fixed-row-height virtual scrolling: only rows inside the window are rendered and the header sticks.
   * 树形展开 / 排序后的行数同样参与窗口计算。
   * Tree expansion and post-sort row counts both feed the window calculation.
   */
  virtual?: {
    /** 滚动容器高度（px） / Scroll container height in px */
    height: number
    /** 行高（px），行高不一致时传 (index) => number / Row height in px; pass (index) => number when heights differ */
    rowHeight: number | ((index: number) => number)
    /** 上下额外渲染的行数，默认 3 / Extra rows rendered above and below, defaults to 3 */
    overscan?: number
  }
  /**
   * 单元格内容溢出时省略，并在悬停时显示提示，默认关闭。
   * 开启后表格切到固定布局，列宽由 width 或均分决定；列上的同名选项可单独覆盖（0.0.13 新增）
   * Clamp overflowing cells and reveal a tooltip on hover; off by default. Enabling it switches
   * the table to a fixed layout, so widths come from width or an even split; a column-level
   * switch overrides it per column (added in 0.0.13)
   */
  showOverflowTooltip?: boolean
  class?: string
}

interface FlatRow<T> {
  row: T
  key: string
  level: number
  expandable: boolean
}

const compareValues = (a: unknown, b: unknown) => {
  if (a === b) return 0
  if (a == null) return -1
  if (b == null) return 1
  if (isNumber(a) && isNumber(b)) return a - b
  return String(a).localeCompare(String(b))
}

/**
 * 标准数据表格：列定义、行选择、排序、树形展开、行编辑、加载与空态。
 * Standard data table: column definitions, row selection, sorting, tree expansion, inline editing, loading and empty states.
 * 需要「PC 表格 + 移动端卡片」的响应式组合请用 PcMobData。
 * For a responsive "desktop table + mobile card" combo use PcMobData instead.
 */
export function DataTable<T>(props: DataTableProps<T>) {
  const t = useLocale()
  const columns = () => props.columns ?? []
  const [innerSort, setInnerSort] = createSignal<TableSort | undefined>(props.defaultSort)
  const [innerExpanded, setInnerExpanded] = createSignal<string[]>(props.defaultExpandedKeys ?? [])
  const [innerEditing, setInnerEditing] = createSignal<string[]>(props.defaultEditingKeys ?? [])
  const [drafts, setDrafts] = createSignal<Record<string, T>>({})

  const sort = (): TableSort | undefined =>
    props.sortKey && props.sortOrder
      ? { key: props.sortKey, order: props.sortOrder }
      : props.sortKey
        ? undefined
        : innerSort()

  const childrenOf = (row: T): T[] => {
    const field = props.childrenField
    if (!field) return []
    const value = row[field] as unknown
    return Array.isArray(value) ? (value as T[]) : []
  }

  const comparator = (a: T, b: T) => {
    const state = sort()
    if (!state) return 0
    const column = columns().find(item => item.key === state.key)
    if (!column?.sorter) return 0
    if (typeof column.sorter === 'function') return column.sorter(a, b)
    const field = column.field
    return compareValues(field ? a[field] : undefined, field ? b[field] : undefined)
  }

  /** 排序只作用于同层节点，子节点跟随父节点重排 / Sorting applies within each level only; children reorder along with their parent */
  const sortRows = (rows: T[]): T[] => {
    const state = sort()
    const field = props.childrenField
    if (!state || !columns().some(column => column.key === state.key && column.sorter)) return rows
    const factor = state.order === 'desc' ? -1 : 1
    return [...rows]
      .sort((a, b) => comparator(a, b) * factor)
      .map(row => {
        const children = childrenOf(row)
        if (!field || !children.length) return row
        const next = { ...row } as Record<string, unknown>
        next[field as string] = sortRows(children)
        return next as T
      })
  }

  const isExpanded = (key: string) => (props.expandedKeys ?? innerExpanded()).includes(key)
  const isEditing = (key: string) => (props.editingKeys ?? innerEditing()).includes(key)
  const checked = (row: T) => props.selectedKeys?.includes(props.rowKey(row)) ?? false
  const columnsCount = () =>
    columns().length + (props.selectable ? 1 : 0) + (props.editable ? 1 : 0)

  const flatten = (rows: T[], level = 0): FlatRow<T>[] => {
    const build = (row: T): FlatRow<T> => {
      const key = props.rowKey(row)
      const children = childrenOf(row)
      return { row, key, level, expandable: children.length > 0 }
    }
    if (!props.childrenField) return rows.map(row => ({ ...build(row), level: 0 }))
    return rows.flatMap(row => {
      const item = build(row)
      if (!item.expandable || !isExpanded(item.key)) return [item]
      return [item, ...flatten(childrenOf(row), level + 1)]
    })
  }

  const flatRows = createMemo(() => flatten(sortRows(props.data)))

  const [viewportEl, setViewportEl] = createSignal<HTMLDivElement>()
  const virtualEnabled = () => Boolean(props.virtual) && !props.loading
  const virtualizer = createVirtualizer({
    count: () => (virtualEnabled() ? flatRows().length : 0),
    itemHeight: (index: number) => {
      const rowHeight = props.virtual?.rowHeight ?? 1
      return typeof rowHeight === 'function' ? rowHeight(index) : rowHeight
    },
    container: () => viewportEl(),
    overscan: () => props.virtual?.overscan ?? 3,
  })
  const windowStart = () => (virtualEnabled() ? virtualizer.range().start : 0)
  const windowRows = createMemo(() => {
    if (!virtualEnabled()) return flatRows()
    const { start, end } = virtualizer.range()
    return flatRows().slice(start, end)
  })

  const cellContent = (column: TableColumn<T>, row: T, index: number) => {
    if (column.render) return column.render(row, index)
    if (column.field) return row[column.field] as JSX.Element
    return ''
  }

  const updateEditing = (keys: string[]) => {
    if (!props.editingKeys) setInnerEditing(keys)
    props.onEditingChange?.(keys)
  }

  const updateDraft = (row: T, key: string, patch: Partial<T>) => {
    setDrafts(prev => ({ ...prev, [key]: { ...(prev[key] ?? row), ...patch } }))
  }

  const startEdit = (row: T, key: string) => {
    setDrafts(prev => ({ ...prev, [key]: { ...(prev[key] ?? row) } }))
    if (!isEditing(key)) updateEditing([...(props.editingKeys ?? innerEditing()), key])
  }

  const cancelEdit = (key: string) => {
    setDrafts(prev => {
      const next = { ...prev }
      delete next[key]
      return next
    })
    updateEditing((props.editingKeys ?? innerEditing()).filter(item => item !== key))
    props.onCancel?.(key)
  }

  const saveEdit = (row: T, key: string) => {
    props.onSave?.(drafts()[key] ?? row)
    cancelEdit(key)
  }

  const editorContext = (row: T, key: string, column: TableColumn<T>): TableEditorContext<T> => {
    const draft = drafts()[key] ?? row
    return {
      draft,
      setValue: value => {
        if (!column.field) return
        updateDraft(row, key, { [column.field]: value } as Partial<T>)
      },
      setDraft: patch => updateDraft(row, key, patch),
      save: () => saveEdit(row, key),
      cancel: () => cancelEdit(key),
    }
  }

  /** 列级开关优先，缺省跟随表级设置 / A column-level switch wins, otherwise the table-level setting applies */
  const usesOverflowTooltip = (column: TableColumn<T>) =>
    column.showOverflowTooltip ?? props.showOverflowTooltip ?? false

  /** 任一列显式开启也要切到固定布局，否则省略号不会生效 / Any column-level enable also needs the fixed layout, otherwise the ellipsis never kicks in */
  const tableUsesOverflowTooltip = () =>
    Boolean(props.showOverflowTooltip) ||
    columns().some(column => column.showOverflowTooltip === true)

  /**
   * 悬停时才测量：只有内容真的溢出才弹出提示，短文本不打扰。
   * 判定复用 utils 的 isTextTruncated，它用 Range 宽度比较，规避了 Firefox 下 scrollWidth 的已知偏差。
   * 整个表格只挂一个 Tooltip，用虚拟锚点定位到当前单元格，避免每个单元格都建实例。
   * Measure on hover so only really overflowing cells pop a tooltip. Detection reuses utils'
   * isTextTruncated, which compares Range widths and avoids the known Firefox scrollWidth bug.
   * The table mounts a single Tooltip and anchors it to the hovered cell, so cells never own instances.
   */
  const [overflowTip, setOverflowTip] = createSignal<{ anchor: HTMLElement; text: string }>()

  const revealOverflowTip: JSX.EventHandler<HTMLSpanElement, PointerEvent> = event => {
    const element = event.currentTarget
    const text = (element.textContent ?? '').trim()
    setOverflowTip(text && isTextTruncated(element) ? { anchor: element, text } : undefined)
  }

  const hideOverflowTip = () => setOverflowTip(undefined)

  const renderCell = (column: TableColumn<T>, flat: FlatRow<T>, index: number) => {
    if (props.editable && isEditing(flat.key) && column.renderEditor) {
      return column.renderEditor(drafts()[flat.key] ?? flat.row, editorContext(flat.row, flat.key, column))
    }
    const content = cellContent(column, flat.row, index)
    if (!usesOverflowTooltip(column)) return content
    return (
      <span
        class="ew-table__ellipsis"
        onPointerEnter={revealOverflowTip}
        onPointerLeave={hideOverflowTip}
      >
        {content}
      </span>
    )
  }

  const toggleExpand = (key: string) => {
    const current = props.expandedKeys ?? innerExpanded()
    const next = current.includes(key) ? current.filter(item => item !== key) : [...current, key]
    if (!props.expandedKeys) setInnerExpanded(next)
    props.onExpand?.(key, next.includes(key))
  }

  const toggleSort = (column: TableColumn<T>) => {
    if (!column.sorter) return
    const current = sort()
    const next: TableSortOrder | null =
      current?.key !== column.key ? 'asc' : current.order === 'asc' ? 'desc' : null
    if (!props.sortKey) setInnerSort(next ? { key: column.key, order: next } : undefined)
    props.onSortChange?.(column.key, next)
  }

  const ariaSort = (column: TableColumn<T>) => {
    if (!column.sorter) return undefined
    const current = sort()
    if (current?.key !== column.key) return 'none'
    return current.order === 'asc' ? 'ascending' : 'descending'
  }

  const sortIcon = (column: TableColumn<T>) => {
    const current = sort()
    if (current?.key !== column.key) return 'sort' as const
    return current.order === 'asc' ? ('arrow-up' as const) : ('arrow-down' as const)
  }

  return (
    <div class={cn('ew-table', props.class)}>
      <div
        class="ew-table__scroll"
        ref={el => setViewportEl(el)}
        style={props.virtual ? { height: `${props.virtual.height}px`, 'overflow-y': 'auto' } : undefined}
      >
        <table
          class={cn(
            'ew-table__table',
            virtualEnabled() && 'ew-table__table--virtual',
            tableUsesOverflowTooltip() && 'ew-table__table--ellipsis',
          )}
        >
          <thead>
            <tr>
              <Show when={props.selectable}>
                <th class="ew-table__th ew-table__check" style={{ width: '36px' }}>
                  <Checkbox
                    checked={props.allChecked ?? false}
                    indeterminate={(props.someChecked ?? false) && !(props.allChecked ?? false)}
                    ariaLabel={t.table.selectAll}
                    onChange={next => props.onSelectAll?.(next)}
                  />
                </th>
              </Show>
              <For each={columns()}>
                {column => (
                  <th
                    class={cn('ew-table__th', column.sorter && 'ew-table__th--sortable')}
                    style={{ width: column.width, 'text-align': column.align ?? 'left' }}
                    aria-sort={ariaSort(column)}
                  >
                    <Show when={column.sorter} fallback={column.title}>
                      <Button
                        variant="text"
                        size="sm"
                        class={cn(
                          'ew-table__sorter',
                          sort()?.key === column.key && 'ew-table__sorter--active',
                        )}
                        aria-label={`${t.table.sort} ${column.title}`}
                        onClick={() => toggleSort(column)}
                      >
                        {column.title}
                        <Icon name={sortIcon(column)} size="xs" class="ew-table__sorter-icon" />
                      </Button>
                    </Show>
                  </th>
                )}
              </For>
              <Show when={props.editable}>
                <th class="ew-table__th ew-table__actions" style={{ width: '140px' }}>
                  {t.table.actions}
                </th>
              </Show>
            </tr>
          </thead>
          <tbody>
            <Show when={props.loading}>
              <tr>
                <td class="ew-table__loading" colSpan={columnsCount()}>
                  {t.table.loading}
                </td>
              </tr>
            </Show>
            <Show when={!props.loading}>
              <Show when={virtualEnabled()}>
                <tr class="ew-table__spacer" aria-hidden="true">
                  <td
                    colSpan={columnsCount()}
                    style={{ height: `${virtualizer.offset().top}px`, padding: '0', border: '0' }}
                  />
                </tr>
              </Show>
              <For each={windowRows()}>
                {(flat, index) => {
                  const rowIndex = () => index() + windowStart()

                  return (
                    <tr class={cn('ew-table__row', isEditing(flat.key) && 'ew-table__row--editing')}>
                      <Show when={props.selectable}>
                        <td class="ew-table__td ew-table__check">
                          <Checkbox
                            checked={checked(flat.row)}
                            ariaLabel={t.table.selectRow}
                            onChange={next => props.onSelect?.(flat.key, next)}
                          />
                        </td>
                      </Show>
                      <For each={columns()}>
                        {(column, columnIndex) => (
                          <td
                            class="ew-table__td"
                            style={{ width: column.width, 'text-align': column.align ?? 'left' }}
                          >
                            <Show
                              when={props.childrenField && columnIndex() === 0}
                              fallback={renderCell(column, flat, rowIndex())}
                            >
                              <div
                                class="ew-table__tree"
                                style={{ 'padding-left': `${flat.level * 16}px` }}
                              >
                                <Show
                                  when={flat.expandable}
                                  fallback={<span class="ew-table__indent" aria-hidden="true" />}
                                >
                                  <Button
                                    variant="text"
                                    size="sm"
                                    class={cn(
                                      'ew-table__expander',
                                      isExpanded(flat.key) && 'ew-table__expander--open',
                                    )}
                                    aria-label={
                                      isExpanded(flat.key) ? t.table.collapse : t.table.expand
                                    }
                                    aria-expanded={isExpanded(flat.key)}
                                    onClick={() => toggleExpand(flat.key)}
                                  >
                                    <Icon
                                      name="chevron-right"
                                      size="xs"
                                      class="ew-table__expander-icon"
                                    />
                                  </Button>
                                </Show>
                                <span class="ew-table__tree-content">
                                  {renderCell(column, flat, rowIndex())}
                                </span>
                              </div>
                            </Show>
                          </td>
                        )}
                      </For>
                      <Show when={props.editable}>
                        <td class="ew-table__td ew-table__actions">
                          <div class="ew-table__cell-actions">
                            <Show
                              when={isEditing(flat.key)}
                              fallback={
                                <Button
                                  variant="link"
                                  size="sm"
                                  onClick={() => startEdit(flat.row, flat.key)}
                                >
                                  {t.table.edit}
                                </Button>
                              }
                            >
                              <Button
                                variant="link"
                                size="sm"
                                onClick={() => saveEdit(flat.row, flat.key)}
                              >
                                {t.table.save}
                              </Button>
                              <Button variant="link" size="sm" onClick={() => cancelEdit(flat.key)}>
                                {t.table.cancel}
                              </Button>
                            </Show>
                          </div>
                        </td>
                      </Show>
                    </tr>
                  )
                }}
              </For>
              <Show when={virtualEnabled()}>
                <tr class="ew-table__spacer" aria-hidden="true">
                  <td
                    colSpan={columnsCount()}
                    style={{ height: `${virtualizer.offset().bottom}px`, padding: '0', border: '0' }}
                  />
                </tr>
              </Show>
            </Show>
          </tbody>
        </table>
      </div>
      <Show when={!props.loading && props.data.length === 0}>
        <div class="ew-table__empty">{props.emptyText ?? t.table.empty}</div>
      </Show>
      <Show when={tableUsesOverflowTooltip()}>
        <Tooltip
          content={overflowTip()?.text}
          visible={Boolean(overflowTip())}
          placement="top"
          hostStyle={{ display: 'contents' }}
          options={{
            virtualTriggering: true,
            virtualRef: overflowTip()?.anchor ?? null,
          }}
        />
      </Show>
    </div>
  )
}