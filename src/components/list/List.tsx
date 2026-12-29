import { For, Show, createContext, createMemo, createSignal, splitProps, useContext, type Accessor, type JSX } from 'solid-js'
import { isFunction, isString } from '@ew-color-picker/utils'
import { Empty } from '../empty'
import { Pagination } from '../pagination'
import { Skeleton } from '../skeleton'
import { createVirtualizer } from '../../headless/createVirtualizer'
import { cn } from '../../utils/cn'
import { devWarn } from '../../utils/logger'

export interface ListGrid {
  /** 列间距（px），默认 16 / Column gap in px; defaults to 16 */
  gutter?: number
  /**
   * 列数，默认 3；传 'auto-fit' 时按 minColumnWidth 自动计算列数
   * Column count, 3 by default; pass 'auto-fit' to derive the columns from minColumnWidth
   */
  column?: number | 'auto-fit'
  /** auto-fit 下的最小列宽（px），默认 220 / Minimum column width in auto-fit mode; defaults to 220 */
  minColumnWidth?: number
}

export interface ListVirtual {
  /** 滚动容器高度（px） / Scroll container height in px */
  height: number
  /**
   * 单条高度（px）：行高一致传数字；
   * Item height in px: pass a number when all rows share one height;
   * 行高不一致传 (index) => number，内部用前缀和定位窗口
   * pass (index) => number when heights differ, and a prefix sum locates the window internally.
   */
  itemHeight: number | ((index: number) => number)
  /** 窗口上下额外渲染的条数，默认 3 / Extra items rendered above and below the window; defaults to 3 */
  overscan?: number
}

export interface ListPagination {
  /** 每页条数，默认 10 / Items per page; defaults to 10 */
  pageSize?: number
  /** 受控当前页 / Controlled current page */
  current?: number
  onChange?: (page: number, pageSize: number) => void
}

export interface ListProps<T> {
  dataSource?: T[]
  renderItem?: (item: T, index: number) => JSX.Element
  header?: JSX.Element | string
  footer?: JSX.Element | string
  bordered?: boolean
  /** 是否显示分隔线，默认 true / Whether to show separator lines; defaults to true */
  split?: boolean
  size?: 'sm' | 'md' | 'lg'
  /** horizontal：操作在右侧；vertical：操作在内容下方 / horizontal: actions on the right; vertical: actions below the content */
  itemLayout?: 'horizontal' | 'vertical'
  /** 栅格布局 / Grid layout */
  grid?: ListGrid
  loading?: boolean
  /** 空状态内容，默认内置 Empty / Empty-state content; defaults to the built-in Empty */
  empty?: JSX.Element | string
  /** 底部分页，传 false 关闭 / Bottom pagination; pass false to disable */
  pagination?: false | ListPagination
  /**
   * 条目形态：default 保留内边距与分隔线；plain 去掉包裹层，还原成带项目符号的语义清单
   * Item shape: default keeps padding and separators, while plain drops the wrappers and
   * restores a bulleted semantic list
   */
  variant?: 'default' | 'plain'
  /**
   * 固定行高虚拟滚动：只渲染窗口内的条目。
   * Fixed-height virtual scrolling: renders only the items inside the window.
   * 与 children / grid / pagination 互斥，同时使用会被忽略并给出开发环境告警。
   * Mutually exclusive with children / grid / pagination; when combined it is ignored and a dev warning is emitted.
   */
  virtual?: ListVirtual
  class?: string
  /** 手动组合 ListItem 时使用，与 dataSource 二选一 / Use when composing ListItem manually; mutually exclusive with dataSource */
  children?: JSX.Element
}

export interface ListItemProps extends Omit<JSX.IntrinsicElements['li'], 'children'> {
  /** 操作组，渲染在条目右侧（vertical 布局时在内容下方） / Action group rendered on the item's right (below the content in vertical layout) */
  actions?: JSX.Element[]
  /** 附加内容，固定在条目最右侧 / Extra content pinned to the item's far right */
  extra?: JSX.Element
  /** 条目形态，优先于 List 的同名属性；plain 下 actions / extra 不渲染 / Item shape that wins over the List prop; actions / extra are not rendered in plain mode */
  variant?: 'default' | 'plain'
  children?: JSX.Element
}

export interface ListItemMetaProps {
  avatar?: JSX.Element
  title?: JSX.Element | string
  description?: JSX.Element | string
  class?: string
}

/**
 * 列表条目：语义上用 li，套 Button/div 会破坏 ul > li 结构，因此保留原生标签。
 * List item: uses li semantically; wrapping it in Button/div would break the ul > li structure, so the native tag is kept.
 */
// Context 传访问器而不是字符串快照，外层 variant 变化时条目才能跟着切换
// The context carries an accessor instead of a string snapshot so items follow the outer variant when it changes
const ListVariantContext = createContext<Accessor<'default' | 'plain'>>(() => 'default' as const)

function ListItemRoot(props: ListItemProps) {
  const [local, rest] = splitProps(props, ['actions', 'extra', 'variant', 'class', 'children'])
  // 未显式指定 variant 时跟随外层 List，避免 <List variant="plain"> 里的条目退回默认形态
  // Without an explicit variant the item follows the enclosing List, so items inside a plain List
  // do not fall back to the default shape
  const inherited = useContext(ListVariantContext)
  const variant = () => local.variant ?? inherited()
  const plain = () => variant() === 'plain'
  // JSX prop 读取即新建组件实例：三目与分支、Show 判断与插入各读一次，
  // 水合阶段就会多建游离 DOM 并多消耗 hydration key，这里统一读一份。
  // JSX props instantiate on every read; the ternary plus branch, or the Show condition plus
  // insertion, would create detached DOM during hydration and eat hydration keys, so they share
  // one memoized instance here.
  const children = createMemo(() => local.children)
  // plain 模式只输出 children，extra / actions 不参与渲染：此时不读取，避免创建服务端没有的节点
  // Plain mode renders children only, so extra / actions stay unread and no node is created
  const extra = createMemo(() => (plain() ? undefined : local.extra))
  const actions = createMemo(() => (plain() ? undefined : local.actions))

  return (
    <li
      {...rest}
      class={cn(
        'ew-list__item',
        plain() && 'ew-list__item--plain',
        local.variant === 'default' && 'ew-list__item--default',
        local.class,
      )}
    >
      {plain() ? (
        children()
      ) : (
        <>
          <div class="ew-list__main">{children()}</div>
          <Show when={extra()}>
            <div class="ew-list__extra">{extra()}</div>
          </Show>
          <Show when={actions()?.length}>
            <ul class="ew-list__actions">
              <For each={actions()}>{action => <li class="ew-list__action">{action}</li>}</For>
            </ul>
          </Show>
        </>
      )}
    </li>
  )
}

/** 条目元信息：头像 + 标题 + 描述 / Item meta: avatar + title + description */
function ListItemMetaRoot(props: ListItemMetaProps) {
  const [local] = splitProps(props, ['avatar', 'title', 'description', 'class'])
  const avatar = createMemo(() => local.avatar)
  const title = createMemo(() => local.title)
  const description = createMemo(() => local.description)
  return (
    <div class={cn('ew-list__meta', local.class)}>
      <Show when={avatar()}>
        <div class="ew-list__avatar">{avatar()}</div>
      </Show>
      <div class="ew-list__meta-content">
        <Show when={title()}>
          <div class="ew-list__title">{title()}</div>
        </Show>
        <Show when={description()}>
          <div class="ew-list__description">{description()}</div>
        </Show>
      </div>
    </div>
  )
}

function ListRoot<T>(props: ListProps<T>) {
  const [local] = splitProps(props, [
    'dataSource',
    'renderItem',
    'header',
    'footer',
    'bordered',
    'split',
    'size',
    'itemLayout',
    'grid',
    'loading',
    'empty',
    'pagination',
    'variant',
    'virtual',
    'class',
    'children',
  ])
  const [innerPage, setInnerPage] = createSignal(1)
  const [viewportEl, setViewportEl] = createSignal<HTMLDivElement>()

  const source = () => local.dataSource ?? []
  const pageSize = () => (local.pagination ? (local.pagination.pageSize ?? 10) : source().length)
  const page = () => (local.pagination ? (local.pagination.current ?? innerPage()) : 1)
  // JSX prop 读取即新建组件实例，下面的条件判断与渲染各读一次会多建游离 DOM 并多消耗
  // hydration key，这里统一读一份。
  // JSX props instantiate on every read, and the conditions below read them once more than the
  // render does, creating detached DOM during hydration and eating hydration keys; these memos
  // keep a single instance.
  const header = createMemo(() => local.header)
  const footer = createMemo(() => local.footer)
  /** 真正的空状态：不在加载中、没有数据、也没有手写 children / The real empty state: not loading, no data, no manual children */
  const isEmpty = () => !local.loading && source().length === 0 && local.children === undefined
  // 只有空状态分支才读取 empty，其他分支读它会在水合阶段建出服务端没有的节点
  // Only the empty branch reads `empty`; reading it elsewhere would build nodes the server never emitted
  const empty = createMemo(() => (isEmpty() ? local.empty : undefined))

  const pageItems = createMemo(() => {
    if (!local.pagination) return source()
    const start = (Math.max(1, page()) - 1) * pageSize()
    return source().slice(start, start + pageSize())
  })

  let warnedVirtual = false
  /** 虚拟滚动配置；与 children / grid / pagination 冲突时返回 undefined / Virtual scrolling config; returns undefined when it conflicts with children / grid / pagination */
  const virtualConfig = createMemo(() => {
    const config = local.virtual
    if (!config) return undefined
    const conflict = local.children
      ? 'children'
      : local.grid
        ? 'grid'
        : local.pagination
          ? 'pagination'
          : ''
    if (conflict) {
      if (!warnedVirtual) {
        warnedVirtual = true
        devWarn(`List: "virtual" is ignored because "${conflict}" is used at the same time.`)
      }
      return undefined
    }
    return config
  })

  const virtualizer = createVirtualizer({
    count: () => (virtualConfig() ? source().length : 0),
    itemHeight: (index: number) => {
      const height = virtualConfig()?.itemHeight ?? 1
      return isFunction(height) ? height(index) : height
    },
    container: () => viewportEl(),
    overscan: () => virtualConfig()?.overscan ?? 3,
  })

  const virtualItems = createMemo(() => {
    if (!virtualConfig()) return []
    const { start, end } = virtualizer.range()
    return source().slice(start, end)
  })

  const renderListItem = (item: T, index: number) =>
    local.renderItem ? (
      local.renderItem(item, index)
    ) : (
      <ListItemRoot variant={local.variant}>
        <ListItemMetaRoot title={String(item)} />
      </ListItemRoot>
    )

  const changePage = (next: number) => {
    setInnerPage(next)
    if (local.pagination) local.pagination.onChange?.(next, pageSize())
  }

  const showPager = () => !!local.pagination && source().length > pageSize()

  return (
    <ListVariantContext.Provider value={() => local.variant ?? 'default'}>
      <div
        class={cn(
        'ew-list',
        local.bordered && 'ew-list--bordered',
        local.split === false && 'ew-list--no-split',
        local.variant === 'plain' && 'ew-list--plain',
        local.size === 'sm' && 'ew-list--sm',
        local.size === 'lg' && 'ew-list--lg',
        local.itemLayout === 'vertical' && 'ew-list--vertical',
        local.grid && 'ew-list--grid',
        local.grid?.column === 'auto-fit' && 'ew-list--grid-auto',
        local.class,
      )}
      style={
        local.grid
          ? {
              '--ew-list-columns': String(local.grid.column ?? 3),
              '--ew-list-min-column': `${local.grid.minColumnWidth ?? 220}px`,
              '--ew-list-gutter': `${local.grid.gutter ?? 16}px`,
            }
          : undefined
      }
    >
      <Show when={header()}>
        <div class="ew-list__header">{header()}</div>
      </Show>

      <Show
        when={!local.loading}
        fallback={
          <div class="ew-list__loading">
            <Skeleton avatar rows={2} />
          </div>
        }
      >
        <Show
          when={source().length > 0 || local.children}
          fallback={
            <div class="ew-list__empty">
              {isString(empty()) ? empty() : (empty() ?? <Empty size="sm" />)}
            </div>
          }
        >
          <Show
            when={!local.children}
            fallback={<ul class="ew-list__items">{local.children}</ul>}
          >
            <Show
              when={virtualConfig()}
              fallback={
                <ul class="ew-list__items">
                  <For each={pageItems()}>{(item, index) => renderListItem(item, index())}</For>
                </ul>
              }
            >
              {config => (
                <div
                  class="ew-list__viewport"
                  ref={el => setViewportEl(el)}
                  style={{ height: `${config().height}px` }}
                >
                  <ul
                    class="ew-list__items"
                    style={{
                      'padding-top': `${virtualizer.offset().top}px`,
                      'padding-bottom': `${virtualizer.offset().bottom}px`,
                    }}
                  >
                    <For each={virtualItems()}>
                      {(item, index) => renderListItem(item, virtualizer.range().start + index())}
                    </For>
                  </ul>
                </div>
              )}
            </Show>
          </Show>
        </Show>

        <Show when={showPager()}>
          <div class="ew-list__pagination">
            <Pagination
              page={page()}
              pageSize={pageSize()}
              total={source().length}
              onChange={changePage}
            />
          </div>
        </Show>
      </Show>

      <Show when={footer()}>
        <div class="ew-list__footer">{footer()}</div>
      </Show>
      </div>
    </ListVariantContext.Provider>
  )
}

export const ListItem = Object.assign(ListItemRoot, { Meta: ListItemMetaRoot })
export const List = Object.assign(ListRoot, { Item: ListItem })
export { ListItemMetaRoot as ListItemMeta }
