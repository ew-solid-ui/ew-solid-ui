import { For, Show, createSignal, splitProps, type JSX } from 'solid-js'
import {
  Button,
  DataTable,
  InputField,
  Pagination,
  Segmented,
  Select,
  cn,
  useLocale,
  type SelectOption,
  type TableColumn,
} from 'ew-solid-ui'

export type ProTableDensity = 'default' | 'middle' | 'small'

export interface ProTableQueryField {
  name: string
  label?: string
  /** 查询控件类型，默认 text */
  control?: 'text' | 'select' | 'date' | 'number'
  placeholder?: string
  options?: SelectOption[]
}

export interface ProTablePagination {
  page: number
  pageSize: number
  total: number
  onChange: (page: number) => void
}

export interface ProTableProps<T> {
  columns: TableColumn<T>[]
  data: T[]
  rowKey: (row: T) => string
  loading?: boolean
  title?: JSX.Element | string
  /** 工具栏右侧自定义操作 */
  toolbar?: JSX.Element
  /** 查询区字段 */
  query?: ProTableQueryField[]
  defaultQueryValues?: Record<string, string>
  onSearch?: (values: Record<string, string>) => void
  onReset?: () => void
  density?: ProTableDensity
  defaultDensity?: ProTableDensity
  onDensityChange?: (density: ProTableDensity) => void
  pagination?: ProTablePagination
  selectable?: boolean
  selectedKeys?: string[]
  onSelect?: (key: string, checked: boolean) => void
  onSelectAll?: (checked: boolean) => void
  allChecked?: boolean
  someChecked?: boolean
  emptyText?: string
  /**
   * 单元格内容溢出时截断为省略号并悬停提示，透传给 DataTable（0.0.7 新增）
   * Clamp overflowing cells and reveal a tooltip on hover; forwarded to DataTable (added in 0.0.7)
   */
  showOverflowTooltip?: boolean
  class?: string
}

/** 高级表格：查询区 + 工具栏 + 密度切换 + 分页，表格主体复用 DataTable */
export function ProTable<T>(props: ProTableProps<T>) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'columns',
    'data',
    'rowKey',
    'loading',
    'title',
    'toolbar',
    'query',
    'defaultQueryValues',
    'onSearch',
    'onReset',
    'density',
    'defaultDensity',
    'onDensityChange',
    'pagination',
    'selectable',
    'selectedKeys',
    'onSelect',
    'onSelectAll',
    'allChecked',
    'someChecked',
    'emptyText',
    'showOverflowTooltip',
    'class',
  ])

  const [innerQuery, setInnerQuery] = createSignal<Record<string, string>>(
    local.defaultQueryValues ?? {},
  )
  const [innerDensity, setInnerDensity] = createSignal<ProTableDensity>(
    local.defaultDensity ?? 'default',
  )

  const density = () => local.density ?? innerDensity()
  const queryValues = () => innerQuery()

  const densityOptions = () => [
    { label: t.pro.densityDefault, value: 'default' },
    { label: t.pro.densityMiddle, value: 'middle' },
    { label: t.pro.densitySmall, value: 'small' },
  ]

  const changeDensity = (value: string) => {
    const next = value as ProTableDensity
    setInnerDensity(next)
    local.onDensityChange?.(next)
  }

  const setQueryValue = (name: string, value: string) => {
    setInnerQuery(prev => ({ ...prev, [name]: value }))
  }

  const search = () => local.onSearch?.(queryValues())

  const reset = () => {
    setInnerQuery({})
    local.onReset?.()
  }

  const queryControl = (field: ProTableQueryField) => {
    switch (field.control ?? 'text') {
      case 'select':
        return (
          <Select
            value={queryValues()[field.name] ?? ''}
            options={field.options ?? []}
            placeholder={field.placeholder ?? field.label}
            onSelect={value => setQueryValue(field.name, value)}
          />
        )
      default:
        return (
          <InputField
            type={field.control === 'date' ? 'date' : field.control === 'number' ? 'number' : 'text'}
            placeholder={field.placeholder ?? field.label}
            value={queryValues()[field.name] ?? ''}
            onInput={value => setQueryValue(field.name, value)}
            onKeyDown={event => {
              if (event.key === 'Enter') search()
            }}
          />
        )
    }
  }

  return (
    <div class={cn('ew-pro-table', `ew-pro-table--${density()}`, local.class)}>
      <Show when={local.query?.length}>
        <div class="ew-pro-table__query">
          <For each={local.query}>
            {field => (
              <div class="ew-pro-table__query-item">
                <Show when={field.label}>
                  <span class="ew-pro-table__query-label">{field.label}</span>
                </Show>
                {queryControl(field)}
              </div>
            )}
          </For>
          <div class="ew-pro-table__query-actions">
            <Button variant="primary" onClick={search}>
              {t.pro.search}
            </Button>
            <Button onClick={reset}>{t.pro.reset}</Button>
          </div>
        </div>
      </Show>

      <div class="ew-pro-table__header">
        <div class="ew-pro-table__title">{local.title}</div>
        <div class="ew-pro-table__toolbar">
          {local.toolbar}
          <span class="ew-pro-table__density" title={t.pro.density}>
            <Segmented
              size="sm"
              options={densityOptions()}
              value={density()}
              onChange={changeDensity}
            />
          </span>
        </div>
      </div>

      <DataTable
        columns={local.columns}
        data={local.data}
        rowKey={local.rowKey}
        loading={local.loading}
        emptyText={local.emptyText}
        selectable={local.selectable}
        selectedKeys={local.selectedKeys}
        onSelect={local.onSelect}
        onSelectAll={local.onSelectAll}
        allChecked={local.allChecked}
        someChecked={local.someChecked}
        showOverflowTooltip={local.showOverflowTooltip}
      />

      <Show when={local.pagination}>
        {pagination => (
          <div class="ew-pro-table__footer">
            <Pagination
              page={pagination().page}
              pageSize={pagination().pageSize}
              total={pagination().total}
              onChange={pagination().onChange}
            />
          </div>
        )}
      </Show>
    </div>
  )
}
