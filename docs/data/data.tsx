import { For, Show, createMemo, createSignal, onMount } from 'solid-js'
import {
  Avatar,
  Button,
  Calendar,
  Card,
  Carousel,
  Collapse,
  DataTable,
  Descriptions,
  Dropdown,
  Empty,
  Icon,
  InputField,
  List,
  Link,
  Menu,
  Pagination,
  PcMobData,
  Progress,
  QRCode,
  Segmented,
  Statistic,
  StatusBadge,
  Tabs,
  Tag,
  Text,
  Timeline,
  Watermark,
  toast,
  type BadgeTone,
  type CarouselEffect,
  type PcMobDataColumn,
  type TableColumn,
} from 'ew-solid-ui'
import { useDocLang, useDocT } from '../demo-i18n'
import type { DocEntry } from '../types'

interface ArticleRow {
  id: string
  title: string
  status: string
  tone: BadgeTone
  updated: string
}

const createRows = (t: (en: string, zh: string) => string): ArticleRow[] =>
  Array.from({ length: 23 }, (_, index) => ({
    id: `row-${index + 1}`,
    title: t(`Sample work ${index + 1}`, `示例作品 ${index + 1}`),
    status:
      index % 3 === 0
        ? t('Public', '公开')
        : index % 3 === 1
          ? t('Draft', '草稿')
          : t('Restricted', '指定可见'),
    tone: index % 3 === 0 ? 'success' : index % 3 === 1 ? 'muted' : 'primary',
    updated: `2026-11-${String((index % 28) + 1).padStart(2, '0')}`,
  }))

const createTableColumns = (
  t: (en: string, zh: string) => string,
  sortable = false,
): TableColumn<ArticleRow>[] => [
  { key: 'title', title: t('Title', '标题'), field: 'title', sorter: sortable },
  {
    key: 'status',
    title: t('Status', '状态'),
    render: row => <StatusBadge label={row.status} tone={row.tone} />,
    sorter: sortable ? (a, b) => a.status.localeCompare(b.status) : false,
  },
  { key: 'updated', title: t('Updated at', '更新时间'), field: 'updated', sorter: sortable },
]

const createColumns = (t: (en: string, zh: string) => string): PcMobDataColumn<ArticleRow>[] => [
  { key: 'title', title: t('Title', '标题'), field: 'title' },
  {
    key: 'status',
    title: t('Status', '状态'),
    render: row => <StatusBadge label={row.status} tone={row.tone} />,
  },
  { key: 'updated', title: t('Updated at', '更新时间'), field: 'updated', hideOnMobile: true },
  {
    key: 'action',
    title: t('Actions', '操作'),
    align: 'right',
    render: row => (
      <Button
        size="sm"
        variant="link"
        onClick={() => toast.info(t(`Edit: ${row.title}`, `编辑：${row.title}`))}
      >
        {t('Edit', '编辑')}
      </Button>
    ),
  },
]

function TableDemo() {
  const t = useDocT()

  return (
    <DataTable
      columns={createTableColumns(t)}
      data={createRows(t).slice(0, 5)}
      rowKey={row => row.id}
    />
  )
}

function TableSelectDemo() {
  const t = useDocT()
  const [selected, setSelected] = createSignal<string[]>([])
  const rows = () => createRows(t).slice(0, 4)
  const ids = () => rows().map(row => row.id)
  const allChecked = () => ids().every(id => selected().includes(id))
  const someChecked = () => ids().some(id => selected().includes(id))

  return (
    <div class="doc-col">
      <DataTable
        columns={createTableColumns(t)}
        data={rows()}
        rowKey={row => row.id}
        selectable
        selectedKeys={selected()}
        allChecked={allChecked()}
        someChecked={someChecked()}
        onSelect={(key, checked) =>
          setSelected(list => (checked ? [...list, key] : list.filter(item => item !== key)))
        }
        onSelectAll={checked => setSelected(checked ? [...ids()] : [])}
      />
      <div class="doc-row">
        <span class="doc-note">
          {t(
            `Selected ${selected().length} / ${rows().length} rows`,
            `已选 ${selected().length} / ${rows().length} 行`,
          )}
        </span>
        <Button size="sm" variant="ghost" onClick={() => setSelected([])}>
          {t('Clear selection', '清空选择')}
        </Button>
      </div>
    </div>
  )
}

function TableStateDemo() {
  const t = useDocT()

  return (
    <div class="doc-col">
      <DataTable
        columns={createTableColumns(t)}
        data={[]}
        rowKey={row => row.id}
        emptyText={t('No matching works', '没有匹配的作品')}
      />
      <DataTable
        columns={createTableColumns(t)}
        data={createRows(t).slice(0, 3)}
        rowKey={row => row.id}
        loading
      />
    </div>
  )
}

function TableSortDemo() {
  const t = useDocT()
  const [current, setCurrent] = createSignal('')

  return (
    <div class="doc-col">
      <DataTable
        columns={createTableColumns(t, true)}
        data={createRows(t)}
        rowKey={row => row.id}
        onSortChange={(key, order) => setCurrent(order ? `${key} · ${order}` : '')}
      />
      <span class="doc-note">
        {current() || t('Click a sortable header', '点击可排序表头')}
      </span>
    </div>
  )
}

interface TreeRow {
  id: string
  name: string
  owner: string
  children?: TreeRow[]
}

function TableTreeDemo() {
  const t = useDocT()
  const tree: TreeRow[] = [
    {
      id: 'p1',
      name: t('Design system', '设计系统'),
      owner: 'eveningwater',
      children: [
        { id: 'c1', name: t('Button', '按钮'), owner: 'eveningwater' },
        { id: 'c2', name: t('Table', '表格'), owner: 'eveningwater' },
      ],
    },
    {
      id: 'p2',
      name: t('Docs site', '文档站'),
      owner: 'eveningwater',
      children: [{ id: 'c3', name: t('Guide', '指南'), owner: 'eveningwater' }],
    },
  ]
  const columns: TableColumn<TreeRow>[] = [
    { key: 'name', title: t('Name', '名称'), field: 'name' },
    { key: 'owner', title: t('Owner', '负责人'), field: 'owner' },
  ]

  return (
    <DataTable
      columns={columns}
      data={tree}
      rowKey={row => row.id}
      childrenField="children"
      defaultExpandedKeys={['p1']}
    />
  )
}

function TableEditableDemo() {
  const t = useDocT()
  const [rows, setRows] = createSignal<ArticleRow[]>(createRows(t).slice(0, 3))
  const columns: TableColumn<ArticleRow>[] = [
    {
      key: 'title',
      title: t('Title', '标题'),
      field: 'title',
      renderEditor: (draft, context) => (
        <InputField
          size="sm"
          value={draft.title}
          aria-label={t('Title', '标题')}
          onInput={value => context.setValue(value)}
        />
      ),
    },
    {
      key: 'status',
      title: t('Status', '状态'),
      render: row => <StatusBadge label={row.status} tone={row.tone} />,
    },
    { key: 'updated', title: t('Updated at', '更新时间'), field: 'updated' },
  ]

  return (
    <DataTable
      columns={columns}
      data={rows()}
      rowKey={row => row.id}
      editable
      onSave={row => setRows(list => list.map(item => (item.id === row.id ? row : item)))}
    />
  )
}

function TableOverflowDemo() {
  const t = useDocT()
  const longText = t(
    'A deliberately long work title that keeps going so the cell has to clamp it with an ellipsis and reveal the full text on hover',
    '一段故意写得很长的作品标题，宽度不够时截断为省略号，悬停后再显示完整内容',
  )
  const rows: ArticleRow[] = createRows(t)
    .slice(0, 3)
    .map((row, index) => ({ ...row, title: `${row.title} · ${longText} ${index + 1}` }))

  return (
    <DataTable
      columns={[
        { key: 'title', title: t('Title', '标题'), field: 'title', width: '260px' },
        {
          key: 'status',
          title: t('Status', '状态'),
          width: '120px',
          render: row => <StatusBadge label={row.status} tone={row.tone} />,
        },
        { key: 'updated', title: t('Updated at', '更新时间'), field: 'updated', width: '160px' },
      ]}
      data={rows}
      rowKey={row => row.id}
      showOverflowTooltip
    />
  )
}

function TableVirtualDemo() {
  const t = useDocT()
  const rows: ArticleRow[] = Array.from({ length: 2000 }, (_, index) => ({
    id: `virtual-${index}`,
    title: t(`Sample work ${index + 1}`, `示例作品 ${index + 1}`),
    status: t('Public', '公开'),
    tone: 'success',
    updated: `2026-11-${String((index % 28) + 1).padStart(2, '0')}`,
  }))

  return (
    <DataTable
      columns={createTableColumns(t, true)}
      data={rows}
      rowKey={row => row.id}
      virtual={{ height: 320, rowHeight: 45 }}
    />
  )
}

function PcMobDataDemo() {
  const t = useDocT()
  const [page, setPage] = createSignal(1)
  const [selected, setSelected] = createSignal<string[]>([])
  const pageSize = 5

  const allRows = () => createRows(t)
  const pageRows = createMemo(() =>
    allRows().slice((page() - 1) * pageSize, page() * pageSize),
  )
  const selectableIds = () => pageRows().map(row => row.id)
  const allChecked = () =>
    selectableIds().length > 0 && selectableIds().every(id => selected().includes(id))
  const someChecked = () => selectableIds().some(id => selected().includes(id))

  return (
    <div class="doc-col">
      <div class="doc-row">
        <span class="doc-note">
          {t(`Selected ${selected().length} rows`, `已选 ${selected().length} 行`)}
        </span>
        <Button size="sm" variant="ghost" onClick={() => setSelected([])}>
          {t('Clear selection', '清空选择')}
        </Button>
      </div>
      <PcMobData
        columns={createColumns(t)}
        data={pageRows()}
        rowKey={row => row.id}
        selectable
        selectedKeys={selected()}
        allChecked={allChecked()}
        someChecked={someChecked()}
        onSelect={(key, checked) =>
          setSelected(list => (checked ? [...list, key] : list.filter(item => item !== key)))
        }
        onSelectAll={checked => setSelected(checked ? [...selectableIds()] : [])}
      />
      <Pagination page={page()} pageSize={pageSize} total={allRows().length} onChange={setPage} />
    </div>
  )
}

function PcMobDataLoadingDemo() {
  const t = useDocT()
  const [loading, setLoading] = createSignal(false)

  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button
          size="sm"
          variant={loading() ? 'ghost' : 'primary'}
          onClick={() => setLoading(value => !value)}
        >
          {loading() ? t('Stop loading', '结束加载') : t('Simulate loading', '模拟加载')}
        </Button>
        <span class="doc-note">
          {t(
            'loading affects both the desktop table and the mobile cards.',
            'loading 同时作用于桌面表格与移动端卡片。',
          )}
        </span>
      </div>
      <PcMobData
        columns={createColumns(t)}
        data={createRows(t).slice(0, 3)}
        rowKey={row => row.id}
        loading={loading()}
        emptyText={t('No matching works', '没有匹配的作品')}
      />
    </div>
  )
}

function PcMobDataCompactDemo() {
  const t = useDocT()

  const compactColumns = (): PcMobDataColumn<ArticleRow>[] => [
    { key: 'title', title: t('Title', '标题'), field: 'title' },
    {
      key: 'status',
      title: t('Status', '状态'),
      render: row => <StatusBadge label={row.status} tone={row.tone} />,
    },
    { key: 'updated', title: t('Updated at', '更新时间'), field: 'updated', hideOnMobile: true },
    {
      key: 'operation',
      title: t('Actions', '操作'),
      align: 'right',
      render: row => (
        <Button size="sm" variant="link" onClick={() => toast.info(t('View ' + row.title, '查看 ' + row.title))}>
          {t('View', '查看')}
        </Button>
      ),
    },
  ]

  return (
    <div class="doc-col">
      <PcMobData
        columns={compactColumns()}
        data={createRows(t).slice(0, 3)}
        rowKey={row => row.id}
        actionKey="operation"
        mobileColumnCount={2}
      />
      <div class="doc-note">
        {t(
          'mobileColumnCount caps the number of columns in mobile cards; actionKey marks the column rendered separately in the card footer.',
          'mobileColumnCount 限制移动端卡片的列数，actionKey 指定在卡片底部单独渲染的操作列。',
        )}
      </div>
    </div>
  )
}

function PaginationDemo() {
  const [page, setPage] = createSignal(2)
  return (
    <div class="doc-col">
      <Pagination page={page()} pageSize={10} total={186} onChange={setPage} />
      <Pagination page={page()} pageSize={10} total={186} onChange={setPage} showInfo={false} />
    </div>
  )
}

function PaginationPagesDemo() {
  const t = useDocT()
  const [few, setFew] = createSignal(1)
  const [mid, setMid] = createSignal(2)
  const [many, setMany] = createSignal(50)

  return (
    <div class="doc-col">
      <Pagination page={few()} pageSize={5} total={12} onChange={setFew} />
      <Pagination page={mid()} pageSize={20} total={45} onChange={setMid} />
      <Pagination page={many()} pageSize={10} total={1000} onChange={setMany} />
      <div class="doc-note">
        {t(
          'When there are many pages the numbers collapse into ellipses, keeping the first, last and the ones around the current page.',
          '总页数变多时自动折叠成省略号，保留首尾与当前页附近的页码。',
        )}
      </div>
    </div>
  )
}

function PaginationSiblingDemo() {
  const t = useDocT()
  const [page, setPage] = createSignal(5)

  return (
    <div class="doc-col">
      <Pagination page={page()} pageSize={10} total={200} siblingCount={2} onChange={setPage} />
      <Pagination page={page()} pageSize={10} total={200} showInfo={false} onChange={setPage} />
      <div class="doc-note">
        {t(
          'siblingCount controls how many page numbers sit on each side of the current page; showInfo={false} keeps only the pager.',
          'siblingCount 控制当前页两侧展示的页码数量，showInfo={false} 只保留翻页控件。',
        )}
      </div>
    </div>
  )
}

function PaginationFullDemo() {
  const t = useDocT()
  const [page, setPage] = createSignal(3)
  const [pageSize, setPageSize] = createSignal(10)

  return (
    <div class="doc-col">
      <Pagination
        page={page()}
        pageSize={pageSize()}
        total={186}
        showSizeChanger
        showQuickJumper
        pageSizeOptions={[10, 20, 50]}
        showTotal={(total, range) =>
          t(`Total ${total} items · ${range[0]}-${range[1]}`, `共 ${total} 条 · ${range[0]}-${range[1]}`)
        }
        onChange={(nextPage, nextSize) => {
          setPage(nextPage)
          setPageSize(nextSize)
        }}
        onShowSizeChange={(_nextPage, nextSize) => setPageSize(nextSize)}
      />
      <div class="doc-note">
        {t(
          'showSizeChanger switches the page size and resets to page 1; showQuickJumper jumps on Enter or the Go button.',
          'showSizeChanger 切换每页条数并回到第一页；showQuickJumper 支持回车或点击确定跳页。',
        )}
      </div>
    </div>
  )
}

function PaginationItemRenderDemo() {
  const t = useDocT()
  const [page, setPage] = createSignal(2)
  const totalPages = 12

  return (
    <div class="doc-col">
      <Pagination
        page={page()}
        pageSize={10}
        total={120}
        showTotal={total => t(`${total} records`, `共 ${total} 条`)}
        onChange={next => setPage(next)}
        itemRender={(_, type, element) => {
          if (type === 'prev') {
            return (
              <Button
                size="sm"
                variant="ghost"
                aria-label={t('Previous page', '上一页')}
                disabled={page() <= 1}
                onClick={() => setPage(Math.max(1, page() - 1))}
              >
                <Icon name="arrow-left" size="sm" />
              </Button>
            )
          }
          if (type === 'next') {
            return (
              <Button
                size="sm"
                variant="ghost"
                aria-label={t('Next page', '下一页')}
                disabled={page() >= totalPages}
                onClick={() => setPage(Math.min(totalPages, page() + 1))}
              >
                <Icon name="arrow-right" size="sm" />
              </Button>
            )
          }
          return element
        }}
      />
      <div class="doc-note">
        {t(
          'itemRender replaces prev / next / page / ellipsis nodes; keep the original element for anything you do not customise.',
          'itemRender 可替换上一页 / 下一页 / 页码 / 省略号节点，不需要定制的类型直接返回原 element。',
        )}
      </div>
    </div>
  )
}

function CardDemo() {
  const t = useDocT()

  return (
    <div class="doc-row" style={{ 'align-items': 'stretch', gap: '16px' }}>
      <div style={{ width: '260px' }}>
        <Card
          title={t('Work cover', '作品封面')}
          extra={
            <Button size="sm" variant="link">
              {t('View', '查看')}
            </Button>
          }
          actions={
            <>
              <Button size="sm">{t('Edit', '编辑')}</Button>
              <Button size="sm" variant="ghost">
                {t('Delete', '删除')}
              </Button>
            </>
          }
          hoverable
        >
          {t(
            'Card body area supporting a title, cover and actions.',
            '卡片内容区，支持标题、封面与操作区。',
          )}
        </Card>
      </div>
      <div style={{ width: '260px' }}>
        <Card size="sm" bordered={false}>
          {t(
            'A small borderless card, ideal for nesting inside an existing container.',
            '无边框小卡片，适合嵌套在已有容器里。',
          )}
        </Card>
      </div>
    </div>
  )
}

function CardCoverDemo() {
  const t = useDocT()

  return (
    <div class="doc-row" style={{ 'align-items': 'stretch', gap: '16px' }}>
      <div style={{ width: '260px' }}>
        <Card
          cover={
            <div
              style={{
                height: '96px',
                background: 'linear-gradient(135deg, #6b4f3a, #b08968)',
              }}
            />
          }
          title={t('With cover', '带封面')}
          hoverable
        >
          {t('The cover area accepts an image or any JSX.', 'cover 区域可以放图片或任意 JSX。')}
        </Card>
      </div>
      <div style={{ width: '260px' }}>
        <Card title={t('Loading', '加载中')} loading>
          {t('Body skeleton', '内容区骨架屏')}
        </Card>
      </div>
      <div style={{ width: '260px' }}>
        <Card size="sm" bordered={false}>
          {t(
            'A small borderless card, ideal for nesting inside an existing container.',
            '无边框小卡片，适合嵌套在已有容器里。',
          )}
        </Card>
      </div>
    </div>
  )
}

function CardGridDemo() {
  const t = useDocT()

  return (
    <div class="doc-grid">
      <For each={createTeam(t).slice(0, 3)}>
        {item => (
          <Card
            size="sm"
            hoverable
            title={item.name}
            extra={<Tag size="sm">{item.role.split(' · ')[1]}</Tag>}
          >
            {item.role}
          </Card>
        )}
      </For>
    </div>
  )
}

function TagDemo() {
  const t = useDocT()
  const [checked, setChecked] = createSignal(true)
  const [visible, setVisible] = createSignal(true)
  return (
    <div class="doc-row">
      <Tag>{t('Default', '默认')}</Tag>
      <Tag tone="primary">primary</Tag>
      <Tag tone="success">success</Tag>
      <Tag tone="warning">warning</Tag>
      <Tag tone="danger">danger</Tag>
      <Tag size="sm">sm</Tag>
      <Show when={visible()}>
        <Tag closable onClose={() => setVisible(false)}>
          {t('Closable', '可关闭')}
        </Tag>
      </Show>
      <Tag closable onClose={event => event.preventDefault()}>
        {t('Unremovable', '不可移除')}
      </Tag>
      <Tag checkable checked={checked()} onChange={setChecked}>
        {t('Checkable', '可选中')}
      </Tag>
    </div>
  )
}

function TagClosableDemo() {
  const t = useDocT()
  const [tags, setTags] = createSignal([t('Tag 1', '标签 1'), t('Tag 2', '标签 2'), t('Tag 3', '标签 3')])
  const [draft, setDraft] = createSignal('')

  const add = () => {
    const value = draft().trim()
    if (!value) return
    setTags(list => [...list, value])
    setDraft('')
  }

  return (
    <div class="doc-col">
      <div class="doc-row" style={{ 'flex-wrap': 'wrap' }}>
        <For each={tags()}>
          {tag => (
            <Tag closable onClose={() => setTags(list => list.filter(item => item !== tag))}>
              {tag}
            </Tag>
          )}
        </For>
      </div>
      <div style={{ width: '200px' }}>
        <InputField
          full
          size="sm"
          value={draft()}
          placeholder={t('Type and press Enter', '输入后回车添加')}
          onInput={setDraft}
          onKeyDown={event => {
            if (event.key === 'Enter') {
              event.preventDefault()
              add()
            }
          }}
        />
      </div>
      <div class="doc-note">
        {t(
          'Tags are generated from an array: closing a tag removes that item, pressing Enter in the input appends a new one.',
          '标签由数组生成：关闭某个标签即从数组中移除，输入框回车追加新标签。',
        )}
      </div>
    </div>
  )
}

/** 尊重 prefers-reduced-motion：系统开启减少动效时直接跳过动画 / Respect prefers-reduced-motion */
const reduceMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** 进出场动画用 Web Animations API 实现，不引入动画依赖 / Enter & exit animations via the Web Animations API, no animation dependency */
function AnimatedTag(props: { name: string; onRemove: () => void }) {
  let el: HTMLSpanElement | undefined

  onMount(() => {
    if (reduceMotion()) return
    el?.animate(
      [
        { opacity: 0, transform: 'scale(0.85)' },
        { opacity: 1, transform: 'scale(1)' },
      ],
      { duration: 180, easing: 'ease-out' },
    )
  })

  const remove = () => {
    if (!el || reduceMotion()) {
      props.onRemove()
      return
    }
    const animation = el.animate(
      [
        { opacity: 1, transform: 'scale(1)' },
        { opacity: 0, transform: 'scale(0.85)' },
      ],
      { duration: 160, easing: 'ease-in' },
    )
    // 退场动画播完再改数据，避免标签瞬间消失 / Remove from data after the exit animation finishes
    animation.onfinish = () => props.onRemove()
  }

  return (
    <span ref={el} style={{ display: 'inline-flex' }}>
      <Tag closable onClose={remove}>
        {props.name}
      </Tag>
    </span>
  )
}

function TagMotionDemo() {
  const t = useDocT()
  const [tags, setTags] = createSignal([t('Tag 1', '标签 1'), t('Tag 2', '标签 2'), t('Tag 3', '标签 3')])
  const [draft, setDraft] = createSignal('')

  const add = () => {
    const value = draft().trim()
    if (!value) return
    setTags(list => [...list, value])
    setDraft('')
  }

  return (
    <div class="doc-col">
      <div class="doc-row" style={{ 'flex-wrap': 'wrap' }}>
        <For each={tags()}>
          {tag => <AnimatedTag name={tag} onRemove={() => setTags(list => list.filter(item => item !== tag))} />}
        </For>
      </div>
      <div style={{ width: '200px' }}>
        <InputField
          full
          size="sm"
          value={draft()}
          placeholder={t('Type and press Enter', '输入后回车添加')}
          onInput={setDraft}
          onKeyDown={event => {
            if (event.key === 'Enter') {
              event.preventDefault()
              add()
            }
          }}
        />
      </div>
      <div class="doc-note">
        {t(
          'Enter animates in, the close icon fades out before the item leaves the array. Uses the Web Animations API, so no animation library is required; users with prefers-reduced-motion skip it.',
          '新增时淡入，关闭时先播退场再移除数据。使用 Web Animations API，无需任何动画库；系统开启「减少动效」时自动跳过。',
        )}
      </div>
    </div>
  )
}

function TagCheckableDemo() {
  const t = useDocT()
  const [checked, setChecked] = createSignal<string[]>([t('Poetry', '诗词')])
  const toggle = (value: string, next: boolean) =>
    setChecked(list => (next ? [...list, value] : list.filter(item => item !== value)))

  return (
    <div class="doc-col">
      <div class="doc-row">
        <For
          each={[
            t('Poetry', '诗词'),
            t('Prose', '散文'),
            t('Fiction', '小说'),
            t('Reviews', '评论'),
          ]}
        >
          {item => (
            <Tag
              checkable
              checked={checked().includes(item)}
              onChange={next => toggle(item, next)}
            >
              {item}
            </Tag>
          )}
        </For>
      </div>
      <Text type="secondary">
        {t('Selected: ', '已选：')}
        {checked().join(', ') || t('None', '无')}
      </Text>
    </div>
  )
}

function TagColorfulDemo() {
  const presets = [
    'magenta',
    'red',
    'volcano',
    'orange',
    'gold',
    'lime',
    'green',
    'cyan',
    'blue',
    'geekblue',
    'purple',
  ] as const
  const statuses = ['success', 'processing', 'error', 'default', 'warning'] as const
  const variants = ['filled', 'solid', 'outlined'] as const
  return (
    <div class="doc-col">
      <For each={variants}>
        {variant => (
          <div class="doc-row">
            <For each={presets}>
              {color => (
                <Tag color={color} variant={variant}>
                  {color}
                </Tag>
              )}
            </For>
          </div>
        )}
      </For>
      <div class="doc-row">
        <For each={statuses}>{status => <Tag color={status}>{status}</Tag>}</For>
      </div>
      <div class="doc-row">
        <Tag color="#f50">#f50</Tag>
        <Tag color="#2db7f5" variant="outlined">
          #2db7f5
        </Tag>
        <Tag color="#87d068" variant="solid">
          #87d068
        </Tag>
      </div>
    </div>
  )
}

function TagAffordanceDemo() {
  const t = useDocT()
  const [visible, setVisible] = createSignal(true)
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Tag icon={<Icon name="star" size="xs" />} color="gold">
          {t('Featured', '精选')}
        </Tag>
        <Tag href="https://ant.design" target="_blank" color="blue">
          ant.design
        </Tag>
        <Tag disabled color="green">
          {t('Disabled', '禁用')}
        </Tag>
        <Tag disabled closable>
          {t('Disabled closable', '禁用可关闭')}
        </Tag>
      </div>
      <div class="doc-row">
        <Show when={visible()}>
          <Tag closable onClose={() => setVisible(false)}>
            {t('Click to close', '点击关闭')}
          </Tag>
        </Show>
        <Tag
          closable={{ closeIcon: <Icon name="close" size="xs" />, 'aria-label': t('Close tag', '关闭标记') }}
          onClose={event => event.preventDefault()}
          color="purple"
        >
          {t('Prevent close', '阻止关闭')}
        </Tag>
      </div>
    </div>
  )
}

function TagCheckableGroupDemo() {
  const t = useDocT()
  const [single, setSingle] = createSignal<string | number | null>('Books')
  const [multiple, setMultiple] = createSignal<Array<string | number>>(['Movies', 'Music'])
  const options = ['Movies', 'Books', 'Music', 'Sports']
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Tag.CheckableTagGroup
          options={options}
          value={single()}
          onChange={value => setSingle(value as string | number | null)}
        />
      </div>
      <div class="doc-row">
        <Tag.CheckableTagGroup
          multiple
          options={options}
          value={multiple()}
          onChange={value => setMultiple(value as Array<string | number>)}
        />
      </div>
      <Text type="secondary">
        {t(
          `Single: ${single() ?? 'none'}; multiple: ${multiple().join(', ') || 'none'}`,
          `单选：${single() ?? '无'}；多选：${multiple().join(', ') || '无'}`,
        )}
      </Text>
    </div>
  )
}

function AvatarDemo() {
  const t = useDocT()

  return (
    <div class="doc-row">
      <Avatar text="EW" />
      <Avatar size="sm" text={t('S', '小')} />
      <Avatar size="lg" shape="square" text={t('Sq', '方')} />
      <Avatar size={48} icon={<Icon name="info" size="md" />} />
      <Avatar src="https://invalid.example/broken.png" text={t('Fallback', '兜底')} />
    </div>
  )
}

function AvatarSizeDemo() {
  const t = useDocT()

  return (
    <div class="doc-col">
      <div class="doc-row">
        <Avatar size="sm" text="S" />
        <Avatar size="md" text="M" />
        <Avatar size="lg" text="L" />
        <Avatar size={56} text="56" />
        <Avatar size={56} shape="square" text={t('Sq', '方')} />
        <Avatar size={56} shape="square" icon={<Icon name="user" size="lg" />} />
      </div>
      <div class="doc-note">
        {t(
          'size accepts a preset or a pixel value; shape switches between circle and square.',
          'size 可以取预设值或像素数值，shape 切换圆形 / 方形。',
        )}
      </div>
    </div>
  )
}

function AvatarFallbackDemo() {
  const t = useDocT()

  return (
    <div class="doc-row">
      <Avatar text={t('Zhang San', '张三')} />
      <Avatar text="EW" shape="square" />
      <Avatar icon={<Icon name="user" size="md" />} />
      <Avatar src="" text={t('Empty URL', '空地址')} />
      <Avatar>{t('Me', '自')}</Avatar>
      <div class="doc-note">
        {t(
          'When src is empty or fails to load it falls back to children, then text, then icon.',
          'src 为空或加载失败时，依次回退到 children、text、icon。',
        )}
      </div>
    </div>
  )
}

function EmptyDemo() {
  const t = useDocT()

  return (
    <div class="doc-col">
      <Empty>
        <Button size="sm" variant="primary">
          {t('New work', '新建作品')}
        </Button>
      </Empty>
      <Empty size="sm" description={t('No matching results', '没有匹配的搜索结果')} />
    </div>
  )
}

function EmptyImageDemo() {
  const t = useDocT()

  return (
    <div class="doc-grid">
      <Empty
        size="sm"
        description={t('No related works found', '没有找到相关作品')}
        image={
          <svg viewBox="0 0 64 48" width="96" height="72" fill="none" aria-hidden="true">
            <rect x="6" y="10" width="52" height="30" rx="6" stroke="currentColor" stroke-width="2" />
            <path
              d="M20 30l8-8 6 6 5-5 9 9"
              stroke="currentColor"
              stroke-width="2"
              stroke-linejoin="round"
            />
          </svg>
        }
      />
      <Empty description={t('The filters are too narrow — try widening them.', '筛选条件过窄，试试放宽范围')}>
        <Button size="sm" variant="ghost">
          {t('Clear filters', '清除筛选')}
        </Button>
      </Empty>
    </div>
  )
}

function EmptyActionDemo() {
  const t = useDocT()

  return (
    <Empty description={t('No works yet — create your first one.', '还没有任何作品，先创建第一个吧')}>
      <div class="doc-row">
        <Button size="sm" variant="primary">
          <Icon name="plus" size="sm" />
          {t('New work', '新建作品')}
        </Button>
        <Button size="sm" variant="ghost">
          <Icon name="upload" size="sm" />
          {t('Bulk import', '批量导入')}
        </Button>
      </div>
    </Empty>
  )
}

function EmptyInlineDemo() {
  const t = useDocT()

  return (
    <div class="doc-cards">
      <div class="doc-card">
        <Empty
          size="sm"
          align="start"
          description={t('No covers yet — upload one to get started.', '还没有封面，先上传一张开始吧')}
        />
      </div>
      <div class="doc-card">
        <Empty
          size="sm"
          align="start"
          description={t('Nothing here yet.', '这里还什么都没有')}
        >
          <Button size="sm" variant="ghost">
            {t('Add item', '添加一项')}
          </Button>
        </Empty>
      </div>
    </div>
  )
}

function TabsDemo() {
  const t = useDocT()

  return (
    <div class="doc-col">
      <Tabs
        items={[
          {
            key: 'overview',
            label: t('Overview', '概览'),
            children: <Text>{t('Overview panel content', '概览面板内容')}</Text>,
          },
          {
            key: 'api',
            label: 'API',
            children: <Text>{t('API panel content', 'API 面板内容')}</Text>,
          },
          { key: 'disabled', label: t('Disabled', '禁用'), disabled: true },
        ]}
      />
      <Tabs
        type="card"
        items={[
          {
            key: 'a',
            label: t('Card one', '卡片一'),
            children: <Text>{t('Card style', '卡片形态')}</Text>,
          },
          {
            key: 'b',
            label: t('Card two', '卡片二'),
            children: <Text>{t('Second panel', '第二个面板')}</Text>,
          },
        ]}
      />
    </div>
  )
}

function TabsPositionDemo() {
  const t = useDocT()

  return (
    <Tabs
      position="left"
      items={[
        {
          key: 'profile',
          label: t('Basic info', '基本信息'),
          children: (
            <Descriptions
              column={2}
              size="sm"
              items={[
                { label: t('Name', '姓名'), value: t('Zhang San', '张三') },
                { label: t('City', '城市'), value: t('Hangzhou', '杭州') },
                { label: t('Email', '邮箱'), value: 'zhangsan@example.com', span: 2 },
              ]}
            />
          ),
        },
        {
          key: 'security',
          label: t('Security settings', '安全设置'),
          children: (
            <List
              split={false}
              dataSource={[t('Two-step verification', '两步验证'), t('Login device management', '登录设备管理')]}
              renderItem={item => (
                <List.Item>
                  <List.Item.Meta title={item} />
                </List.Item>
              )}
            />
          ),
        },
        { key: 'stopped', label: t('Deactivated', '已停用'), disabled: true },
      ]}
    />
  )
}

function TabsControlledDemo() {
  const t = useDocT()
  const [active, setActive] = createSignal('week')

  return (
    <div class="doc-col">
      <Tabs
        activeKey={active()}
        onChange={setActive}
        items={[
          {
            key: 'day',
            label: t('Today', '今日'),
            children: <Text>{t('Today data panel', '今日数据面板')}</Text>,
          },
          {
            key: 'week',
            label: t('This week', '本周'),
            children: <Text>{t('This week data panel', '本周数据面板')}</Text>,
          },
          {
            key: 'month',
            label: t('This month', '本月'),
            children: <Text>{t('This month data panel', '本月数据面板')}</Text>,
          },
        ]}
      />
      <div class="doc-row">
        <Button size="sm" onClick={() => setActive('day')}>
          {t('Go to today', '切到今日')}
        </Button>
        <Button size="sm" onClick={() => setActive('month')}>
          {t('Go to this month', '切到本月')}
        </Button>
        <span class="doc-note">
          {t('Current: ', '当前：')}
          {active()}
        </span>
      </div>
    </div>
  )
}

function TabsLinksDemo() {
  const t = useDocT()
  // 指向文档站自身的路由，避免片段链接把 hash 路由改写成首页；用 getter 保证切换语言后链接跟着更新
  // Point at the docs route so fragment links do not rewrite the hash router into the home page; a getter keeps the links in sync with the language
  const items = () => [
    {
      key: 'overview',
      label: t('Overview', '概览'),
      href: `#/${useDocLang()}/tabs`,
      children: <Text>{t('Overview panel', '概览面板')}</Text>,
    },
    {
      key: 'api',
      label: t('API', 'API'),
      href: `#/${useDocLang()}/tabs`,
      children: <Text>{t('API panel', 'API 面板')}</Text>,
    },
  ]
  return <Tabs items={items()} />
}

function TabsKeepAliveDemo() {
  const t = useDocT()
  const [draft, setDraft] = createSignal('')
  const rows = Array.from({ length: 30 }, (_, index) => index + 1)
  return (
    <div class="doc-col">
      <Tabs
        keepAlive
        items={[
          {
            key: 'form',
            label: t('Form', '表单'),
            children: (
              <InputField
                label={t('Draft title', '草稿标题')}
                placeholder={t('Type something, then switch tabs', '输入内容后切换标签')}
                value={draft()}
                onInput={setDraft}
              />
            ),
          },
          {
            key: 'list',
            label: t('Scrolling list', '滚动列表'),
            children: (
              <div
                style={{
                  'max-height': '160px',
                  'overflow-y': 'auto',
                  border: '1px solid var(--ew-line)',
                  'border-radius': '8px',
                  padding: '8px 12px',
                }}
              >
                <For each={rows}>
                  {row => <div class="doc-note">{t(`Row ${row}`, `第 ${row} 行`)}</div>}
                </For>
              </div>
            ),
          },
        ]}
      />
      <div class="doc-note">
        {t(
          'Scroll the list or type in the form, then switch tabs: keepAlive mounts every panel and toggles hidden, so scroll position and form state survive.',
          '滚动列表或在表单里输入后切换标签：keepAlive 会挂载全部面板并用 hidden 切换，滚动位置与表单内容都不会丢失。',
        )}
      </div>
    </div>
  )
}

function TabsIconDemo() {
  const t = useDocT()
  return (
    <Tabs
      items={[
        {
          key: 'overview',
          label: t('Overview', '概览'),
          icon: <Icon name="home" size="sm" />,
          children: <Text>{t('Overview panel', '概览面板')}</Text>,
        },
        {
          key: 'members',
          label: t('Members', '成员'),
          icon: <Icon name="users" size="sm" />,
          children: <Text>{t('Members panel', '成员面板')}</Text>,
        },
        {
          key: 'settings',
          label: t('Settings', '设置'),
          icon: <Icon name="settings" size="sm" />,
          children: <Text>{t('Settings panel', '设置面板')}</Text>,
        },
      ]}
    />
  )
}

function MenuLinksDemo() {
  const t = useDocT()
  // 每项读取当前语言，语言切换后不会保留旧语言的首页链接 / Read the current language per item so a language switch does not keep the old home link
  const items = () => [
    { key: 'home', label: t('Home', '首页'), href: `#/${useDocLang()}/home` },
    {
      key: 'docs',
      label: t('Docs (new tab)', '文档（新标签）'),
      href: 'https://github.com/ew-solid-ui/ew-solid-ui',
      target: '_blank',
      rel: 'noreferrer',
    },
    { key: 'logout', label: t('Sign out', '退出登录') },
  ]
  return <Menu ariaLabel={t('Admin navigation', '后台导航')} items={items()} />
}

function MenuPathDemo() {
  const t = useDocT()
  const [path, setPath] = createSignal('/docs/api')
  return (
    <div class="doc-col">
      <Menu
        mode="horizontal"
        currentPath={path()}
        onNavigate={item => setPath(item.href ?? path())}
        items={[
          { key: 'docs', label: t('Docs', '文档'), href: '/docs' },
          { key: 'api', label: 'API', href: '/docs/api' },
          { key: 'guide', label: t('Guide', '指南'), href: '/docs/guide' },
        ]}
      />
      <div class="doc-note">
        {t(
          'currentPath picks the longest matching href and writes aria-current; onNavigate turns the click into a client-side route change instead of a full reload.',
          'currentPath 会按最长 href 前缀选中并写入 aria-current；onNavigate 把点击交给客户端路由，不再整页刷新。',
        )}
      </div>
      <Button variant="ghost" size="sm" onClick={() => setPath('/docs/guide')}>
        {t('Simulate navigating to /docs/guide', '模拟导航到 /docs/guide')}
      </Button>
    </div>
  )
}

function MenuDemo() {
  const t = useDocT()
  const [selected, setSelected] = createSignal('home')
  return (
    <div class="doc-col">
      <Menu
        selectedKey={selected()}
        onSelect={setSelected}
        items={[
          { key: 'home', label: t('Home', '首页'), icon: <Icon name="info" size="sm" /> },
          {
            key: 'content',
            label: t('Content management', '内容管理'),
            children: [
              { key: 'posts', label: t('Articles', '文章') },
              { key: 'pages', label: t('Pages', '页面') },
            ],
          },
          { key: 'settings', label: t('Settings', '设置') },
        ]}
      />
      <Text type="secondary">
        {t('Selected: ', '当前选中：')}
        {selected()}
      </Text>
    </div>
  )
}

function MenuHorizontalDemo() {
  const t = useDocT()
  const [selected, setSelected] = createSignal('home')

  return (
    <div class="doc-col">
      <Menu
        mode="horizontal"
        selectedKey={selected()}
        onSelect={setSelected}
        items={[
          { key: 'home', label: t('Home', '首页'), icon: <Icon name="spark" size="sm" /> },
          { key: 'works', label: t('Works', '作品') },
          { key: 'analytics', label: t('Analytics', '数据') },
          { key: 'archive', label: t('Archive', '归档'), disabled: true },
        ]}
      />
      <Text type="secondary">
        {t('Selected: ', '当前选中：')}
        {selected()}
      </Text>
    </div>
  )
}

function MenuInlineDemo() {
  const t = useDocT()
  const [selected, setSelected] = createSignal('draft')

  return (
    <div class="doc-col">
      <Menu
        mode="inline"
        selectedKey={selected()}
        onSelect={setSelected}
        items={[
          {
            key: 'content',
            label: t('Content', '内容'),
            icon: <Icon name="edit" size="sm" />,
            children: [
              { key: 'draft', label: t('Drafts', '草稿箱') },
              { key: 'published', label: t('Published', '已发布') },
              {
                key: 'recycle',
                label: t('Recycle bin', '回收站'),
                children: [{ key: 'auto', label: t('Auto cleanup', '自动清理') }],
              },
            ],
          },
          { key: 'settings', label: t('Settings', '设置'), icon: <Icon name="sun" size="sm" /> },
        ]}
      />
      <Text type="secondary">
        {t('Selected: ', '当前选中：')}
        {selected()}
      </Text>
    </div>
  )
}

function DropdownDemo() {
  const t = useDocT()

  return (
    <div class="doc-row">
      <Dropdown
        items={[
          { key: 'edit', label: t('Edit', '编辑'), icon: <Icon name="info" size="sm" /> },
          { key: 'duplicate', label: t('Duplicate', '复制') },
          { key: 'd1', label: '', divider: true },
          { key: 'delete', label: t('Delete', '删除'), danger: true },
        ]}
        onSelect={key => toast.info(t(`Selected ${key}`, `选择了 ${key}`))}
      >
        <Button size="sm">{t('More actions', '更多操作')}</Button>
      </Dropdown>
      <Dropdown trigger="hover" items={[{ key: 'a', label: t('Hover menu item', '悬停菜单项') }]}>
        <Button size="sm" variant="ghost">
          {t('Hover trigger', '悬停触发')}
        </Button>
      </Dropdown>
    </div>
  )
}

function DropdownPlacementDemo() {
  const t = useDocT()
  const items = () => [
    { key: 'view', label: t('View details', '查看详情') },
    { key: 'copy', label: t('Copy link', '复制链接') },
  ]

  return (
    <div class="doc-row">
      <Dropdown trigger="hover" placement="top" items={items()} onSelect={key => toast.info(key)}>
        <Button size="sm" variant="ghost">
          {t('Top', '上方')}
        </Button>
      </Dropdown>
      <Dropdown trigger="hover" placement="right" items={items()} onSelect={key => toast.info(key)}>
        <Button size="sm" variant="ghost">
          {t('Right', '右侧')}
        </Button>
      </Dropdown>
      <Dropdown trigger="hover" placement="left" items={items()} onSelect={key => toast.info(key)}>
        <Button size="sm" variant="ghost">
          {t('Left', '左侧')}
        </Button>
      </Dropdown>
      <div class="doc-note">
        {t(
          'placement supports every side and flips automatically when space runs out.',
          'placement 支持全部方位，空间不足时自动翻转。',
        )}
      </div>
    </div>
  )
}

function DropdownDisabledDemo() {
  const t = useDocT()

  return (
    <div class="doc-row">
      <Dropdown
        items={[
          { key: 'edit', label: t('Edit', '编辑') },
          { key: 'publish', label: t('Publish', '发布'), disabled: true },
          { key: 'd1', label: '', divider: true },
          { key: 'delete', label: t('Delete', '删除'), danger: true },
        ]}
        onSelect={key => toast.info(t('Selected ' + key, '选择了 ' + key))}
      >
        <Button size="sm">{t('Disabled item', '菜单项禁用')}</Button>
      </Dropdown>
      <Dropdown disabled items={[{ key: 'a', label: t('Not clickable', '不可点击') }]}>
        <Button size="sm" variant="ghost">
          {t('Disabled trigger', '整体禁用')}
        </Button>
      </Dropdown>
      <div class="doc-note">
        {t(
          'disabled works per menu item and can also turn off the whole trigger.',
          'disabled 既可作用在单个菜单项，也可禁用整个触发器。',
        )}
      </div>
    </div>
  )
}

function DropdownVirtualDemo() {
  const t = useDocT()
  const [open, setOpen] = createSignal(false)
  // 初始矩形自己构造：服务端渲染时没有 DOMRect / Build the empty rect by hand, DOMRect is missing under SSR
  const emptyRect = { x: 0, y: 0, width: 0, height: 0, top: 0, right: 0, bottom: 0, left: 0 } as DOMRect
  const [origin, setOrigin] = createSignal<DOMRect>(emptyRect)
  const anchor = { getBoundingClientRect: () => origin() }

  const showAt = (event: MouseEvent) => {
    event.preventDefault()
    setOrigin(DOMRect.fromRect({ x: event.clientX, y: event.clientY }))
    setOpen(true)
  }

  return (
    <div class="doc-col">
      <div class="doc-dropdown-virtual" onContextMenu={showAt} onClick={() => setOpen(false)}>
        {t('Right click anywhere in this area', '在区域内右键任意位置')}
      </div>
      <Dropdown
        virtualRef={anchor}
        open={open()}
        onOpenChange={setOpen}
        placement="bottom-start"
        items={[
          { key: 'edit', label: t('Edit', '编辑') },
          { key: 'duplicate', label: t('Duplicate', '复制') },
          { key: 'd1', label: '', divider: true },
          { key: 'delete', label: t('Delete', '删除'), danger: true },
        ]}
        onSelect={key => toast.info(t(`Selected ${key}`, `选择了 ${key}`))}
      />
    </div>
  )
}

function DescriptionsDemo() {
  const t = useDocT()

  return (
    <div class="doc-col">
      <Descriptions
        title={t('User info', '用户信息')}
        extra={
          <Button size="sm" variant="link">
            {t('Edit', '编辑')}
          </Button>
        }
        items={[
          { label: t('Name', '姓名'), value: t('Zhang San', '张三') },
          { label: t('Age', '年龄'), value: '28' },
          { label: t('City', '城市'), value: t('Hangzhou', '杭州') },
          { label: t('Email', '邮箱'), value: 'zhangsan@example.com', span: 2 },
          { label: t('Role', '角色'), value: t('Frontend engineer', '前端工程师') },
        ]}
      />
      <Descriptions
        bordered
        size="sm"
        column={2}
        items={[
          { label: t('Order no.', '订单号'), value: 'EW-20261129' },
          {
            label: t('Status', '状态'),
            value: <StatusBadge label={t('Completed', '已完成')} tone="success" />,
          },
          { label: t('Amount', '金额'), value: '¥ 1,280.00' },
          { label: t('Created at', '创建时间'), value: '2026-11-29 16:20' },
        ]}
      />
    </div>
  )
}

const createTeam = (t: (en: string, zh: string) => string) => [
  { name: t('Zhang San', '张三'), role: `${t('Frontend engineer', '前端工程师')} · ${t('Hangzhou', '杭州')}` },
  { name: t('Li Si', '李四'), role: `${t('Product manager', '产品经理')} · ${t('Shanghai', '上海')}` },
  { name: t('Wang Wu', '王五'), role: `${t('Designer', '设计师')} · ${t('Beijing', '北京')}` },
  { name: t('Zhao Liu', '赵六'), role: `${t('Backend engineer', '后端工程师')} · ${t('Shenzhen', '深圳')}` },
  { name: t('Qian Qi', '钱七'), role: `${t('QA engineer', '测试工程师')} · ${t('Chengdu', '成都')}` },
]

function DescriptionsValueDemo() {
  const t = useDocT()

  return (
    <Descriptions
      title={t('Publish info', '发布信息')}
      column={3}
      extra={
        <Button size="sm" variant="link">
          {t('Edit', '编辑')}
        </Button>
      }
      items={[
        { label: t('Work title', '作品标题'), value: t('The first letter of autumn', '秋天的第一封信') },
        {
          label: t('Category', '分类'),
          value: (
            <Tag size="sm" tone="primary">
              {t('Prose', '散文')}
            </Tag>
          ),
        },
        {
          label: t('Status', '状态'),
          value: <StatusBadge label={t('Published', '已发布')} tone="success" />,
        },
        {
          label: t('Tags', '标签'),
          value: (
            <div class="doc-row">
              <Tag size="sm">{t('Essays', '随笔')}</Tag>
              <Tag size="sm">{t('Autumn', '秋天')}</Tag>
            </div>
          ),
          span: 2,
        },
        { label: t('Updated at', '更新时间'), value: '2026-11-29 16:20' },
      ]}
    />
  )
}

function DescriptionsColumnDemo() {
  const t = useDocT()

  return (
    <div class="doc-col">
      <Descriptions
        column={2}
        size="sm"
        bordered
        items={[
          { label: t('Order no.', '订单号'), value: 'EW-20261129' },
          { label: t('Ordered at', '下单时间'), value: '2026-11-29 10:08' },
          { label: t('Recipient', '收件人'), value: `${t('Zhang San', '张三')} / 13800000000` },
          { label: t('Address', '地址'), value: t('Xihu District, Hangzhou, Zhejiang', '浙江省杭州市西湖区'), span: 2 },
        ]}
      />
      <Descriptions
        column={4}
        size="sm"
        items={[
          { label: 'PV', value: '12,048' },
          { label: 'UV', value: '3,264' },
          { label: t('Likes', '点赞'), value: '286' },
          { label: t('Comments', '评论'), value: '42' },
        ]}
      />
    </div>
  )
}

function ListDemo() {
  const t = useDocT()

  return (
    <div class="doc-col">
      <List
        header={t('Team members', '团队成员')}
        footer={
          <Text type="secondary">
            {t(`${createTeam(t).length} members in total`, `共 ${createTeam(t).length} 位成员`)}
          </Text>
        }
        bordered
        dataSource={createTeam(t)}
        pagination={{ pageSize: 3 }}
        renderItem={item => (
          <List.Item
            extra={<Text type="secondary">{t('Joined 2024', '2024 加入')}</Text>}
            actions={[
              <Button size="sm" variant="link">
                {t('View', '查看')}
              </Button>,
              <Button size="sm" variant="link">
                {t('Edit', '编辑')}
              </Button>,
            ]}
          >
            <List.Item.Meta
              avatar={<Avatar text={item.name[0]} />}
              title={item.name}
              description={item.role}
            />
          </List.Item>
        )}
      />
      <List
        grid={{ column: 3, gutter: 12 }}
        dataSource={createTeam(t).slice(0, 3)}
        renderItem={item => <Card size="sm">{item.name}</Card>}
      />
      <List bordered dataSource={[]} empty={t('No data', '暂无数据')} />
    </div>
  )
}

function ListGridDemo() {
  const t = useDocT()

  return (
    <List
      grid={{ column: 2, gutter: 12 }}
      dataSource={createTeam(t).slice(0, 4)}
      renderItem={item => (
        <Card size="sm" hoverable>
          <div class="doc-row">
            <Avatar text={item.name[0]} />
            <div>
              <Text strong>{item.name}</Text>
              <div class="doc-note">{item.role}</div>
            </div>
          </div>
        </Card>
      )}
    />
  )
}

function ListAutoFitDemo() {
  const t = useDocT()

  return (
    <List
      grid={{ column: 'auto-fit', minColumnWidth: 180, gutter: 12 }}
      dataSource={createTeam(t).slice(0, 4)}
      renderItem={item => (
        <Card size="sm" hoverable>
          <div class="doc-row">
            <Avatar text={item.name[0]} />
            <div>
              <Text strong>{item.name}</Text>
              <div class="doc-note">{item.role}</div>
            </div>
          </div>
        </Card>
      )}
    />
  )
}

function ListCardLinkDemo() {
  const t = useDocT()

  return (
    <List
      grid={{ column: 'auto-fit', minColumnWidth: 180, gutter: 12 }}
      dataSource={createTeam(t).slice(0, 3)}
      renderItem={item => (
        <Link bare href="#/zh/card" class="doc-card-link">
          <Card size="sm" hoverable>
            <Text strong>{item.name}</Text>
            <div class="doc-note">{item.role}</div>
          </Card>
        </Link>
      )}
    />
  )
}

function ListStateDemo() {
  const t = useDocT()

  return (
    <div class="doc-col">
      <List
        header={t('Loading', '加载中')}
        bordered
        loading
        dataSource={createTeam(t)}
        renderItem={item => (
          <List.Item>
            <List.Item.Meta title={item.name} />
          </List.Item>
        )}
      />
      <List bordered dataSource={[]} empty={t('No matching members', '没有匹配的成员')} />
      <List
        bordered
        size="sm"
        split={false}
        itemLayout="vertical"
        dataSource={createTeam(t).slice(0, 2)}
        renderItem={item => (
          <List.Item
            actions={[
              <Button size="sm" variant="link">
                {t('View', '查看')}
              </Button>,
            ]}
          >
            <List.Item.Meta title={item.name} description={item.role} />
          </List.Item>
        )}
      />
    </div>
  )
}

function ListVirtualDemo() {
  const t = useDocT()
  const rows = Array.from({ length: 1000 }, (_, index) => ({
    id: index,
    name: t(`Member ${index + 1}`, `成员 ${index + 1}`),
  }))

  return (
    <List
      bordered
      virtual={{ height: 280, itemHeight: 48 }}
      dataSource={rows}
      renderItem={item => (
        <List.Item class="doc-virtual-item">
          <List.Item.Meta title={item.name} />
        </List.Item>
      )}
    />
  )
}

function StatisticDemo() {
  const t = useDocT()

  return (
    <div class="doc-row" style={{ gap: '32px' }}>
      <Statistic title={t('Total sales', '总销售额')} value={1280432.5} precision={2} prefix="¥" />
      <Statistic title={t('Orders', '订单量')} value={8642} suffix={t('orders', '单')} />
      <Statistic title={t('Growth rate', '增长率')} value="+18.6%" />
      <Statistic title={t('Loading', '加载中')} value={0} loading />
    </div>
  )
}

function StatisticFormatDemo() {
  const t = useDocT()

  return (
    <div class="doc-row" style={{ gap: '32px' }}>
      <Statistic title={t('Default grouping', '默认千分位')} value={1280432.5} precision={2} />
      <Statistic
        title={t('Space separator', '空格分隔')}
        value={1280432.5}
        precision={2}
        groupSeparator=" "
      />
      <Statistic
        title={t('Comma as decimal', '逗号作小数点')}
        value={1280432.5}
        precision={2}
        decimalSeparator=","
      />
      <Statistic title={t('Negative', '负数')} value={-8642.125} precision={1} />
    </div>
  )
}

function StatisticCardDemo() {
  const t = useDocT()

  return (
    <div class="doc-grid">
      <Card size="sm" title={t('Revenue this month', '本月营收')}>
        <Statistic value={286400} prefix="¥" precision={2} />
      </Card>
      <Card size="sm" title={t('New users', '新增用户')}>
        <Statistic value={1284} suffix={t('users', '人')} />
      </Card>
      <Card size="sm" title={t('Refund rate', '退款率')}>
        <Statistic value="1.8%" />
      </Card>
      <Card size="sm" title={t('Syncing', '同步中')}>
        <Statistic value={0} loading />
      </Card>
    </div>
  )
}

function ProgressDemo() {
  return (
    <div class="doc-col" style={{ 'max-width': '420px' }}>
      <Progress percent={30} />
      <Progress percent={100} status="success" />
      <Progress percent={62} status="error" size="lg" />
      <Progress percent={48} status="active" />
      <div class="doc-row">
        <Progress percent={72} type="circle" />
        <Progress percent={100} type="circle" status="success" />
        <Progress percent={36} type="circle" size="sm" />
      </div>
    </div>
  )
}

function ProgressDynamicDemo() {
  const t = useDocT()
  const [percent, setPercent] = createSignal(40)
  const clamp = (value: number) => Math.min(100, Math.max(0, value))

  return (
    <div class="doc-col" style={{ 'max-width': '420px' }}>
      <Progress percent={percent()} status={percent() >= 100 ? 'success' : 'active'} />
      <Progress percent={percent()} type="circle" status={percent() >= 100 ? 'success' : 'normal'} />
      <div class="doc-row">
        <Button size="sm" onClick={() => setPercent(value => clamp(value - 10))}>
          -10
        </Button>
        <Button size="sm" variant="primary" onClick={() => setPercent(value => clamp(value + 10))}>
          +10
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setPercent(0)}>
          {t('Reset', '重置')}
        </Button>
        <span class="doc-note">
          {t('Current', '当前')} {percent()}%
        </span>
      </div>
    </div>
  )
}

function ProgressLabelDemo() {
  const t = useDocT()

  return (
    <div class="doc-col" style={{ 'max-width': '420px' }}>
      <Progress percent={100} format={() => t('Completed', '已完成')} />
      <Progress
        percent={68}
        status="active"
        format={value => t('Uploading ' + value + '%', '上传中 ' + value + '%')}
      />
      <div class="doc-row">
        <Progress percent={45} type="circle" showInfo={false} />
        <Progress percent={45} size="sm" showInfo={false} />
        <Progress percent={45} size="lg" showInfo={false} />
      </div>
      <div class="doc-note">
        {t(
          'format overrides the label; with showInfo={false} only the progress visual remains.',
          'format 自定义文案，showInfo={false} 时只保留进度视觉。',
        )}
      </div>
    </div>
  )
}

function ProgressVariableDemo() {
  const t = useDocT()

  return (
    <div class="doc-col" style={{ 'max-width': '420px' }}>
      <Progress percent={36} class="doc-progress-thick" />
      <Progress percent={64} status="active" class="doc-progress-thick" />
      <div class="doc-note">
        {t(
          'Override --ew-progress-color, --ew-progress-track-bg, --ew-progress-track-height, --ew-progress-track-radius, --ew-progress-text-color and --ew-progress-font-size from a class.',
          '通过类名覆盖 --ew-progress-color、--ew-progress-track-bg、--ew-progress-track-height、--ew-progress-track-radius、--ew-progress-text-color 与 --ew-progress-font-size。',
        )}
      </div>
    </div>
  )
}

function ProgressStrokeDemo() {
  const t = useDocT()

  return (
    <div class="doc-col" style={{ 'max-width': '420px' }}>
      <Progress percent={40} strokeWidth={14} />
      <Progress percent={64} size="lg" strokeWidth={4} />
      <div class="doc-row">
        <Progress percent={72} type="circle" strokeWidth={4} />
        <Progress percent={72} type="circle" size="lg" strokeWidth={10} />
      </div>
      <div class="doc-note">
        {t(
          'strokeWidth sets the track height on the line form and the ring thickness on the circle form; it wins over the default that size would give.',
          'strokeWidth 在线性形态控制轨道高度、环形形态控制圆环粗细，并优先于 size 给出的默认值。',
        )}
      </div>
    </div>
  )
}

function TimelineDemo() {
  const t = useDocT()

  return (
    <div class="doc-col">
      <Timeline
        items={[
          {
            time: '2026-11-29 16:20',
            title: t('Release 1.0.0', '发布 1.0.0'),
            content: t('Shipped the first stable version', '完成首个稳定版本'),
            color: 'success',
          },
          {
            time: '2026-11-28 10:05',
            title: t('Fix style issues', '修复样式问题'),
            content: t('Adjusted dark theme contrast', '调整暗色主题对比度'),
            color: 'warning',
          },
          { time: '2026-11-27 09:30', title: t('Initialize repository', '初始化仓库') },
        ]}
      />
      <Timeline
        mode="alternate"
        items={[
          {
            time: '09:00',
            title: t('Standup', '站会'),
            content: t('Sync progress', '同步进度'),
            color: 'primary',
          },
          {
            time: '14:00',
            title: t('Review', '评审'),
            content: t('Component API discussion', '组件 API 讨论'),
            color: 'danger',
          },
          { time: '18:00', title: t('Release', '发布'), content: t('Canary rollout', '灰度上线') },
        ]}
      />
    </div>
  )
}

function TimelineIconDemo() {
  const t = useDocT()

  return (
    <Timeline
      items={[
        {
          time: '09:20',
          title: t('Submitted for review', '提交审核'),
          color: 'primary',
          icon: <Icon name="edit" size={8} />,
        },
        {
          time: '11:05',
          title: t('Review approved', '审核通过'),
          color: 'success',
          icon: <Icon name="check" size={8} />,
        },
        {
          time: '15:40',
          title: t('Canary release', '灰度发布'),
          color: 'warning',
          icon: <Icon name="upload" size={8} />,
        },
        {
          time: '18:00',
          title: t('Rolled back', '回滚版本'),
          color: 'danger',
          icon: <Icon name="refresh" size={8} />,
        },
      ]}
    />
  )
}

function TimelineRichDemo() {
  const t = useDocT()

  return (
    <Timeline
      mode="alternate"
      items={[
        {
          time: '2026-11-29',
          title: t('Release 1.1.0', '发布 1.1.0'),
          color: 'success',
          content: (
            <div class="doc-col" style={{ gap: '6px' }}>
              <Text>
                {t(
                  'Added the List grid and loading state, plus pagination examples.',
                  '新增 List 栅格与加载态，补齐分页示例。',
                )}
              </Text>
              <div class="doc-row">
                <Tag size="sm" tone="success">feature</Tag>
                <Tag size="sm">list</Tag>
              </div>
            </div>
          ),
        },
        {
          time: '2026-11-27',
          title: t('Fix dark contrast', '修复暗色对比度'),
          color: 'warning',
          content: t(
            'Adjusted the --ew-muted value to keep body text readable.',
            '调整 --ew-muted 取值，保证正文可读性。',
          ),
        },
      ]}
    />
  )
}

function CollapseDemo() {
  const t = useDocT()

  return (
    <div class="doc-col">
      <Collapse
        defaultActiveKeys={['basic']}
        items={[
          {
            key: 'basic',
            label: t('Basic usage', '基础用法'),
            children: <Text>{t('Panel content expanded by default.', '默认展开的面板内容。')}</Text>,
          },
          {
            key: 'nested',
            label: t('Nested content', '嵌套内容'),
            extra: <Tag size="sm">{t('Recommended', '推荐')}</Tag>,
            children: (
              <List
                split={false}
                dataSource={[t('List item one', '列表项一'), t('List item two', '列表项二')]}
                renderItem={item => (
                  <List.Item>
                    <List.Item.Meta title={item} />
                  </List.Item>
                )}
              />
            ),
          },
          {
            key: 'disabled',
            label: t('Disabled panel', '禁用面板'),
            disabled: true,
            children: <Text>{t('Cannot be expanded', '不可展开')}</Text>,
          },
        ]}
      />
      <Collapse
        accordion
        bordered={false}
        items={[
          {
            key: 'a',
            label: t('Accordion A', '手风琴 A'),
            children: <Text>{t('Only one panel is open at a time.', '同时只展开一个面板。')}</Text>,
          },
          {
            key: 'b',
            label: t('Accordion B', '手风琴 B'),
            children: <Text>{t('Expanding B collapses A.', '展开 B 会收起 A。')}</Text>,
          },
        ]}
      />
    </div>
  )
}

function CollapseControlledDemo() {
  const t = useDocT()
  const [keys, setKeys] = createSignal<string[]>(['profile'])

  return (
    <div class="doc-col">
      <Collapse
        activeKeys={keys()}
        onChange={setKeys}
        items={[
          {
            key: 'profile',
            label: t('Basic info', '基础信息'),
            children: (
              <Text>{t('The expanded state is driven by activeKeys.', '受控展开状态由 activeKeys 决定。')}</Text>
            ),
          },
          {
            key: 'security',
            label: t('Security settings', '安全设置'),
            children: (
              <Text>{t('External buttons can also rewrite the expanded keys.', '外部按钮也能改写展开项。')}</Text>
            ),
          },
          {
            key: 'notice',
            label: t('Notification preferences', '通知偏好'),
            children: (
              <Text>{t('onChange reports the latest key list.', 'onChange 回传最新的 key 列表。')}</Text>
            ),
          },
        ]}
      />
      <div class="doc-row">
        <Button size="sm" onClick={() => setKeys(['profile', 'security', 'notice'])}>
          {t('Expand all', '全部展开')}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setKeys([])}>
          {t('Collapse all', '全部收起')}
        </Button>
        <span class="doc-note">
          {t('Expanded: ', '当前展开：')}
          {keys().join(', ') || t('None', '无')}
        </span>
      </div>
    </div>
  )
}

function CollapseNestedDemo() {
  const t = useDocT()

  return (
    <Collapse
      defaultActiveKeys={['outer']}
      items={[
        {
          key: 'outer',
          label: t('Outer panel', '外层面板'),
          extra: (
            <Tag size="sm" tone="primary">
              {t('Nested', '含嵌套')}
            </Tag>
          ),
          children: (
            <Collapse
              bordered={false}
              defaultActiveKeys={['inner-a']}
              items={[
                {
                  key: 'inner-a',
                  label: t('Inner A', '内层 A'),
                  children: <Text>{t('Inner content A', '内层内容 A')}</Text>,
                },
                {
                  key: 'inner-b',
                  label: t('Inner B', '内层 B'),
                  children: <Text>{t('Inner content B', '内层内容 B')}</Text>,
                },
              ]}
            />
          ),
        },
        {
          key: 'plain',
          label: t('Plain panel', '普通面板'),
          children: <Text>{t('A panel without nesting.', '没有嵌套的面板。')}</Text>,
        },
      ]}
    />
  )
}

function SegmentedDemo() {
  const t = useDocT()
  const [view, setView] = createSignal('list')
  const [size, setSize] = createSignal<'sm' | 'md' | 'lg'>('md')

  return (
    <div class="doc-col">
      <Segmented
        options={[
          { label: t('List', '列表'), value: 'list' },
          { label: t('Card', '卡片'), value: 'card' },
          { label: t('Board', '看板'), value: 'board', disabled: true },
        ]}
        value={view()}
        onChange={setView}
      />
      <Segmented
        block
        size={size()}
        options={[
          { label: t('Compact', '紧凑'), value: 'sm', icon: <Icon name="menu" size="sm" /> },
          { label: t('Default', '默认'), value: 'md' },
          { label: t('Comfortable', '宽松'), value: 'lg' },
        ]}
        value={size()}
        onChange={value => setSize(value as 'sm' | 'md' | 'lg')}
      />
      <Text type="secondary">
        {t('Current view: ', '当前视图：')}
        {view()} / {t('Size: ', '尺寸：')}
        {size()}
      </Text>
    </div>
  )
}

function CarouselDemo() {
  const t = useDocT()
  const slides = () => [
    { title: t('Slide one', '标题一'), bg: 'linear-gradient(135deg, #6b4f3a, #b08968)' },
    { title: t('Slide two', '标题二'), bg: 'linear-gradient(135deg, #2f5d62, #5e8b7e)' },
    { title: t('Slide three', '标题三'), bg: 'linear-gradient(135deg, #3d405b, #e07a5f)' },
  ]

  return (
    <Carousel
      loop
      autoplay
      interval={3000}
      items={slides().map(slide => (
        <div
          style={{
            height: '220px',
            display: 'grid',
            'place-items': 'center',
            color: '#fff',
            'font-size': '24px',
            background: slide.bg,
          }}
        >
          {slide.title}
        </div>
      ))}
    />
  )
}

function SegmentedBlockDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal('week')

  return (
    <div class="doc-col">
      <Segmented
        block
        value={value()}
        onChange={setValue}
        options={[
          { label: t('Daily', '按日'), value: 'day' },
          { label: t('Weekly', '按周'), value: 'week' },
          { label: t('Monthly', '按月'), value: 'month' },
          { label: t('Yearly', '按年'), value: 'year', disabled: true },
        ]}
      />
      <Segmented
        disabled
        defaultValue="grid"
        options={[
          { label: t('Grid', '网格'), value: 'grid' },
          { label: t('List', '列表'), value: 'list' },
        ]}
      />
      <div class="doc-note">
        {t('Current value: ', '当前值：')}
        {value()}
        {t('; when disabled globally, no option can be clicked.', '；整体禁用时所有选项都不可点击。')}
      </div>
    </div>
  )
}

function SegmentedIconDemo() {
  const t = useDocT()

  return (
    <div class="doc-row">
      <Segmented
        defaultValue="list"
        options={[
          { label: t('List', '列表'), value: 'list', icon: <Icon name="menu" size="sm" /> },
          { label: t('Card', '卡片'), value: 'card', icon: <Icon name="image" size="sm" /> },
          { label: t('Data', '数据'), value: 'chart', icon: <Icon name="spark" size="sm" /> },
        ]}
      />
      <Segmented
        size="sm"
        defaultValue="edit"
        options={[
          { label: t('Edit', '编辑'), value: 'edit', icon: <Icon name="edit" size="sm" /> },
          { label: t('Preview', '预览'), value: 'preview', icon: <Icon name="eye" size="sm" /> },
        ]}
      />
    </div>
  )
}

const carouselItems = (t: (en: string, zh: string) => string) =>
  [
    [t('First slide', '第一屏'), 'linear-gradient(135deg, #6b4f3a, #b08968)'],
    [t('Second slide', '第二屏'), 'linear-gradient(135deg, #2f5d62, #5e8b7e)'],
    [t('Third slide', '第三屏'), 'linear-gradient(135deg, #3d405b, #e07a5f)'],
  ].map(([title, bg]) => (
    <div
      style={{
        height: '180px',
        display: 'grid',
        'place-items': 'center',
        color: '#fff',
        'font-size': '20px',
        background: bg,
      }}
    >
      {title}
    </div>
  ))

function CarouselEffectDemo() {
  const t = useDocT()
  const effects = (): { effect: CarouselEffect; label: string }[] => [
    { effect: 'slide', label: t('Slide', '滑动') },
    { effect: 'fade', label: t('Fade', '渐隐') },
    { effect: 'blinds', label: t('Blinds', '百叶窗') },
    { effect: '3d', label: t('3D flip', '3D 翻转') },
  ]

  return (
    <div class="doc-grid">
      <For each={effects()}>
        {item => (
          <div class="doc-col">
            <Text type="secondary">
              effect="{item.effect}" · {item.label}
            </Text>
            <Carousel effect={item.effect} loop arrows items={carouselItems(t)} />
          </div>
        )}
      </For>
    </div>
  )
}

function CarouselLoopDemo() {
  const t = useDocT()
  const [index, setIndex] = createSignal(0)

  return (
    <div class="doc-col">
      <Carousel
        loop
        autoplay
        interval={2200}
        arrows={false}
        items={carouselItems(t)}
        onChange={setIndex}
      />
      <Text type="secondary">
        {t(
          `With loop enabled, advancing past the last slide wraps back to the first seamlessly; currently on slide ${index() + 1}.`,
          `loop 开启后从最后一屏继续前进会回到第一屏，首尾无缝衔接；当前第 ${index() + 1} 屏。`,
        )}
      </Text>
    </div>
  )
}

function CarouselDotDemo() {
  const t = useDocT()

  return (
    <div class="doc-col">
      <Carousel dotPosition="top" arrows={false} items={carouselItems(t)} />
      <Carousel dotPosition="left" items={carouselItems(t)} />
    </div>
  )
}

function CarouselIndexDemo() {
  const t = useDocT()
  const [index, setIndex] = createSignal(1)

  return (
    <div class="doc-col">
      <Carousel initialIndex={1} onChange={setIndex} items={carouselItems(t)} />
      <Text type="secondary">
        {t(`Slide ${index() + 1}`, `当前第 ${index() + 1} 屏`)}
      </Text>
    </div>
  )
}

function CalendarDemo() {
  const t = useDocT()
  const [date, setDate] = createSignal('2026-11-29')

  return (
    <div class="doc-col">
      <Calendar
        value={date()}
        onSelect={setDate}
        cellRender={day =>
          day.getDate() === 15 ? (
            <span style={{ 'font-size': '10px', color: 'var(--ew-accent)' }}>●</span>
          ) : (
            <span />
          )
        }
      />
      <Text type="secondary">
        {t('Selected: ', '当前选择：')}
        {date()}
      </Text>
    </div>
  )
}

function CalendarYearDemo() {
  const t = useDocT()
  const [date, setDate] = createSignal('2026-11-29')

  return (
    <div class="doc-col">
      <Calendar mode="year" value={date()} onSelect={setDate} />
      <Text type="secondary">
        {t('Selected: ', '选中：')}
        {date()}
      </Text>
    </div>
  )
}

function CalendarFullscreenDemo() {
  const t = useDocT()
  const [date, setDate] = createSignal('2026-11-29')

  const today = () => {
    const now = new Date()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    return now.getFullYear() + '-' + month + '-' + day
  }

  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button size="sm" variant="ghost" onClick={() => setDate(today())}>
          {t('Back to today', '回到今天')}
        </Button>
        <span class="doc-note">
          {t(
            'fullscreen lets the calendar fill its parent, handy for embedding it directly in a page body.',
            'fullscreen 让日历铺满父容器，适合直接嵌在页面主体里。',
          )}
        </span>
      </div>
      <Calendar fullscreen value={date()} onSelect={setDate} />
    </div>
  )
}

function WatermarkDemo() {
  const t = useDocT()

  return (
    <Watermark
      text={[t('Canxiaoman', '餐小满'), t('Internal', '内部资料')]}
      gap={[90, 90]}
      opacity={0.16}
    >
      <Card size="sm" title={t('Internal document', '内部文档')}>
        <Text>
          {t(
            'The watermark tiles above the content without capturing mouse events — ideal for internal docs, previews and exported screenshots.',
            '水印平铺在内容之上，不响应鼠标交互，适合内部资料、预览页与导出截图。',
          )}
        </Text>
      </Card>
    </Watermark>
  )
}

function WatermarkStyleDemo() {
  const t = useDocT()

  return (
    <div class="doc-col">
      <Watermark
        text={t('Internal use only', '仅内部使用')}
        rotate={0}
        fontSize={12}
        gap={[80, 80]}
        opacity={0.12}
      >
        <Card size="sm" title={t('Horizontal watermark', '水平水印')}>
          <Text>
            {t(
              'rotate={0} keeps it horizontal; font size and gap can follow the container width.',
              'rotate={0} 保持水平，字号与间距可按容器宽度调整。',
            )}
          </Text>
        </Card>
      </Watermark>
      <Watermark
        text={[t('Draft', '草稿'), t('Do not distribute', '禁止外传')]}
        gap={[120, 120]}
        opacity={0.2}
        color="#8f2d6b"
      >
        <Card size="sm" title={t('Colorful multi-line watermark', '彩色多行水印')}>
          <Text>
            {t(
              'An array for text draws multiple lines; color accepts any CSS color.',
              'text 传数组时分多行绘制，color 支持任意 CSS 颜色。',
            )}
          </Text>
        </Card>
      </Watermark>
    </div>
  )
}

function WatermarkDarkDemo() {
  const t = useDocT()

  return (
    <Watermark text="DRAFT" color="#ffffff" opacity={0.22} rotate={-16} gap={[110, 110]}>
      <div
        style={{
          padding: '24px',
          'border-radius': '12px',
          background: '#2f2a26',
          color: '#f7f2ea',
        }}
      >
        <Text strong>{t('Dark preview', '深色底稿预览')}</Text>
        <div class="doc-note" style={{ color: 'rgba(247, 242, 234, 0.7)' }}>
          {t(
            'A light watermark sits on the dark background and is captured in exported screenshots.',
            '浅色水印叠在深色背景之上，导出截图时会一并带上。',
          )}
        </div>
      </div>
    </Watermark>
  )
}

function QRCodeDemo() {
  return (
    <div class="doc-row">
      <QRCode value="https://ew-solid-ui.example.com/components/qrcode" size={160} />
      <QRCode value="https://ew-solid-ui.example.com" size={120} level="H" color="#2f5d62" />
    </div>
  )
}

function QRCodeLevelDemo() {
  const t = useDocT()

  return (
    <div class="doc-row" style={{ 'align-items': 'flex-start', gap: '20px' }}>
      <QRCode value="https://ew-solid-ui.example.com/a" size={120} level="L" margin={4} />
      <QRCode value="https://ew-solid-ui.example.com/b" size={120} level="Q" color="#2f5d62" />
      <QRCode value="https://ew-solid-ui.example.com/c" size={120} level="H" bgColor="#f7f2ea" />
      <div class="doc-note">
        {t(
          'A higher level tolerates more damage but packs denser modules; margin controls the quiet zone width.',
          'level 越高容错越强、码点越密；margin 控制静区宽度。',
        )}
      </div>
    </div>
  )
}

function QRCodeFallbackDemo() {
  const t = useDocT()

  return (
    <div class="doc-row">
      <QRCode
        value=""
        size={120}
        fallback={<Text type="secondary">{t('Content is empty', '内容为空')}</Text>}
      />
      <div class="doc-note">
        {t(
          'When value is empty the fallback renders directly and the QR generator is never loaded.',
          'value 为空时直接渲染 fallback，不会加载二维码生成器。',
        )}
      </div>
    </div>
  )
}

export const dataEntries: DocEntry[] = [
  {
    id: 'descriptions',
    group: 'data',
    name: { zh: 'Descriptions 描述列表', en: 'Descriptions' },
    desc: {
      zh: '网格描述列表，支持跨列、带边框表格形态与标题区。',
      en: 'Grid descriptions with span, bordered mode and header.',
    },
    demo: () => <DescriptionsDemo />,
    code: `import { Descriptions } from 'ew-solid-ui'

<Descriptions
  title="User info"
  items={[
    { label: 'Name', value: 'Zhang San' },
    { label: 'Email', value: 'zhangsan@example.com', span: 2 },
  ]}
/>

<Descriptions bordered size="sm" column={2} items={items} />`,
    demos: [
      {
        title: { zh: '值为 JSX', en: 'JSX values' },
        desc: {
          zh: 'value 支持任意 JSX，可直接放 Tag、StatusBadge 等组件，配合 span 让长内容跨列。',
          en: 'value accepts any JSX such as Tag or StatusBadge; pair with span for long content.',
        },
        demo: () => <DescriptionsValueDemo />,
        code: `import { Button, Descriptions, StatusBadge, Tag } from 'ew-solid-ui'

<Descriptions
  title="Publish info"
  column={3}
  extra={<Button size="sm" variant="link">Edit</Button>}
  items={[
    { label: 'Work title', value: 'The first letter of autumn' },
    { label: 'Category', value: <Tag size="sm" tone="primary">Prose</Tag> },
    { label: 'Status', value: <StatusBadge label="Published" tone="success" /> },
    { label: 'Tags', value: <div class="doc-row"><Tag size="sm">Essays</Tag></div>, span: 2 },
  ]}
/>`,
      },
      {
        title: { zh: '列数与跨列', en: 'Columns and span' },
        desc: {
          zh: 'column 控制每行列数，bordered 切换表格形态，span 让单项跨多列。',
          en: 'column sets the grid, bordered switches to the table look, span widens a single item.',
        },
        demo: () => <DescriptionsColumnDemo />,
        code: `import { Descriptions } from 'ew-solid-ui'

<Descriptions
  column={2}
  size="sm"
  bordered
  items={[
    { label: 'Order no.', value: 'EW-20261129' },
    { label: 'Ordered at', value: '2026-11-29 10:08' },
    { label: 'Address', value: 'Xihu District, Hangzhou, Zhejiang', span: 2 },
  ]}
/>

<Descriptions column={4} size="sm" items={stats} />`,
      },
    ],
    props: [
      { name: 'items', type: 'DescriptionItem[]', desc: { zh: '描述项（label / value / span）', en: 'Items' } },
      { name: 'column', type: 'number', default: '3', desc: { zh: '每行列数', en: 'Columns per row' } },
      { name: 'bordered', type: 'boolean', default: 'false', desc: { zh: '边框表格形态', en: 'Bordered' } },
      { name: 'size', type: "'sm' | 'md'", default: "'md'", desc: { zh: '尺寸', en: 'Size' } },
      { name: 'title / extra', type: 'JSX.Element | string', desc: { zh: '标题与右侧操作', en: 'Title and extra' } },
    ],
  },
  {
    id: 'list',
    group: 'data',
    name: { zh: 'List 列表', en: 'List' },
    desc: {
      zh: 'dataSource + renderItem 驱动，支持头尾区域、边框、栅格（固定列数或 auto-fit 自适应）、竖向布局、分页、虚拟滚动、加载骨架与空状态；条目用 List.Item / List.Item.Meta 组合，List.Item 的原生属性与事件会透传到 li。',
      en: 'Driven by dataSource + renderItem with header/footer, borders, grid (fixed columns or auto-fit), vertical layout, pagination, virtual scrolling, skeleton and empty state; items compose via List.Item / List.Item.Meta, and List.Item forwards native attributes and events to the li.',
    },
    demo: () => <ListDemo />,
    code: `import { Avatar, Button, List } from 'ew-solid-ui'

<List
  header="Team members"
  bordered
  dataSource={team}
  pagination={{ pageSize: 3 }}
  renderItem={item => (
    <List.Item
      extra={<Text type="secondary">Joined 2024</Text>}
      actions={[<Button size="sm" variant="link">View</Button>]}
    >
      <List.Item.Meta avatar={<Avatar text={item.name[0]} />} title={item.name} description={item.role} />
    </List.Item>
  )}
/>

<List grid={{ column: 3, gutter: 12 }} dataSource={items} renderItem={render} />`,
    demos: [
      {
        title: { zh: '卡片栅格', en: 'Grid layout' },
        desc: {
          zh: 'grid 把条目排成等宽栅格，renderItem 返回 Card 即可得到卡片列表。',
          en: 'grid lays items out in equal columns; return a Card from renderItem for a card list.',
        },
        demo: () => <ListGridDemo />,
        code: `import { Avatar, Card, List, Text } from 'ew-solid-ui'

<List
  grid={{ column: 2, gutter: 12 }}
  dataSource={team}
  renderItem={item => (
    <Card size="sm" hoverable>
      <div class="doc-row">
        <Avatar text={item.name[0]} />
        <div>
          <Text strong>{item.name}</Text>
          <div class="doc-note">{item.role}</div>
        </div>
      </div>
    </Card>
  )}
/>`,
      },
      {
        title: { zh: '自适应列数', en: 'Auto-fit columns' },
        since: '0.0.12',
        desc: {
          zh: "grid.column 传 'auto-fit' 时按 minColumnWidth 自动换列，窄容器自动退成单列，不用再手写媒体查询。",
          en: "With grid.column set to 'auto-fit', columns wrap by minColumnWidth and fall back to a single column on narrow containers, so no media queries are needed.",
        },
        demo: () => <ListAutoFitDemo />,
        code: `import { Card, List } from 'ew-solid-ui'

<List
  grid={{ column: 'auto-fit', minColumnWidth: 180, gutter: 12 }}
  dataSource={team}
  renderItem={item => <Card size="sm" hoverable>{item.name}</Card>}
/>`,
      },
      {
        title: { zh: '整张卡片当链接', en: 'Whole card as a link' },
        since: '0.0.12',
        desc: {
          zh: 'renderItem 里用 Link bare 包住 Card：bare 不带 Button 的 display / padding / color，卡片布局由 Card 决定，整块卡片都能点击。',
          en: 'Wrap the Card in Link bare inside renderItem: bare drops the Button display / padding / color, the Card keeps its layout, and the whole card becomes clickable.',
        },
        demo: () => <ListCardLinkDemo />,
        code: `import { Card, Link, List, Text } from 'ew-solid-ui'

<List
  grid={{ column: 'auto-fit', minColumnWidth: 180 }}
  dataSource={team}
  renderItem={item => (
    <Link bare href={\`/works/\${item.id}\`} class="card-link">
      <Card size="sm" hoverable>
        <Text strong>{item.name}</Text>
      </Card>
    </Link>
  )}
/>`,
      },
      {
        title: { zh: '加载与空态', en: 'Loading and empty' },
        desc: {
          zh: 'loading 渲染骨架屏，empty 替换内置空状态；itemLayout="vertical" 把操作组移到内容下方。',
          en: 'loading shows a skeleton, empty replaces the built-in empty state; itemLayout="vertical" moves actions below.',
        },
        demo: () => <ListStateDemo />,
        code: `import { Button, List } from 'ew-solid-ui'

<List header="Loading" bordered loading dataSource={team} renderItem={render} />
<List bordered dataSource={[]} empty="No matching members" />

<List
  bordered
  size="sm"
  split={false}
  itemLayout="vertical"
  dataSource={team.slice(0, 2)}
  renderItem={item => (
    <List.Item actions={[<Button size="sm" variant="link">View</Button>]}>
      <List.Item.Meta title={item.name} description={item.role} />
    </List.Item>
  )}
/>`,
      },
      {
        title: { zh: '虚拟滚动', en: 'Virtual scrolling' },
        since: '0.0.6',
        desc: {
          zh: 'virtual 固定滚动容器高度与行高，只渲染窗口内的条目，适合上千条数据；行高需与 itemHeight 一致。与 children / grid / pagination 互斥。',
          en: 'virtual fixes the viewport and row height so only visible items render, which suits thousands of rows; the row height must match itemHeight. It is mutually exclusive with children, grid and pagination.',
        },
        demo: () => <ListVirtualDemo />,
        code: `import { List } from 'ew-solid-ui'

const rows = Array.from({ length: 1000 }, (_, index) => ({
  id: index,
  name: \`Member \${index + 1}\`,
}))

<List
  bordered
  virtual={{ height: 280, itemHeight: 48 }}
  dataSource={rows}
  renderItem={item => (
    <List.Item class="row">
      <List.Item.Meta title={item.name} />
    </List.Item>
  )}
/>`,
      },
    ],
    props: [
      { name: 'dataSource / renderItem', type: 'T[] / (item, index) => JSX.Element', desc: { zh: '数据与条目渲染', en: 'Data and item renderer' } },
      { name: 'header / footer', type: 'JSX.Element | string', desc: { zh: '头尾区域', en: 'Header / footer' } },
      { name: 'bordered / split', type: 'boolean', default: 'false / true', desc: { zh: '边框与分隔线', en: 'Border and split lines' } },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", desc: { zh: '尺寸', en: 'Size' } },
      { name: 'itemLayout', type: "'horizontal' | 'vertical'", default: "'horizontal'", desc: { zh: '操作组位置', en: 'Actions placement' } },
      { name: 'grid', type: "{ gutter?, column?: number | 'auto-fit', minColumnWidth? }", desc: { zh: "栅格布局；column 传 'auto-fit' 时按 minColumnWidth 自动换列", en: "Grid layout; column='auto-fit' wraps by minColumnWidth" } },
      { name: 'pagination', type: 'false | { pageSize?, current?, onChange? }', desc: { zh: '内建分页', en: 'Built-in pagination' } },
      { name: 'virtual', type: '{ height, itemHeight, overscan? }', desc: { zh: '虚拟滚动，itemHeight 可为函数以支持变高；与 children / grid / pagination 互斥', en: 'Virtual scrolling; itemHeight may be a function for variable heights. Exclusive with children, grid and pagination' } },
      { name: 'loading / empty', type: 'boolean / JSX.Element | string', desc: { zh: '加载骨架与空状态', en: 'Skeleton and empty state' } },
      { name: 'List.Item', type: '{ actions?, extra?, ...原生属性 }', desc: { zh: '条目容器；class / onClick / aria-* 等透传到 li，可整行点击', en: 'Item container; class / onClick / aria-* are forwarded to the li for whole-row clicks' } },
      { name: 'List.Item.Meta', type: '{ avatar?, title?, description? }', desc: { zh: '条目元信息', en: 'Item meta' } },
    ],
  },
  {
    id: 'statistic',
    group: 'data',
    name: { zh: 'Statistic 统计数值', en: 'Statistic' },
    desc: {
      zh: '千分位、精度、前后缀与加载骨架。',
      en: 'Thousands separator, precision, prefix/suffix and loading skeleton.',
    },
    demo: () => <StatisticDemo />,
    code: `import { Statistic } from 'ew-solid-ui'

<Statistic title="Total sales" value={1280432.5} precision={2} prefix="¥" />
<Statistic title="Orders" value={8642} suffix="orders" />`,
    demos: [
      {
        title: { zh: '格式化选项', en: 'Formatting' },
        desc: {
          zh: 'groupSeparator / decimalSeparator 控制分隔符，precision 控制小数位，负数会自动保留符号。',
          en: 'groupSeparator and decimalSeparator control separators; precision sets decimals and negatives keep their sign.',
        },
        demo: () => <StatisticFormatDemo />,
        code: `import { Statistic } from 'ew-solid-ui'

<Statistic title="Default grouping" value={1280432.5} precision={2} />
<Statistic title="Space separator" value={1280432.5} precision={2} groupSeparator=" " />
<Statistic title="Comma as decimal" value={1280432.5} precision={2} decimalSeparator="," />
<Statistic title="Negative" value={-8642.125} precision={1} />`,
      },
      {
        title: { zh: '卡片组合', en: 'Inside cards' },
        desc: {
          zh: '去掉 title 后放进 Card，就是常见的仪表盘指标卡；加载态同样对齐卡片高度。',
          en: 'Drop the title and nest it in a Card for dashboard metrics; the loading state keeps the same layout.',
        },
        demo: () => <StatisticCardDemo />,
        code: `import { Card, Statistic } from 'ew-solid-ui'

<div class="doc-grid">
  <Card size="sm" title="Revenue this month">
    <Statistic value={286400} prefix="¥" precision={2} />
  </Card>
  <Card size="sm" title="New users">
    <Statistic value={1284} suffix="users" />
  </Card>
  <Card size="sm" title="Syncing">
    <Statistic value={0} loading />
  </Card>
</div>`,
      },
    ],
    props: [
      { name: 'value', type: 'number | string', desc: { zh: '数值', en: 'Value' } },
      { name: 'precision', type: 'number', desc: { zh: '小数位', en: 'Precision' } },
      { name: 'prefix / suffix', type: 'JSX.Element | string', desc: { zh: '前后缀', en: 'Prefix / suffix' } },
      { name: 'groupSeparator', type: 'string', default: "','", desc: { zh: '千分位符', en: 'Group separator' } },
      { name: 'loading', type: 'boolean', default: 'false', desc: { zh: '加载骨架', en: 'Loading' } },
      {
        name: 'as / for',
        type: "'div' | 'output' / string",
        default: "'div'",
        desc: {
          zh: '数值容器标签；实时变化的读数用 as="output" 获得原生 status 语义，for 关联被读数的表单控件 id，静态统计保持默认 div',
          en: 'Value wrapper tag; use as="output" for live readouts to get native status semantics, with for linking the controls it reports; static statistics keep the default div',
        },
      },
      {
        name: 'live',
        type: 'boolean',
        default: 'false',
        desc: {
          zh: 'as="output" 时是否让读屏播报数值变化；默认关闭（aria-live="off"），避免拖动中的高频读数刷屏，需要播报时显式打开',
          en: 'Whether screen readers announce value changes for as="output"; off by default (aria-live="off") so high-frequency readouts do not flood the reader, opt in explicitly',
        },
      },
    ],
  },
  {
    id: 'progress',
    group: 'data',
    name: { zh: 'Progress 进度条', en: 'Progress' },
    desc: {
      zh: '线性 / 环形进度，success / error / active 状态与尺寸。',
      en: 'Line or circle progress with success / error / active states and sizes.',
    },
    demo: () => <ProgressDemo />,
    code: `import { Progress } from 'ew-solid-ui'

<Progress percent={30} />
<Progress percent={100} status="success" />
<Progress percent={72} type="circle" />`,
    demos: [
      {
        title: { zh: '动态进度', en: 'Interactive progress' },
        desc: {
          zh: 'percent 是受控值，配合信号与按钮即可联动线性 / 环形两种形态。',
          en: 'percent is controlled; wire it to a signal to drive both line and circle progress.',
        },
        demo: () => <ProgressDynamicDemo />,
        code: `import { Button, Progress } from 'ew-solid-ui'

const [percent, setPercent] = createSignal(40)
const clamp = (value: number) => Math.min(100, Math.max(0, value))

<Progress percent={percent()} status={percent() >= 100 ? 'success' : 'active'} />
<Progress percent={percent()} type="circle" />

<Button size="sm" onClick={() => setPercent(value => clamp(value - 10))}>-10</Button>
<Button size="sm" onClick={() => setPercent(value => clamp(value + 10))}>+10</Button>`,
      },
      {
        title: { zh: '自定义文案', en: 'Custom label' },
        desc: {
          zh: 'format 接管右侧文案，showInfo={false} 只保留进度视觉，适合外置说明文字。',
          en: 'format overrides the label; showInfo={false} hides it entirely for external captions.',
        },
        demo: () => <ProgressLabelDemo />,
        code: `import { Progress } from 'ew-solid-ui'

<Progress percent={100} format={() => 'Completed'} />
<Progress percent={68} status="active" format={value => 'Uploading ' + value + '%'} />

<Progress percent={45} type="circle" showInfo={false} />
<Progress percent={45} size="lg" showInfo={false} />`,
      },
      {
        title: { zh: 'CSS 变量', en: 'CSS variables' },
        desc: {
          zh: '颜色、轨道高度与圆角都走 CSS 变量，用类名覆盖即可，不需要穿透内部结构。',
          en: 'Colors, track height and radius are CSS variables; override them from a class instead of reaching into the internals.',
        },
        demo: () => <ProgressVariableDemo />,
        code: `import { Progress } from 'ew-solid-ui'

<Progress percent={36} class="progress-thick" />

/* CSS */
.progress-thick {
  --ew-progress-color: #6c5ce7;
  --ew-progress-track-height: 14px;
  --ew-progress-track-bg: #efe7ff;
  --ew-progress-text-color: #4b3f8f;
}`,
      },
      {
        title: { zh: '线宽 strokeWidth', en: 'Stroke width' },
        since: '0.0.13',
        desc: {
          zh: 'strokeWidth 用像素值同时控制线性轨道高度与环形圆环粗细，优先于 size 的默认值，不用再覆盖内部类或变量。',
          en: 'strokeWidth sets the line track height and the circle ring thickness in px, overriding the default from size without touching inner classes or variables.',
        },
        demo: () => <ProgressStrokeDemo />,
        code: `import { Progress } from 'ew-solid-ui'

<Progress percent={40} strokeWidth={14} />
<Progress percent={64} size="lg" strokeWidth={4} />
<Progress percent={72} type="circle" strokeWidth={4} />`,
      },
    ],
    props: [
      { name: 'percent', type: 'number', desc: { zh: '0-100', en: '0-100' } },
      { name: 'type', type: "'line' | 'circle'", default: "'line'", desc: { zh: '形态', en: 'Type' } },
      { name: 'status', type: "'normal' | 'active' | 'success' | 'error'", default: "'normal'", desc: { zh: '状态', en: 'Status' } },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", desc: { zh: '尺寸', en: 'Size' } },
      { name: 'strokeWidth', type: 'number', desc: { zh: '线宽（px）：线性为轨道高度，环形为圆环粗细（0.0.13 新增）', en: 'Stroke width in px: track height for line, ring thickness for circle (added in 0.0.13)' } },
      { name: 'format', type: '(percent: number) => string', desc: { zh: '自定义文案', en: 'Custom label' } },
    ],
  },
  {
    id: 'timeline',
    group: 'data',
    name: { zh: 'Timeline 时间轴', en: 'Timeline' },
    desc: {
      zh: '左侧节点 + 内容，支持语义色、图标与左右交替布局。',
      en: 'Marker + content timeline with colors, icons and alternate mode.',
    },
    demo: () => <TimelineDemo />,
    code: `import { Timeline } from 'ew-solid-ui'

<Timeline
  items={[
    { time: '16:20', title: 'Release 1.0.0', content: 'Shipped the first stable version', color: 'success' },
    { time: '10:05', title: 'Fix style issues', color: 'warning' },
  ]}
/>

<Timeline mode="alternate" items={items} />`,
    demos: [
      {
        title: { zh: '图标节点', en: 'Icon markers' },
        desc: {
          zh: 'icon 渲染在节点圆点内，配合 color 可以表达提审、通过、发布、回滚等状态。',
          en: 'icon renders inside the marker dot; combine with color for review, approve, release or rollback states.',
        },
        demo: () => <TimelineIconDemo />,
        code: `import { Icon, Timeline } from 'ew-solid-ui'

<Timeline
  items={[
    { time: '09:20', title: 'Submitted for review', color: 'primary', icon: <Icon name="edit" size={8} /> },
    { time: '11:05', title: 'Review approved', color: 'success', icon: <Icon name="check" size={8} /> },
    { time: '18:00', title: 'Rolled back', color: 'danger', icon: <Icon name="refresh" size={8} /> },
  ]}
/>`,
      },
      {
        title: { zh: '富内容节点', en: 'Rich content' },
        desc: {
          zh: 'content 接受 JSX，可以塞入说明文字与标签；alternate 让节点左右交替排列。',
          en: 'content accepts JSX such as descriptions and tags; alternate staggers nodes left and right.',
        },
        demo: () => <TimelineRichDemo />,
        code: `import { Tag, Text, Timeline } from 'ew-solid-ui'

<Timeline
  mode="alternate"
  items={[
    {
      time: '2026-11-29',
      title: 'Release 1.1.0',
      color: 'success',
      content: (
        <div class="doc-col" style={{ gap: '6px' }}>
          <Text>Added the List grid and loading state, plus pagination examples.</Text>
          <div class="doc-row">
            <Tag size="sm" tone="success">feature</Tag>
            <Tag size="sm">list</Tag>
          </div>
        </div>
      ),
    },
    { time: '2026-11-27', title: 'Fix dark contrast', color: 'warning', content: 'Adjusted the --ew-muted value.' },
  ]}
/>`,
      },
    ],
    props: [
      { name: 'items', type: 'TimelineItem[]', desc: { zh: '节点（time / title / content / color / icon）', en: 'Items' } },
      { name: 'mode', type: "'left' | 'alternate'", default: "'left'", desc: { zh: '布局', en: 'Mode' } },
    ],
  },
  {
    id: 'collapse',
    group: 'data',
    name: { zh: 'Collapse 折叠面板', en: 'Collapse' },
    desc: {
      zh: '受控/非受控、手风琴模式、禁用面板与标题附加区。',
      en: 'Controlled / uncontrolled, accordion, disabled panels and extra slot.',
    },
    demo: () => <CollapseDemo />,
    code: `import { Collapse } from 'ew-solid-ui'

<Collapse
  defaultActiveKeys={['basic']}
  items={[
    { key: 'basic', label: 'Basic usage', children: <Text>Content</Text> },
    { key: 'disabled', label: 'Disabled panel', disabled: true },
  ]}
/>

<Collapse accordion items={items} />`,
    demos: [
      {
        title: { zh: '受控展开', en: 'Controlled panels' },
        desc: {
          zh: '传 activeKeys + onChange 接管展开状态，外部按钮可以一次展开或收起全部面板。',
          en: 'Control panels with activeKeys + onChange so external buttons can expand or collapse everything.',
        },
        demo: () => <CollapseControlledDemo />,
        code: `import { Button, Collapse } from 'ew-solid-ui'

const [keys, setKeys] = createSignal<string[]>(['profile'])

<Collapse
  activeKeys={keys()}
  onChange={setKeys}
  items={[
    { key: 'profile', label: 'Basic info', children: <Text>The expanded state is driven by activeKeys.</Text> },
    { key: 'security', label: 'Security settings', children: <Text>External buttons can also rewrite the expanded keys.</Text> },
  ]}
/>

<Button size="sm" onClick={() => setKeys(['profile', 'security'])}>Expand all</Button>
<Button size="sm" variant="ghost" onClick={() => setKeys([])}>Collapse all</Button>`,
      },
      {
        title: { zh: '嵌套面板', en: 'Nested panels' },
        desc: {
          zh: '面板内容可以再放一层 Collapse，内层用 bordered={false} 去掉重复边框。',
          en: 'Panels can host another Collapse; use bordered={false} to drop the duplicated frame.',
        },
        demo: () => <CollapseNestedDemo />,
        code: `import { Collapse, Tag, Text } from 'ew-solid-ui'

<Collapse
  defaultActiveKeys={['outer']}
  items={[
    {
      key: 'outer',
      label: 'Outer panel',
      extra: <Tag size="sm" tone="primary">Nested</Tag>,
      children: (
        <Collapse
          bordered={false}
          defaultActiveKeys={['inner-a']}
          items={[
            { key: 'inner-a', label: 'Inner A', children: <Text>Inner content A</Text> },
            { key: 'inner-b', label: 'Inner B', children: <Text>Inner content B</Text> },
          ]}
        />
      ),
    },
    { key: 'plain', label: 'Plain panel', children: <Text>A panel without nesting.</Text> },
  ]}
/>`,
      },
    ],
    props: [
      { name: 'items', type: 'CollapseItem[]', desc: { zh: '面板项', en: 'Items' } },
      { name: 'activeKeys / defaultActiveKeys', type: 'string[]', desc: { zh: '受控 / 默认展开', en: 'Active keys' } },
      { name: 'accordion', type: 'boolean', default: 'false', desc: { zh: '手风琴模式', en: 'Accordion' } },
      { name: 'onChange', type: '(keys: string[]) => void', desc: { zh: '变化回调', en: 'Change handler' } },
      { name: 'bordered', type: 'boolean', default: 'true', desc: { zh: '外边框', en: 'Bordered' } },
    ],
  },
  {
    id: 'tabs',
    group: 'data',
    name: { zh: 'Tabs 标签页', en: 'Tabs' },
    desc: {
      zh: 'line / card 两种形态、四向位置、方向键切换与禁用标签。不传 children 时只渲染标签栏，可直接做后台多页签。keepAlive 隐藏的非激活面板同时写 hidden 与内联 display:none，业务侧再给面板加 display:flex 也不会把隐藏面板露出来。',
      en: 'Line or card style, four positions, arrow-key navigation and disabled tabs. Items without children render a tab list only, ready for admin tab bars. With keepAlive the inactive panels carry both hidden and an inline display:none, so a consumer display:flex cannot reveal them.',
    },
    demo: () => <TabsDemo />,
    code: `import { Tabs } from 'ew-solid-ui'

<Tabs
  items={[
    { key: 'overview', label: 'Overview', children: <Text>Overview content</Text> },
    { key: 'api', label: 'API', children: <Text>API content</Text> },
  ]}
/>

<Tabs type="card" items={items} />`,
    demos: [
      {
        title: { zh: '垂直标签页', en: 'Vertical tabs' },
        desc: {
          zh: 'position="left" 把标签放到左侧，面板内容可以是 Descriptions、List 等任意组件。',
          en: 'position="left" puts tabs on the left; panels can host any component such as Descriptions or List.',
        },
        demo: () => <TabsPositionDemo />,
        code: `import { Descriptions, List, Tabs } from 'ew-solid-ui'

<Tabs
  position="left"
  items={[
    {
      key: 'profile',
      label: 'Basic info',
      children: (
        <Descriptions
          column={2}
          size="sm"
          items={[
            { label: 'Name', value: 'Zhang San' },
            { label: 'City', value: 'Hangzhou' },
          ]}
        />
      ),
    },
    {
      key: 'security',
      label: 'Security settings',
      children: (
        <List
          split={false}
          dataSource={['Two-step verification', 'Login device management']}
          renderItem={item => <List.Item><List.Item.Meta title={item} /></List.Item>}
        />
      ),
    },
    { key: 'stopped', label: 'Deactivated', disabled: true },
  ]}
/>`,
      },
      {
        title: { zh: '受控切换', en: 'Controlled tabs' },
        desc: {
          zh: 'activeKey + onChange 让外部按钮也能切换面板，便于做引导或快捷键。',
          en: 'activeKey + onChange let external buttons switch panels for onboarding or shortcuts.',
        },
        demo: () => <TabsControlledDemo />,
        code: `import { Button, Tabs, Text } from 'ew-solid-ui'

const [active, setActive] = createSignal('week')

<Tabs
  activeKey={active()}
  onChange={setActive}
  items={[
    { key: 'day', label: 'Today', children: <Text>Today data panel</Text> },
    { key: 'week', label: 'This week', children: <Text>This week data panel</Text> },
    { key: 'month', label: 'This month', children: <Text>This month data panel</Text> },
  ]}
/>

<Button size="sm" onClick={() => setActive('day')}>Go to today</Button>`,
      },
      {
        title: { zh: '链接标签', en: 'Link tabs' },
        since: '0.0.13',
        desc: {
          zh: 'item 传 href / target / rel 时标签渲染为原生 <a>，保留新标签打开、右键复制链接与 SEO；仍会切换面板并触发 onChange。',
          en: 'With href / target / rel on an item the tab renders as a native <a>, keeping new-tab opening, copy-link and SEO while still switching panels and firing onChange.',
        },
        demo: () => <TabsLinksDemo />,
        code: `import { Tabs } from 'ew-solid-ui'

<Tabs
  items={[
    { key: 'overview', label: 'Overview', href: '/articles', children: <Overview /> },
    { key: 'api', label: 'API', href: '/articles/api', children: <Api /> },
  ]}
/>`,
      },
      {
        title: { zh: '保留面板状态', en: 'Keep panel state' },
        since: '0.0.13',
        desc: {
          zh: 'keepAlive 让非激活面板保持挂载，只用 hidden + 内联 display:none 隐藏；滚动位置、表单输入与内部组件状态在切换后不丢失，代价是首次渲染会挂载全部面板。',
          en: 'keepAlive keeps inactive panels mounted and hides them with hidden plus an inline display:none, so scroll position, form input and inner component state survive switches, at the cost of mounting every panel up front.',
        },
        demo: () => <TabsKeepAliveDemo />,
        code: `import { InputField, Tabs } from 'ew-solid-ui'

<Tabs
  keepAlive
  items={[
    {
      key: 'form',
      label: 'Form',
      children: <InputField label="Draft title" value={draft()} onInput={setDraft} />,
    },
    { key: 'preview', label: 'Preview', children: <Text>Preview panel</Text> },
  ]}
/>`,
      },
    {
        title: { zh: '图标标签', en: 'Tabs with icons' },
        since: '0.0.13',
        desc: {
          zh: 'TabItem.icon 与 Menu 的 icon 一致，直接传 <Icon /> 节点，图标排在文案之前；间距复用内容层的 gap，不需要自己写样式。',
          en: 'TabItem.icon matches Menu icon and takes an <Icon /> node placed before the label; spacing comes from the content gap, so no extra styling is needed.',
        },
        demo: () => <TabsIconDemo />,
        code: `import { Icon, Tabs } from 'ew-solid-ui'

<Tabs
  items={[
    { key: 'overview', label: 'Overview', icon: <Icon name="home" size="sm" />, children: <Overview /> },
    { key: 'members', label: 'Members', icon: <Icon name="users" size="sm" />, children: <Members /> },
  ]}
/>`,
      },
    ],
    props: [
      { name: 'items', type: 'TabItem[]', desc: { zh: '标签与面板；不传 children 时只渲染标签栏', en: 'Tabs and panels; items without children render a tab list only' } },
      { name: 'TabItem.href / target / rel', type: 'string', desc: { zh: '提供后标签渲染为原生链接', en: 'When set the tab renders as a native link' } },
      { name: 'TabItem.icon', type: 'JSX.Element', desc: { zh: '标签前置图标，与 Menu 的 icon 一致（0.0.13 新增）', en: 'Icon before the label, consistent with Menu icon (added in 0.0.13)' } },
      { name: 'activeKey / defaultActiveKey', type: 'string', desc: { zh: '受控 / 默认选中', en: 'Controlled / default key' } },
      { name: 'position', type: "'top' | 'bottom' | 'left' | 'right'", default: "'top'", desc: { zh: '位置', en: 'Position' } },
      { name: 'type', type: "'line' | 'card'", default: "'line'", desc: { zh: '形态', en: 'Style' } },
      { name: 'closable / onClose', type: 'boolean / (key) => void', default: 'false', desc: { zh: '全部标签可关闭与关闭回调', en: 'Make every tab closable and handle close' } },
      { name: 'keepAlive', type: 'boolean', default: 'false', desc: { zh: '保留非激活面板的挂载状态（滚动位置、表单输入）', en: 'Keep inactive panels mounted to preserve scroll and form state' } },
      { name: 'onChange', type: '(key: string) => void', desc: { zh: '切换回调', en: 'Change handler' } },
    ],
  },
  {
    id: 'menu',
    group: 'data',
    name: { zh: 'Menu 菜单', en: 'Menu' },
    desc: {
      zh: 'vertical / inline / horizontal，vertical 与 inline 支持子菜单展开。',
      en: 'vertical / inline / horizontal; vertical and inline support submenus.',
    },
    demo: () => <MenuDemo />,
    code: `import { Menu } from 'ew-solid-ui'

<Menu
  selectedKey={selected()}
  onSelect={setSelected}
  items={[
    { key: 'home', label: 'Home' },
    { key: 'content', label: 'Content management', children: [
      { key: 'posts', label: 'Articles' },
      { key: 'pages', label: 'Pages' },
    ] },
  ]}
/>`,
    demos: [
      {
        title: { zh: '水平菜单', en: 'Horizontal menu' },
        desc: {
          zh: 'mode="horizontal" 只渲染顶层菜单，适合顶部导航；禁用项不可点击。',
          en: 'mode="horizontal" renders top-level items only, ideal for top navigation; disabled items are skipped.',
        },
        demo: () => <MenuHorizontalDemo />,
        code: `import { Icon, Menu, Text } from 'ew-solid-ui'

const [selected, setSelected] = createSignal('home')

<Menu
  mode="horizontal"
  selectedKey={selected()}
  onSelect={setSelected}
  items={[
    { key: 'home', label: 'Home', icon: <Icon name="spark" size="sm" /> },
    { key: 'works', label: 'Works' },
    { key: 'analytics', label: 'Analytics' },
    { key: 'archive', label: 'Archive', disabled: true },
  ]}
/>

<Text type="secondary">Selected: {selected()}</Text>`,
      },
      {
        title: { zh: '内联子菜单', en: 'Inline submenus' },
        desc: {
          zh: 'mode="inline" 与 vertical 支持多级子菜单，父级点击展开或收起。',
          en: 'mode="inline" and vertical support multi-level submenus toggled by clicking the parent.',
        },
        demo: () => <MenuInlineDemo />,
        code: `import { Menu } from 'ew-solid-ui'

<Menu
  mode="inline"
  defaultSelectedKey="draft"
  items={[
    {
      key: 'content',
      label: 'Content',
      children: [
        { key: 'draft', label: 'Drafts' },
        { key: 'published', label: 'Published' },
        { key: 'recycle', label: 'Recycle bin', children: [{ key: 'auto', label: 'Auto cleanup' }] },
      ],
    },
    { key: 'settings', label: 'Settings' },
  ]}
/>`,
      },
      {
        title: { zh: '路由链接与命令项混排', en: 'Router links mixed with commands' },
        since: '0.0.13',
        desc: {
          zh: 'item 传 href 时渲染原生 <a>（配合 @solidjs/router 的 A 语义可自行替换渲染），外链可带 target / rel；没有 href 的项仍是按钮，用于「退出登录」这类命令。ariaLabel 可覆盖默认的 menu。',
          en: 'With href an item renders as a native <a> (pair it with @solidjs/router A semantics), external links can carry target / rel, and items without href stay buttons for commands such as sign-out. ariaLabel overrides the default menu label.',
        },
        demo: () => <MenuLinksDemo />,
        code: `import { useLocation } from '@solidjs/router'
import { Menu } from 'ew-solid-ui'

const location = useLocation()
// 路径先映射成菜单 key：/admin → home，/admin/users → users，避免受控值盖掉点击
const selectedKey = () => (location.pathname === '/admin' ? 'home' : location.pathname.split('/').pop())

<Menu
  ariaLabel="Admin navigation"
  selectedKey={selectedKey()}
  items={[
    { key: 'home', label: 'Home', href: '/admin' },
    { key: 'users', label: 'Users', href: '/admin/users' },
    { key: 'docs', label: 'Docs', href: 'https://example.com', target: '_blank', rel: 'noreferrer' },
    { key: 'logout', label: 'Sign out' },
  ]}
/>`,
      },
      {
        title: { zh: '按路径自动选中 + 站内跳转拦截', en: 'Path-driven selection with in-app navigation' },
        since: '0.0.13',
        desc: {
          zh: '传 currentPath 后按 href 最长前缀自动选中并写 aria-current，不必再自己算 selectedKey；传 onNavigate 后左键点击带 href 的项会先阻止浏览器跳转再回调，交给自己的路由，修饰键与中键仍然放行。Tabs 的 href 标签与 Breadcrumb 同样支持 onNavigate。',
          en: 'With currentPath the item whose href matches the longest prefix is selected and gets aria-current, so selectedKey no longer needs to be computed by hand; with onNavigate a plain left click on an href item prevents the browser navigation and calls back into your router, while modifier keys and middle clicks are let through. Tabs href tabs and Breadcrumb support onNavigate as well.',
        },
        demo: () => <MenuPathDemo />,
        code: `import { useLocation, useNavigate } from '@solidjs/router'
import { Menu } from 'ew-solid-ui'

const location = useLocation()
const navigate = useNavigate()

<Menu
  currentPath={location.pathname}
  onNavigate={item => item.href && navigate(item.href)}
  items={[
    { key: 'docs', label: 'Docs', href: '/docs' },
    { key: 'api', label: 'API', href: '/docs/api' },
  ]}
/>`,
      },
    ],
    props: [
      { name: 'items', type: 'MenuItem[]', desc: { zh: '菜单项，children 为子菜单', en: 'Menu items with children' } },
      { name: 'selectedKey / defaultSelectedKey', type: 'string', desc: { zh: '受控 / 默认选中：selectedKey 优先级最高，defaultSelectedKey 只初始化内部状态，存在 currentPath 匹配时会被路径匹配覆盖', en: 'Controlled / default selection: selectedKey wins, defaultSelectedKey only seeds internal state and is overridden by a currentPath match' } },
      { name: 'currentPath / matchPath', type: 'string / (item, path) => boolean', desc: { zh: '按路径自动选中，最长 href 前缀优先', en: 'Select by path, longest href prefix wins' } },
      { name: 'onNavigate', type: '(item, event) => void', desc: { zh: '拦截带 href 项的站内跳转', en: 'Intercepts in-app navigation of href items' } },
      { name: 'mode', type: "'vertical' | 'horizontal' | 'inline'", default: "'vertical'", desc: { zh: '形态', en: 'Mode' } },
      { name: 'MenuItem.href / target / rel', type: 'string', desc: { zh: '提供后菜单项渲染为原生链接', en: 'When set the item renders as a native link' } },
      { name: 'ariaLabel', type: 'string', default: "'menu'", desc: { zh: '导航区的可访问名称', en: 'Accessible name of the nav landmark' } },
      { name: 'ariaCurrent', type: "'page' | 'step' | 'location' | 'date' | 'time' | 'true' | false", default: "'page'", desc: { zh: '选中项写入的 aria-current，传 false 关闭', en: 'aria-current written to the selected item; pass false to disable' } },
      { name: 'onSelect', type: '(key: string) => void', desc: { zh: '选中回调', en: 'Select handler' } },
    ],
  },
  {
    id: 'dropdown',
    group: 'data',
    name: { zh: 'Dropdown 下拉菜单', en: 'Dropdown' },
    desc: {
      zh: '基于 Tooltip 定位层的菜单浮层，支持点击/悬停触发、分割线与危险项。',
      en: 'Menu overlay built on the Tooltip positioning layer with click / hover trigger, dividers and danger items.',
    },
    demo: () => <DropdownDemo />,
    code: `import { Button, Dropdown } from 'ew-solid-ui'

<Dropdown
  items={[
    { key: 'edit', label: 'Edit' },
    { key: 'd1', label: '', divider: true },
    { key: 'delete', label: 'Delete', danger: true },
  ]}
  onSelect={key => console.log(key)}
>
  <Button size="sm">More actions</Button>
</Dropdown>`,
    demos: [
      {
        title: { zh: '弹出方位', en: 'Placements' },
        desc: {
          zh: 'placement 复用 TooltipPlacement，可向上、左、右弹出并自动避让视口边缘。',
          en: 'placement reuses TooltipPlacement so menus can open upward, left or right and flip near viewport edges.',
        },
        demo: () => <DropdownPlacementDemo />,
        code: `import { Button, Dropdown } from 'ew-solid-ui'

const items = [
  { key: 'view', label: 'View details' },
  { key: 'copy', label: 'Copy link' },
]

<Dropdown trigger="hover" placement="top" items={items}>
  <Button size="sm" variant="ghost">Top</Button>
</Dropdown>
<Dropdown trigger="hover" placement="right" items={items}>
  <Button size="sm" variant="ghost">Right</Button>
</Dropdown>`,
      },
      {
        title: { zh: '禁用状态', en: 'Disabled states' },
        desc: {
          zh: '菜单项级 disabled 只拦截单项，触发器级 disabled 直接关闭整个浮层。',
          en: 'Item-level disabled skips one entry; trigger-level disabled turns the whole menu off.',
        },
        demo: () => <DropdownDisabledDemo />,
        code: `import { Button, Dropdown } from 'ew-solid-ui'

<Dropdown
  items={[
    { key: 'edit', label: 'Edit' },
    { key: 'publish', label: 'Publish', disabled: true },
    { key: 'd1', label: '', divider: true },
    { key: 'delete', label: 'Delete', danger: true },
  ]}
  onSelect={key => toast.info(key)}
>
  <Button size="sm">Disabled item</Button>
</Dropdown>

<Dropdown disabled items={[{ key: 'a', label: 'Not clickable' }]}>
  <Button size="sm" variant="ghost">Disabled trigger</Button>
</Dropdown>`,
      },
      {
        title: { zh: '虚拟触发', en: 'Virtual trigger' },
        since: '0.0.12',
        desc: {
          zh: 'virtualRef 传入任意 getBoundingClientRect 锚点，配合受控 open / onOpenChange，触发器可以放在组件外，例如在右键位置弹出菜单。',
          en: 'Pass any getBoundingClientRect anchor through virtualRef with controlled open / onOpenChange, so the trigger can live outside the component — for example opening the menu at the pointer on right click.',
        },
        demo: () => <DropdownVirtualDemo />,
        code: `import { createSignal } from 'solid-js'
import { Dropdown, toast } from 'ew-solid-ui'

const [open, setOpen] = createSignal(false)
const emptyRect = { x: 0, y: 0, width: 0, height: 0, top: 0, right: 0, bottom: 0, left: 0 } as DOMRect
const [origin, setOrigin] = createSignal<DOMRect>(emptyRect)
const anchor = { getBoundingClientRect: () => origin() }

const showAt = (event: MouseEvent) => {
  event.preventDefault()
  setOrigin(DOMRect.fromRect({ x: event.clientX, y: event.clientY }))
  setOpen(true)
}

<div class="doc-dropdown-virtual" onContextMenu={showAt} onClick={() => setOpen(false)}>
  Right click anywhere in this area
</div>

<Dropdown
  virtualRef={anchor}
  open={open()}
  onOpenChange={setOpen}
  placement="bottom-start"
  items={[
    { key: 'edit', label: 'Edit' },
    { key: 'duplicate', label: 'Duplicate' },
    { key: 'd1', label: '', divider: true },
    { key: 'delete', label: 'Delete', danger: true },
  ]}
  onSelect={key => toast.info(key)}
/>`,
      },
    ],
    props: [
      { name: 'items', type: 'DropdownItem[]', desc: { zh: '菜单项（divider 为分割线）', en: 'Items; divider flag' } },
      { name: 'trigger', type: "'click' | 'hover'", default: "'click'", desc: { zh: '触发方式', en: 'Trigger' } },
      { name: 'placement', type: 'TooltipPlacement', default: "'bottom'", desc: { zh: '方位', en: 'Placement' } },
      { name: 'open / onOpenChange', type: 'boolean / (open: boolean) => void', desc: { zh: '受控展开状态', en: 'Controlled open state' } },
      { name: 'virtualRef', type: 'TooltipVirtualElement | HTMLElement', desc: { zh: '虚拟锚点，传入后不再绑定触发器', en: 'Virtual anchor; trigger events are skipped' } },
      { name: 'onSelect', type: '(key: string) => void', desc: { zh: '选中回调', en: 'Select handler' } },
      { name: 'disabled', type: 'boolean', desc: { zh: '禁用', en: 'Disabled' } },
    ],
  },
  {
    id: 'tag',
    group: 'data',
    name: { zh: 'Tag 标签', en: 'Tag' },
    desc: {
      zh: '对齐 antd v6：预设色 / 状态色、filled / solid / outlined 变体、图标、链接、禁用与可关闭，附带 CheckableTag 与 CheckableTagGroup。',
      en: 'Aligned with antd v6: preset/status colors, filled/solid/outlined variants, icon, link, disabled and closable, plus CheckableTag and CheckableTagGroup.',
    },
    demo: () => <TagDemo />,
    code: `import { Tag } from 'ew-solid-ui'

<Tag>Default</Tag>
<Tag color="blue">blue</Tag>
<Tag color="#f50" variant="solid">#f50</Tag>
<Tag closable onClose={(e) => {}}>Closable</Tag>
<Tag closable onClose={(e) => e.preventDefault()}>Unremovable</Tag>
<Tag.CheckableTag checked={checked()} onChange={setChecked}>Checkable</Tag>`,
    demos: [
      {
        title: { zh: '动态添加和删除', en: 'Add and remove dynamically' },
        desc: {
          zh: '用数组生成一组标签：点 × 从数组移除，输入框回车追加，和 antd 的同名示例一致。',
          en: 'Generate tags from an array: the close icon removes an item, pressing Enter in the input appends one — same behavior as the antd demo.',
        },
        demo: () => <TagClosableDemo />,
        code: `import { For, createSignal } from 'solid-js'
import { InputField, Tag } from 'ew-solid-ui'

const [tags, setTags] = createSignal(['Tag 1', 'Tag 2'])
const [draft, setDraft] = createSignal('')

const add = () => {
  const value = draft().trim()
  if (!value) return
  setTags(list => [...list, value])
  setDraft('')
}

<div class="doc-row">
  <For each={tags()}>
    {tag => (
      <Tag closable onClose={() => setTags(list => list.filter(item => item !== tag))}>
        {tag}
      </Tag>
    )}
  </For>
</div>

<InputField
  value={draft()}
  onInput={setDraft}
  onKeyDown={event => event.key === 'Enter' && (event.preventDefault(), add())}
/>`,
      },
      {
        title: { zh: '添加与删除动画', en: 'Add and remove animation' },
        desc: {
          zh: '用 Web Animations API 给标签加入场动画，关闭时先播退场再改数据，因此不需要引入任何动画依赖；系统开启「减少动效」时自动跳过。',
          en: 'Animate tags with the Web Animations API: play the enter animation on mount and the exit animation before removing the item, so no animation library is needed. Skipped when prefers-reduced-motion is on.',
        },
        demo: () => <TagMotionDemo />,
        code: `import { For, createSignal, onMount } from 'solid-js'
import { Tag } from 'ew-solid-ui'

function AnimatedTag(props: { name: string; onRemove: () => void }) {
  let el!: HTMLSpanElement

  onMount(() => {
    el.animate(
      [{ opacity: 0, transform: 'scale(0.85)' }, { opacity: 1, transform: 'scale(1)' }],
      { duration: 180, easing: 'ease-out' },
    )
  })

  const remove = () => {
    const animation = el.animate(
      [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.85)' }],
      { duration: 160, easing: 'ease-in' },
    )
    animation.onfinish = () => props.onRemove()
  }

  return (
    <span ref={el} style={{ display: 'inline-flex' }}>
      <Tag closable onClose={remove}>{props.name}</Tag>
    </span>
  )
}

<For each={tags()}>
  {tag => <AnimatedTag name={tag} onRemove={() => setTags(list => list.filter(item => item !== tag))} />}
</For>

// Prefer a declarative API? solid-transition-group's <TransitionGroup> works too,
// but it is an extra dependency; the snippet above needs none.`,
      },
      {
        title: { zh: '多选标签', en: 'Checkable tags' },
        since: '0.0.7',
        desc: {
          zh: 'checkable 标签是 checkbox 语义，checked 受控传入，onChange 回传最新状态。',
          en: 'Checkable tags expose checkbox semantics; pass checked and react to onChange.',
        },
        demo: () => <TagCheckableDemo />,
        code: `import { For, createSignal } from 'solid-js'
import { Tag, Text } from 'ew-solid-ui'

const [checked, setChecked] = createSignal<string[]>(['Poetry'])
const toggle = (value: string, next: boolean) =>
  setChecked(list => (next ? [...list, value] : list.filter(item => item !== value)))

<div class="doc-row">
  <For each={['Poetry', 'Prose', 'Fiction', 'Reviews']}>
    {item => (
      <Tag checkable checked={checked().includes(item)} onChange={next => toggle(item, next)}>
        {item}
      </Tag>
    )}
  </For>
</div>

<Text type="secondary">Selected: {checked().join(', ') || 'None'}</Text>`,
      },
      {
        title: { zh: '多彩与变体', en: 'Colorful and variants' },
        since: '0.0.7',
        desc: {
          zh: 'color 支持 11 个预设色、5 个状态色与任意 CSS 颜色；variant 切换 filled / solid / outlined。',
          en: 'color accepts the 11 presets, 5 status colors or any CSS color; variant switches filled / solid / outlined.',
        },
        demo: () => <TagColorfulDemo />,
        code: `import { For } from 'solid-js'
import { Tag } from 'ew-solid-ui'

const presets = ['magenta', 'red', 'volcano', 'orange', 'gold', 'lime', 'green', 'cyan', 'blue', 'geekblue', 'purple']

<For each={presets}>{color => <Tag color={color}>{color}</Tag>}</For>
<Tag color="success">success</Tag>
<Tag color="#f50">#f50</Tag>
<Tag color="#2db7f5" variant="outlined">#2db7f5</Tag>
<Tag color="#87d068" variant="solid">#87d068</Tag>`,
      },
      {
        title: { zh: '图标、链接、禁用与关闭', en: 'Icon, link, disabled and close' },
        since: '0.0.7',
        desc: {
          zh: 'icon 增加前置图标，href 渲染成链接，disabled 只读；closable 支持对象配置与 preventDefault 阻止关闭。',
          en: 'icon prepends an icon, href renders a link, disabled makes it read-only; closable accepts options and onClose can preventDefault.',
        },
        demo: () => <TagAffordanceDemo />,
        code: `import { Icon, Tag } from 'ew-solid-ui'

<Tag icon={<Icon name="star" size="xs" />} color="gold">Featured</Tag>
<Tag href="https://ant.design" target="_blank" color="blue">ant.design</Tag>
<Tag disabled color="green">Disabled</Tag>
<Tag closable={{ closeIcon: <Icon name="close" size="xs" />, 'aria-label': 'Close tag' }}>Tag</Tag>
<Tag closable onClose={event => event.preventDefault()}>Prevent close</Tag>`,
      },
      {
        title: { zh: '可选中标签组', en: 'Checkable tag group' },
        since: '0.0.7',
        desc: {
          zh: 'Tag.CheckableTagGroup 支持单选 / 多选与 options，value 受控、defaultValue 非受控。',
          en: 'Tag.CheckableTagGroup supports single or multiple selection with options, controlled value and uncontrolled defaultValue.',
        },
        demo: () => <TagCheckableGroupDemo />,
        code: `import { createSignal } from 'solid-js'
import { Tag } from 'ew-solid-ui'

const [single, setSingle] = createSignal<string | number | null>('Books')
const [multiple, setMultiple] = createSignal<Array<string | number>>(['Movies', 'Music'])
const options = ['Movies', 'Books', 'Music', 'Sports']

<Tag.CheckableTagGroup options={options} value={single()} onChange={setSingle} />
<Tag.CheckableTagGroup multiple options={options} value={multiple()} onChange={setMultiple} />`,
      },
    ],
    props: [
      { name: 'color', type: "'magenta' | ... | 'success' | 'processing' | 'error' | 'default' | 'warning' | string", desc: { zh: '预设色 / 状态色 / 自定义 CSS 颜色', en: 'Preset / status / custom CSS color' } },
      { name: 'variant', type: "'filled' | 'solid' | 'outlined'", default: "'filled'", desc: { zh: '标签变体', en: 'Tag variant' } },
      { name: 'icon', type: 'JSX.Element', desc: { zh: '前置图标', en: 'Leading icon' } },
      { name: 'href / target', type: 'string / string', desc: { zh: '渲染为链接，disabled 时移除 href', en: 'Renders an anchor; href is removed when disabled' } },
      { name: 'disabled', type: 'boolean', default: 'false', desc: { zh: '禁用标签', en: 'Disabled tag' } },
      { name: 'closable', type: 'boolean | { closeIcon?, aria-label? }', default: 'false', desc: { zh: '可关闭，对象形式可配置图标与 aria 文案', en: 'Closable; object form configures icon and aria label' } },
      { name: 'closeIcon', type: 'JSX.Element | boolean | null', desc: { zh: '自定义关闭图标；true 用默认图标，false / null 隐藏', en: 'Custom close icon; true shows the default icon, false / null hides it' } },
      { name: 'onClose', type: '(event: MouseEvent) => void', desc: { zh: '关闭回调；调用 event.preventDefault() 可阻止关闭，用于「不可移除」标签', en: 'Close callback; call event.preventDefault() to keep the tag open (unremovable tag)' } },
      { name: 'closeIcon / onClose', type: 'JSX.Element | boolean | null / (event: MouseEvent) => void', desc: { zh: '关闭图标；onClose 可 preventDefault 阻止关闭', en: 'Close icon; onClose can preventDefault to keep the tag' } },
      { name: 'tone', type: "'default' | 'primary' | 'success' | 'warning' | 'danger'", default: "'default'", desc: { zh: '语义色（本库扩展，设置 color 时不生效）', en: 'Semantic tone (local extension, ignored when color is set)' } },
      { name: 'size', type: "'sm' | 'md'", default: "'md'", desc: { zh: '尺寸', en: 'Size' } },
      { name: 'checkable / checked / onChange', type: 'boolean / boolean / (v: boolean) => void', desc: { zh: '内置可选中标签，等价于 CheckableTag', en: 'Built-in checkable tag, same as CheckableTag' } },
      { name: 'classNames / styles', type: 'Record<root | icon | content | close, ...>', desc: { zh: '语义化插槽样式', en: 'Semantic slot classes and styles' } },
      { name: 'Tag.CheckableTagGroup', type: '{ options, value, defaultValue, multiple, disabled, onChange }', desc: { zh: '可选中标签组，支持单选 / 多选', en: 'Checkable tag group with single or multiple selection' } },
    ],
  },
  {
    id: 'avatar',
    group: 'data',
    name: { zh: 'Avatar 头像', en: 'Avatar' },
    desc: {
      zh: '图片头像，加载失败时回退到文字或图标；支持圆形/方形与自定义尺寸。',
      en: 'Image avatar with text/icon fallback; circle or square, custom size.',
    },
    demo: () => <AvatarDemo />,
    code: `import { Avatar } from 'ew-solid-ui'

<Avatar text="EW" />
<Avatar size="lg" shape="square" text="Sq" />
<Avatar src={url} text="Fallback" />`,
    demos: [
      {
        title: { zh: '尺寸与形状', en: 'Sizes and shapes' },
        desc: {
          zh: 'size 取 sm / md / lg 或像素数值，shape 切换圆形与方形。',
          en: 'size accepts sm / md / lg or a pixel number; shape switches between circle and square.',
        },
        demo: () => <AvatarSizeDemo />,
        code: `import { Avatar, Icon } from 'ew-solid-ui'

<Avatar size="sm" text="S" />
<Avatar size="md" text="M" />
<Avatar size="lg" text="L" />
<Avatar size={56} text="56" />
<Avatar size={56} shape="square" text="Sq" />
<Avatar size={56} shape="square" icon={<Icon name="user" size="lg" />} />`,
      },
      {
        title: { zh: '兜底顺序', en: 'Fallback order' },
        desc: {
          zh: 'src 为空或加载失败时，依次回退到 children、text、icon，不会出现破图。',
          en: 'When src is empty or fails, it falls back to children, then text, then icon — never a broken image.',
        },
        demo: () => <AvatarFallbackDemo />,
        code: `import { Avatar, Icon } from 'ew-solid-ui'

<Avatar text="Zhang San" />
<Avatar text="EW" shape="square" />
<Avatar icon={<Icon name="user" size="md" />} />
<Avatar src="" text="Empty URL" />
<Avatar>Me</Avatar>`,
      },
    ],
    props: [
      { name: 'src', type: 'string', desc: { zh: '图片地址', en: 'Image URL' } },
      { name: 'text', type: 'string', desc: { zh: '文字兜底', en: 'Text fallback' } },
      { name: 'icon', type: 'JSX.Element', desc: { zh: '图标兜底', en: 'Icon fallback' } },
      { name: 'size', type: "'sm' | 'md' | 'lg' | number", default: "'md'", desc: { zh: '尺寸', en: 'Size' } },
      { name: 'shape', type: "'circle' | 'square'", default: "'circle'", desc: { zh: '形状', en: 'Shape' } },
    ],
  },
  {
    id: 'empty',
    group: 'data',
    name: { zh: 'Empty 空状态', en: 'Empty' },
    desc: {
      zh: '内置线性插图，支持自定义插图、描述、底部操作区与 align 对齐；适合页面级空状态与卡片占位。',
      en: 'Built-in line illustration with custom image, description, actions and align; suits page-level empty states and card placeholders.',
    },
    demo: () => <EmptyDemo />,
    code: `import { Empty } from 'ew-solid-ui'

<Empty>
  <Button size="sm" variant="primary">New work</Button>
</Empty>`,
    demos: [
      {
        title: { zh: '自定义插图', en: 'Custom illustration' },
        desc: {
          zh: 'image 可以换成任意 JSX 插图，size="sm" 用于弹窗、下拉等紧凑区域。',
          en: 'image accepts any JSX illustration; size="sm" fits compact areas such as popovers and dropdowns.',
        },
        demo: () => <EmptyImageDemo />,
        code: `import { Button, Empty } from 'ew-solid-ui'

<Empty
  size="sm"
  description="No related works found"
  image={<svg viewBox="0 0 64 48" width="96" height="72" fill="none">...</svg>}
/>

<Empty description="The filters are too narrow — try widening them.">
  <Button size="sm" variant="ghost">Clear filters</Button>
</Empty>`,
      },
      {
        title: { zh: '多个操作', en: 'Multiple actions' },
        desc: {
          zh: 'children 是底部操作区，可以放一组按钮，主次操作用 variant 区分。',
          en: 'children is the action area — put a button group there and separate primary from secondary with variant.',
        },
        demo: () => <EmptyActionDemo />,
        code: `import { Button, Empty, Icon } from 'ew-solid-ui'

<Empty description="No works yet — create your first one.">
  <div class="doc-row">
    <Button size="sm" variant="primary">
      <Icon name="plus" size="sm" />
      New work
    </Button>
    <Button size="sm" variant="ghost">
      <Icon name="upload" size="sm" />
      Bulk import
    </Button>
  </div>
</Empty>`,
      },
      {
        title: { zh: '左对齐占位卡', en: 'Start-aligned placeholder card' },
        since: '0.0.12',
        desc: {
          zh: 'align="start" 把插图、文案与操作区左对齐，配合 size="sm" 适合卡片内的占位；间距可用 --ew-empty-gap 覆盖。',
          en: 'align="start" left-aligns the illustration, text and actions; with size="sm" it fits placeholder cards, and --ew-empty-gap overrides the spacing.',
        },
        demo: () => <EmptyInlineDemo />,
        code: `import { Button, Empty } from 'ew-solid-ui'

<div class="card">
  <Empty size="sm" align="start" description="No covers yet — upload one to get started." />
</div>

<Empty size="sm" align="start" description="Nothing here yet.">
  <Button size="sm" variant="ghost">Add item</Button>
</Empty>`,
      },
    ],
    props: [
      { name: 'description', type: 'JSX.Element | string', default: "'暂无数据'", desc: { zh: '描述文案', en: 'Description' } },
      { name: 'image', type: 'JSX.Element', desc: { zh: '自定义插图', en: 'Custom image' } },
      { name: 'size', type: "'sm' | 'md'", default: "'md'", desc: { zh: '尺寸', en: 'Size' } },
      { name: 'align', type: "'start' | 'center'", default: "'center'", desc: { zh: '对齐方式，start 适合卡片占位', en: 'Alignment; start suits placeholder cards' } },
    ],
  },
  {
    id: 'card',
    group: 'data',
    name: { zh: 'Card 卡片', en: 'Card' },
    desc: {
      zh: '通用容器：标题区 / 封面 / 内容 / 操作区，支持 hoverable、bordered、size；PcMobData 的移动端卡片即基于它。',
      en: 'Container with header, cover, body and actions. hoverable / bordered / size supported; PcMobData mobile rows use it.',
    },
    demo: () => <CardDemo />,
    code: `import { Button, Card } from 'ew-solid-ui'

<Card
  title="Work cover"
  extra={<Button size="sm" variant="link">View</Button>}
  actions={
    <>
      <Button size="sm">Edit</Button>
      <Button size="sm" variant="ghost">Delete</Button>
    </>
  }
  hoverable
>
  Card body area supporting a title, cover and actions.
</Card>`,
    demos: [
      {
        title: { zh: '封面与加载', en: 'Cover and loading' },
        desc: {
          zh: 'cover 放在头部之上，loading 把内容区替换成骨架屏，bordered={false} 去掉外框。',
          en: 'cover sits above the header, loading swaps the body for a skeleton, bordered={false} removes the frame.',
        },
        demo: () => <CardCoverDemo />,
        code: `import { Card } from 'ew-solid-ui'

<Card
  cover={<div style={{ height: '96px', background: 'linear-gradient(135deg, #6b4f3a, #b08968)' }} />}
  title="With cover"
  hoverable
>
  The cover area accepts an image or any JSX.
</Card>

<Card title="Loading" loading>Body skeleton</Card>
<Card size="sm" bordered={false}>A small borderless card</Card>`,
      },
      {
        title: { zh: '卡片网格', en: 'Card grid' },
        desc: {
          zh: 'doc-grid 配合 For 就能铺出响应式卡片墙，extra 放标签或操作按钮。',
          en: 'doc-grid plus For builds a responsive card wall; extra hosts tags or actions.',
        },
        demo: () => <CardGridDemo />,
        code: `import { For } from 'solid-js'
import { Card, Tag } from 'ew-solid-ui'

<div class="doc-grid">
  <For each={team}>
    {item => (
      <Card size="sm" hoverable title={item.name} extra={<Tag size="sm">{item.city}</Tag>}>
        {item.role}
      </Card>
    )}
  </For>
</div>`,
      },
    ],
    props: [
      { name: 'title', type: 'JSX.Element | string', desc: { zh: '头部标题', en: 'Header title' } },
      { name: 'extra', type: 'JSX.Element', desc: { zh: '头部右侧操作区', en: 'Header extra area' } },
      { name: 'cover', type: 'JSX.Element', desc: { zh: '顶部封面', en: 'Cover content' } },
      { name: 'actions', type: 'JSX.Element', desc: { zh: '底部操作区', en: 'Footer actions' } },
      { name: 'hoverable', type: 'boolean', default: 'false', desc: { zh: '悬停提升阴影', en: 'Raise shadow on hover' } },
      { name: 'bordered', type: 'boolean', default: 'true', desc: { zh: '是否显示边框', en: 'Show border' } },
      { name: 'loading', type: 'boolean', default: 'false', desc: { zh: '内容区骨架屏', en: 'Skeleton in body' } },
      { name: 'size', type: "'sm' | 'md'", default: "'md'", desc: { zh: '尺寸', en: 'Size' } },
      { name: 'bodyClass', type: 'string', desc: { zh: '内容区类名', en: 'Body class' } },
      {
        name: 'style / bodyStyle',
        type: 'JSX.CSSProperties',
        desc: { zh: '根节点与内容区的内联样式', en: 'Inline styles for the root and the body' },
      },
      {
        name: 'bare',
        type: 'boolean',
        default: 'false',
        desc: {
          zh: '裸容器：去掉边框、背景、圆角、overflow 与内容区内边距，接入已有设计稿时不用再内联覆盖',
          en: 'Bare container: drops the border, background, radius, overflow and body padding, so existing designs need no inline overrides',
        },
      },
    ],
  },
  {
    id: 'table',
    group: 'data',
    name: { zh: 'DataTable 表格', en: 'DataTable' },
    desc: {
      zh: '纯 PC 标准 table：列定义、行选择、排序、树形展开、行编辑、加载与空态。响应式 PC + 移动端组合请用 PcMobData。',
      en: 'Pure desktop table: columns, row selection, sorting, tree expansion, row editing, loading and empty state. Use PcMobData for responsive desktop + mobile.',
    },
    demo: () => <TableDemo />,
    code: `import { DataTable, StatusBadge, type TableColumn } from 'ew-solid-ui'

const columns: TableColumn<Row>[] = [
  { key: 'title', title: 'Title', field: 'title' },
  { key: 'status', title: 'Status', render: row => <StatusBadge label={row.status} tone="success" /> },
  { key: 'updated', title: 'Updated at', field: 'updated' },
]

<DataTable columns={columns} data={rows()} rowKey={row => row.id} />`,
    demos: [
      {
        title: { zh: '行选择', en: 'Row selection' },
        desc: {
          zh: 'selectable 打开复选列，selectedKeys / allChecked / someChecked 全部由使用方受控。',
          en: 'selectable enables the checkbox column; selectedKeys, allChecked and someChecked stay controlled.',
        },
        demo: () => <TableSelectDemo />,
        code: `import { DataTable } from 'ew-solid-ui'

const [selected, setSelected] = createSignal<string[]>([])
const rows = ALL_ROWS.slice(0, 4)
const ids = rows.map(row => row.id)

<DataTable
  columns={columns}
  data={rows}
  rowKey={row => row.id}
  selectable
  selectedKeys={selected()}
  allChecked={ids.every(id => selected().includes(id))}
  someChecked={ids.some(id => selected().includes(id))}
  onSelect={(key, checked) =>
    setSelected(list => (checked ? [...list, key] : list.filter(item => item !== key)))
  }
  onSelectAll={checked => setSelected(checked ? [...ids] : [])}
/>`,
      },
      {
        title: { zh: '加载与空态', en: 'Loading and empty' },
        desc: {
          zh: 'loading 占满整行显示加载提示，data 为空时展示 emptyText。',
          en: 'loading spans the row with a loading hint; an empty data array shows emptyText.',
        },
        demo: () => <TableStateDemo />,
        code: `import { DataTable } from 'ew-solid-ui'

<DataTable columns={columns} data={[]} rowKey={row => row.id} emptyText="No matching works" />
<DataTable columns={columns} data={rows} rowKey={row => row.id} loading />`,
      },
      {
        title: { zh: '排序', en: 'Sorting' },
        since: '0.0.6',
        desc: {
          zh: '列上配置 sorter：true 按 field 值比较，或传比较函数。点击表头按升序 → 降序 → 取消循环，onSortChange 回传当前状态。',
          en: 'Set sorter on a column: true compares by field, or pass a comparator. Clicking cycles ascending → descending → none, and onSortChange reports the state.',
        },
        demo: () => <TableSortDemo />,
        code: `import { DataTable, type TableColumn } from 'ew-solid-ui'

const columns: TableColumn<Row>[] = [
  { key: 'title', title: 'Title', field: 'title', sorter: true },
  { key: 'status', title: 'Status', render: row => <StatusBadge label={row.status} />, sorter: (a, b) => a.status.localeCompare(b.status) },
]

<DataTable
  columns={columns}
  data={rows}
  rowKey={row => row.id}
  onSortChange={(key, order) => console.log(key, order)}
/>`,
      },
      {
        title: { zh: '单元格溢出提示', en: 'Overflow tooltip' },
        since: '0.0.13',
        desc: {
          zh: 'showOverflowTooltip 让超出的单元格截断为省略号，悬停时才测量并用 Tooltip 展示完整内容；也可以只给某一列开启，列上的同名选项会覆盖表级设置。',
          en: 'showOverflowTooltip clamps overflowing cells and reveals the full text in a Tooltip on hover, measured on demand. Enable it per column to override the table-level switch.',
        },
        demo: () => <TableOverflowDemo />,
        code: `import { DataTable, StatusBadge, type TableColumn } from 'ew-solid-ui'

const columns: TableColumn<Row>[] = [
  { key: 'title', title: 'Title', field: 'title', width: '260px' },
  { key: 'status', title: 'Status', width: '120px', render: row => <StatusBadge label={row.status} /> },
  { key: 'updated', title: 'Updated at', field: 'updated', width: '160px' },
]

<DataTable columns={columns} data={rows} rowKey={row => row.id} showOverflowTooltip />`,
      },
      {
        title: { zh: '树形表格', en: 'Tree table' },
        since: '0.0.6',
        desc: {
          zh: 'childrenField 指定子节点字段，表格自动渲染缩进与展开按钮；defaultExpandedKeys 控制初始展开行，排序只影响同层节点。',
          en: 'childrenField points at the children array so the table renders indentation and expanders; defaultExpandedKeys sets the initial expansion and sorting only reorders siblings.',
        },
        demo: () => <TableTreeDemo />,
        code: `import { DataTable, type TableColumn } from 'ew-solid-ui'

interface Row {
  id: string
  name: string
  children?: Row[]
}

const columns: TableColumn<Row>[] = [{ key: 'name', title: 'Name', field: 'name' }]

<DataTable
  columns={columns}
  data={tree}
  rowKey={row => row.id}
  childrenField="children"
  defaultExpandedKeys={['p1']}
/>`,
      },
      {
        title: { zh: '可编辑表格', en: 'Editable rows' },
        since: '0.0.6',
        desc: {
          zh: 'editable 开启行编辑，列上 renderEditor 拿到草稿行与 setValue / setDraft / save / cancel；保存时 onSave 回传合并后的整行。',
          en: 'editable turns on row editing; renderEditor receives the draft row plus setValue, setDraft, save and cancel, and onSave returns the merged row.',
        },
        demo: () => <TableEditableDemo />,
        code: `import { DataTable, InputField, type TableColumn } from 'ew-solid-ui'

const columns: TableColumn<Row>[] = [
  {
    key: 'title',
    title: 'Title',
    field: 'title',
    renderEditor: (draft, context) => (
      <InputField size="sm" value={draft.title} onInput={value => context.setValue(value)} />
    ),
  },
  { key: 'updated', title: 'Updated at', field: 'updated' },
]

<DataTable
  columns={columns}
  data={rows()}
  rowKey={row => row.id}
  editable
  onSave={row => setRows(list => list.map(item => (item.id === row.id ? row : item)))}
/>`,
      },
      {
        title: { zh: '虚拟滚动', en: 'Virtual scrolling' },
        since: '0.0.6',
        desc: {
          zh: 'virtual 固定滚动区高度与行高，只渲染窗口内的行、表头吸顶；排序与树形展开后的行数同样参与窗口计算。',
          en: 'virtual fixes the viewport height and row height so only visible rows render with a sticky header; sorting and tree expansion also feed the window calculation.',
        },
        demo: () => <TableVirtualDemo />,
        code: `import { DataTable, type TableColumn } from 'ew-solid-ui'

const columns: TableColumn<Row>[] = [
  { key: 'title', title: 'Title', field: 'title', sorter: true },
  { key: 'updated', title: 'Updated at', field: 'updated', sorter: true },
]

<DataTable
  columns={columns}
  data={rows}
  rowKey={row => row.id}
  virtual={{ height: 320, rowHeight: 45 }}
/>`,
      },
    ],
    props: [
      { name: 'columns', type: 'TableColumn<T>[]', desc: { zh: '列定义（含 sorter / renderEditor）', en: 'Column definitions with sorter and renderEditor' } },
      { name: 'data', type: 'T[]', desc: { zh: '当前页数据', en: 'Rows of the current page' } },
      { name: 'rowKey', type: '(row: T) => string', desc: { zh: '行唯一标识', en: 'Row identity' } },
      {
        name: 'selectable',
        type: 'boolean',
        default: 'false',
        desc: { zh: '开启行选择', en: 'Enable row selection' },
      },
      { name: 'loading', type: 'boolean', desc: { zh: '加载态', en: 'Loading state' } },
      { name: 'emptyText', type: 'string', desc: { zh: '空态文案', en: 'Empty text' } },
      {
        name: 'childrenField / expandedKeys',
        type: 'keyof T / string[]',
        desc: { zh: '树形表格的子节点字段与受控展开行', en: 'Children field and controlled expanded keys for tree rows' },
      },
      {
        name: 'sortKey / sortOrder',
        type: 'string / "asc" | "desc"',
        desc: { zh: '受控排序；不传时点击表头内部管理', en: 'Controlled sorting; internal when omitted' },
      },
      {
        name: 'onSortChange',
        type: '(key, order | null) => void',
        desc: { zh: '排序变化回调', en: 'Sorting change callback' },
      },
      {
        name: 'editable / editingKeys',
        type: 'boolean / string[]',
        desc: { zh: '开启行编辑与受控编辑行', en: 'Enable row editing and controlled editing keys' },
      },
      {
        name: 'onSave / onCancel',
        type: '(row) => void / (key) => void',
        desc: { zh: '保存与取消编辑回调', en: 'Save and cancel callbacks' },
      },
      {
        name: 'virtual',
        type: '{ height, rowHeight, overscan? }',
        desc: { zh: '固定行高虚拟滚动 + 表头吸顶', en: 'Fixed-row-height virtualization with a sticky header' },
      },
      {
        name: 'showOverflowTooltip',
        type: 'boolean',
        default: 'false',
        desc: {
          zh: '单元格溢出时截断并在悬停显示提示；开启后表格切到固定布局，列宽由 width 或均分决定，列上的同名选项可单独覆盖（0.0.13 新增）',
          en: 'Clamp overflowing cells and reveal a tooltip on hover; switches to a fixed layout so widths come from width or an even split, and a column-level switch overrides it (added in 0.0.13)',
        },
      },
    ],
  },
  {
    id: 'pc-mob-data',
    group: 'data',
    name: { zh: 'PcMobData 响应式数据', en: 'PcMobData' },
    desc: {
      zh: '组合组件：宽屏渲染 DataTable，窄屏（<=768px）渲染 Card 列表；hideOnMobile 控制在卡片中隐藏的列。',
      en: 'Composition: DataTable on wide screens, Card list on narrow (<=768px). hideOnMobile hides columns in cards.',
    },
    demo: () => <PcMobDataDemo />,
    code: `import { PcMobData, StatusBadge, type PcMobDataColumn } from 'ew-solid-ui'

const columns: PcMobDataColumn<Row>[] = [
  { key: 'title', title: 'Title', field: 'title' },
  { key: 'status', title: 'Status', render: row => <StatusBadge label={row.status} tone="success" /> },
  { key: 'updated', title: 'Updated at', field: 'updated', hideOnMobile: true },
]

<PcMobData
  columns={columns}
  data={rows()}
  rowKey={row => row.id}
  selectable
  selectedKeys={selected()}
  allChecked={allChecked()}
  someChecked={someChecked()}
  onSelect={onSelect}
  onSelectAll={onSelectAll}
/>`,
    demos: [
      {
        title: { zh: '加载态', en: 'Loading state' },
        desc: {
          zh: 'loading 由使用方控制，桌面表格与移动卡片会同步进入加载 / 空态展示。',
          en: 'loading is controlled by the caller; both the table and the cards switch to the loading or empty view.',
        },
        demo: () => <PcMobDataLoadingDemo />,
        code: `import { Button, PcMobData } from 'ew-solid-ui'

const [loading, setLoading] = createSignal(false)

<Button size="sm" onClick={() => setLoading(value => !value)}>
  {loading() ? 'Stop loading' : 'Simulate loading'}
</Button>

<PcMobData
  columns={columns}
  data={rows}
  rowKey={row => row.id}
  loading={loading()}
  emptyText="No matching works"
/>`,
      },
      {
        title: { zh: '移动端列裁剪', en: 'Mobile columns' },
        desc: {
          zh: 'mobileColumnCount 限制卡片列数，actionKey 指定在卡片底部单独渲染的操作列。',
          en: 'mobileColumnCount caps card columns; actionKey picks the column rendered in the card footer.',
        },
        demo: () => <PcMobDataCompactDemo />,
        code: `import { PcMobData, type PcMobDataColumn } from 'ew-solid-ui'

const columns: PcMobDataColumn<Row>[] = [
  { key: 'title', title: 'Title', field: 'title' },
  { key: 'status', title: 'Status', render: row => <StatusBadge label={row.status} tone={row.tone} /> },
  { key: 'updated', title: 'Updated at', field: 'updated', hideOnMobile: true },
  { key: 'operation', title: 'Actions', align: 'right', render: row => <Button size="sm" variant="link">View</Button> },
]

<PcMobData
  columns={columns}
  data={rows}
  rowKey={row => row.id}
  actionKey="operation"
  mobileColumnCount={2}
/>`,
      },
    ],
    props: [
      { name: 'columns', type: 'PcMobDataColumn<T>[]', desc: { zh: '列定义（含 hideOnMobile）', en: 'Columns with hideOnMobile' } },
      { name: 'data', type: 'T[]', desc: { zh: '当前页数据', en: 'Rows of the current page' } },
      { name: 'rowKey', type: '(row: T) => string', desc: { zh: '行唯一标识', en: 'Row identity' } },
      { name: 'mobileColumnCount', type: 'number', default: '3', desc: { zh: '卡片最多展示几列', en: 'Max columns in mobile cards' } },
      { name: 'actionKey', type: 'string', default: "'action'", desc: { zh: '卡片底部单独渲染的操作列', en: 'Action column rendered in card footer' } },
      { name: 'selectable', type: 'boolean', default: 'false', desc: { zh: '开启行选择', en: 'Enable row selection' } },
    ],
  },
  {
    id: 'pagination',
    group: 'data',
    name: { zh: 'Pagination 分页', en: 'Pagination' },
    desc: {
      zh: '受控分页，自动折叠页码；支持每页条数切换、快速跳页、自定义统计文案与 itemRender 定制。',
      en: 'Controlled pagination with collapsing pages, page-size changer, quick jumper, custom summary and itemRender.',
    },
    demo: () => <PaginationDemo />,
    code: `import { Pagination } from 'ew-solid-ui'

<Pagination page={page()} pageSize={10} total={186} onChange={setPage} />
<Pagination page={page()} pageSize={10} total={186} onChange={setPage} showInfo={false} />`,
    demos: [
      {
        title: { zh: '不同总页数', en: 'Different page counts' },
        desc: {
          zh: '总页数少时平铺页码，多时自动折叠成省略号，始终保留首尾与当前页附近。',
          en: 'Few pages render inline; many pages collapse into ellipses while keeping the edges and neighbours.',
        },
        demo: () => <PaginationPagesDemo />,
        code: `import { Pagination } from 'ew-solid-ui'

<Pagination page={few()} pageSize={5} total={12} onChange={setFew} />
<Pagination page={mid()} pageSize={20} total={45} onChange={setMid} />
<Pagination page={many()} pageSize={10} total={1000} onChange={setMany} />`,
      },
      {
        title: { zh: '页码密度', en: 'Sibling count' },
        desc: {
          zh: 'siblingCount 控制当前页两侧的页码数，showInfo={false} 隐藏左侧统计文案。',
          en: 'siblingCount sets how many page numbers flank the current page; showInfo={false} hides the summary.',
        },
        demo: () => <PaginationSiblingDemo />,
        code: `import { Pagination } from 'ew-solid-ui'

<Pagination page={page()} pageSize={10} total={200} siblingCount={2} onChange={setPage} />
<Pagination page={page()} pageSize={10} total={200} showInfo={false} onChange={setPage} />`,
      },
      {
        title: { zh: '完整功能', en: 'Size changer, jumper and total' },
        desc: {
          zh: 'showSizeChanger 切换每页条数，showQuickJumper 输入页码跳转，showTotal 自定义左侧统计文案（带当前区间）。',
          en: 'showSizeChanger switches page size, showQuickJumper jumps by typing a page, and showTotal customizes the summary with the current range.',
        },
        demo: () => <PaginationFullDemo />,
        code: `const [page, setPage] = createSignal(1)
const [pageSize, setPageSize] = createSignal(10)

<Pagination
  page={page()}
  pageSize={pageSize()}
  total={186}
  showSizeChanger
  showQuickJumper
  pageSizeOptions={[10, 20, 50]}
  showTotal={(total, range) => \`Total \${total} items · \${range[0]}-\${range[1]}\`}
  onChange={(nextPage, nextSize) => {
    setPage(nextPage)
    setPageSize(nextSize)
  }}
/>`,
      },
      {
        title: { zh: '定制项', en: 'Custom items' },
        desc: {
          zh: 'itemRender 可替换上一页、下一页、页码与省略号节点，用库内 Button / Icon 组合出任意样式。',
          en: 'itemRender replaces prev, next, page and ellipsis nodes, so you can compose any look with the library Button and Icon.',
        },
        demo: () => <PaginationItemRenderDemo />,
        code: `<Pagination
  page={page()}
  pageSize={10}
  total={120}
  onChange={setPage}
  itemRender={(_, type, element) => {
    if (type === 'prev') return <Button size="sm" variant="ghost"><Icon name="arrow-left" /></Button>
    if (type === 'next') return <Button size="sm" variant="ghost"><Icon name="arrow-right" /></Button>
    return element
  }}
/>`,
      },
    ],
    props: [
      { name: 'page', type: 'number', desc: { zh: '当前页（从 1 开始）', en: 'Current page (1-based)' } },
      { name: 'pageSize', type: 'number', desc: { zh: '每页条数', en: 'Page size' } },
      { name: 'total', type: 'number', desc: { zh: '总条数', en: 'Total rows' } },
      { name: 'onChange', type: '(page: number, pageSize: number) => void', desc: { zh: '翻页或切换条数回调', en: 'Page or page-size change handler' } },
      { name: 'onShowSizeChange', type: '(page: number, pageSize: number) => void', desc: { zh: '切换每页条数时额外回调', en: 'Extra callback when the page size changes' } },
      { name: 'showInfo', type: 'boolean', default: 'true', desc: { zh: '展示默认统计信息', en: 'Show the default summary' } },
      { name: 'showTotal', type: '(total, [start, end]) => JSX.Element', desc: { zh: '自定义统计文案，优先于 showInfo', en: 'Custom summary, takes precedence over showInfo' } },
      { name: 'showSizeChanger', type: 'boolean', default: 'false', desc: { zh: '展示每页条数切换器', en: 'Show the page-size changer' } },
      { name: 'pageSizeOptions', type: 'number[]', default: '[10, 20, 50, 100]', desc: { zh: '每页条数可选项', en: 'Page size options' } },
      { name: 'showQuickJumper', type: 'boolean', default: 'false', desc: { zh: '展示快速跳页输入框', en: 'Show the quick jumper' } },
      { name: 'itemRender', type: '(page, type, element) => JSX.Element', desc: { zh: '自定义页码 / 上一页 / 下一页 / 省略号', en: 'Custom page / prev / next / ellipsis rendering' } },
      { name: 'siblingCount', type: 'number', default: '1', desc: { zh: '当前页两侧页码数', en: 'Page numbers on each side' } },
      { name: 'disabled', type: 'boolean', default: 'false', desc: { zh: '禁用全部翻页与跳页操作', en: 'Disable all paging and jumping' } },
      { name: 'class', type: 'string', desc: { zh: '附加类名', en: 'Extra class name' } },
    ],
  },
  {
    id: 'segmented',
    group: 'data',
    name: { zh: 'Segmented 分段控制器', en: 'Segmented' },
    desc: {
      zh: 'radiogroup 语义的段选控件，滑块指示器随选项数量等分，支持方向键与禁用项。文案长短差异大时传 minItemWidth（可取最长项的实测宽度）：选项改为固定项宽并横向滚动，thumb 跟随项宽；组件不会按最长文案自动定宽，因为那需要逐项测量再同步滑块位置。',
      en: 'Radio-group segmented control with an equal-width sliding thumb; arrow keys and disabled items supported. When labels vary a lot in length, pass minItemWidth (the measured width of the longest item): options become fixed-width and the control scrolls horizontally with the thumb following the item width. Auto-sizing to the longest label is not built in, since that needs per-item measurement to keep the thumb in sync.',
    },
    demo: () => <SegmentedDemo />,
    code: `import { Segmented } from 'ew-solid-ui'

<Segmented
  options={[
    { label: 'List', value: 'list' },
    { label: 'Card', value: 'card' },
  ]}
  value={view()}
  onChange={setView}
/>`,
    demos: [
      {
        title: { zh: '块级与禁用', en: 'Block and disabled' },
        desc: {
          zh: 'block 撑满父容器宽度，整体 disabled 时所有选项都不可点击。',
          en: 'block fills the parent width; disabled turns off every option at once.',
        },
        demo: () => <SegmentedBlockDemo />,
        code: `import { Segmented } from 'ew-solid-ui'

<Segmented
  block
  value={value()}
  onChange={setValue}
  options={[
    { label: 'Daily', value: 'day' },
    { label: 'Weekly', value: 'week' },
    { label: 'Yearly', value: 'year', disabled: true },
  ]}
/>

<Segmented disabled defaultValue="grid" options={options} />`,
      },
      {
        title: { zh: '带图标', en: 'With icons' },
        desc: {
          zh: '选项支持 icon，图标与文字按顺序渲染；size 决定整体高度。',
          en: 'Options accept an icon rendered before the label; size controls the overall height.',
        },
        demo: () => <SegmentedIconDemo />,
        code: `import { Icon, Segmented } from 'ew-solid-ui'

<Segmented
  defaultValue="list"
  options={[
    { label: 'List', value: 'list', icon: <Icon name="menu" size="sm" /> },
    { label: 'Card', value: 'card', icon: <Icon name="image" size="sm" /> },
    { label: 'Data', value: 'chart', icon: <Icon name="spark" size="sm" /> },
  ]}
/>

<Segmented size="sm" defaultValue="edit" options={smallOptions} />`,
      },
    ],
    props: [
      { name: 'options', type: 'SegmentedOption[]', desc: { zh: '{ label, value, icon?, disabled? }', en: '{ label, value, icon?, disabled? }' } },
      { name: 'value / defaultValue', type: 'string', desc: { zh: '受控 / 非受控值', en: 'Controlled / uncontrolled value' } },
      { name: 'onChange', type: '(value: string) => void', desc: { zh: '切换回调', en: 'Change handler' } },
      { name: 'block', type: 'boolean', default: 'false', desc: { zh: '撑满父容器', en: 'Fill parent width' } },
      { name: 'minItemWidth', type: 'number', desc: { zh: '每个选项的最小宽度（px）；窄容器改为横向滚动，不再用省略号压缩标签', en: 'Minimum option width (px); narrow containers scroll horizontally instead of truncating labels' } },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", desc: { zh: '尺寸', en: 'Size' } },
      { name: 'disabled', type: 'boolean', default: 'false', desc: { zh: '整体禁用', en: 'Disable all' } },
    ],
  },
  {
    id: 'carousel',
    group: 'data',
    name: { zh: 'Carousel 轮播', en: 'Carousel' },
    desc: {
      zh: '支持滑动、渐隐、百叶窗与 3D 四种切换效果；loop 开启后首尾无缝衔接，另含自动播放、拖拽、四向指示点与箭头。',
      en: 'Slide, fade, blinds and 3D transitions; loop makes the ends seamless. Also supports autoplay, dragging, four dot positions and arrows.',
    },
    demo: () => <CarouselDemo />,
    code: `import { Carousel } from 'ew-solid-ui'

<Carousel
  loop
  effect="slide"
  autoplay
  interval={3000}
  items={[<div>First slide</div>, <div>Second slide</div>]}
  onChange={index => console.log(index)}
/>`,
    demos: [
      {
        title: { zh: '四种切换效果', en: 'Four effects' },
        desc: {
          zh: 'effect 支持 slide / fade / blinds / 3d；配合 loop 可连续循环，适合品牌展示与图片墙。',
          en: 'effect supports slide / fade / blinds / 3d; combine with loop for continuous cycling.',
        },
        demo: () => <CarouselEffectDemo />,
        code: `import { Carousel } from 'ew-solid-ui'

<Carousel effect="slide" loop items={slides} />
<Carousel effect="fade" loop items={slides} />
<Carousel effect="blinds" loop items={slides} />
<Carousel effect="3d" loop items={slides} />`,
      },
      {
        title: { zh: '无缝循环', en: 'Seamless loop' },
        desc: {
          zh: 'loop 让最后一屏继续前进时回到第一屏；未开启时箭头到末页禁用、自动播放在末页停止。',
          en: 'loop wraps the last slide back to the first; without it arrows disable at the ends and autoplay stops.',
        },
        demo: () => <CarouselLoopDemo />,
        code: `const [index, setIndex] = createSignal(0)

<Carousel
  loop
  autoplay
  interval={2200}
  arrows={false}
  items={slides}
  onChange={setIndex}
/>`,
      },
      {
        title: { zh: '指示点位置', en: 'Dot position' },
        desc: {
          zh: 'dotPosition 支持四向，arrows={false} 只保留指示点，适合展示型轮播。',
          en: 'dotPosition supports four sides; arrows={false} keeps only the dots for display-only carousels.',
        },
        demo: () => <CarouselDotDemo />,
        code: `import { Carousel } from 'ew-solid-ui'

<Carousel dotPosition="top" arrows={false} items={slides} />
<Carousel dotPosition="left" items={slides} />`,
      },
      {
        title: { zh: '初始页与回调', en: 'Initial index and callback' },
        desc: {
          zh: 'initialIndex 指定首屏，onChange 在手动滑动或自动播放时回传当前索引。',
          en: 'initialIndex picks the first slide; onChange reports the index on manual or automatic changes.',
        },
        demo: () => <CarouselIndexDemo />,
        code: `import { Carousel, Text } from 'ew-solid-ui'

const [index, setIndex] = createSignal(1)

<Carousel initialIndex={1} onChange={setIndex} items={slides} />
<Text type="secondary">Slide {index() + 1}</Text>`,
      },
    ],
    props: [
      { name: 'items', type: 'JSX.Element[]', desc: { zh: '每屏内容', en: 'Slides' } },
      {
        name: 'effect',
        type: "'slide' | 'fade' | 'blinds' | '3d'",
        default: "'slide'",
        desc: { zh: '切换效果', en: 'Transition effect' },
      },
      {
        name: 'loop',
        type: 'boolean',
        default: 'false',
        desc: { zh: '无缝循环，末页继续切回首页', en: 'Seamless loop back to the first slide' },
      },
      {
        name: 'duration',
        type: 'number',
        default: '450',
        desc: { zh: '切换动画时长（毫秒）', en: 'Transition duration in ms' },
      },
      { name: 'autoplay / interval', type: 'boolean / number', default: 'false / 4000', desc: { zh: '自动播放与间隔（毫秒）', en: 'Autoplay and interval in ms' } },
      { name: 'initialIndex', type: 'number', default: '0', desc: { zh: '初始索引', en: 'Initial index' } },
      { name: 'dotPosition', type: "'bottom' | 'top' | 'left' | 'right'", default: "'bottom'", desc: { zh: '指示点位置', en: 'Dot position' } },
      { name: 'arrows', type: 'boolean', default: 'true', desc: { zh: '左右箭头', en: 'Show arrows' } },
      { name: 'onChange', type: '(index: number) => void', desc: { zh: '切换回调', en: 'Change handler' } },
    ],
  },
  {
    id: 'calendar',
    group: 'data',
    name: { zh: 'Calendar 日历', en: 'Calendar' },
    desc: {
      zh: '复用 buildCalendar 的月历视图，可切换到月份网格，支持全屏铺满与单元格自定义内容。',
      en: 'Month grid built on buildCalendar with a switchable month grid, fullscreen layout and custom cells.',
    },
    demo: () => <CalendarDemo />,
    code: `import { Calendar } from 'ew-solid-ui'

<Calendar value={date()} onSelect={setDate} />
<Calendar mode="year" fullscreen cellRender={day => <Badge />} />`,
    demos: [
      {
        title: { zh: '月份视图', en: 'Month view' },
        desc: {
          zh: 'mode="year" 先展示 12 个月份网格，点选月份后切回日期视图。',
          en: 'mode="year" starts on a 12-month grid and switches back to the day view after picking a month.',
        },
        demo: () => <CalendarYearDemo />,
        code: `import { Calendar, Text } from 'ew-solid-ui'

const [date, setDate] = createSignal('2026-11-29')

<Calendar mode="year" value={date()} onSelect={setDate} />
<Text type="secondary">Selected: {date()}</Text>`,
      },
      {
        title: { zh: '铺满容器', en: 'Fullscreen' },
        desc: {
          zh: 'fullscreen 去掉外边距并铺满父容器，适合直接放在页面主体或抽屉里。',
          en: 'fullscreen removes the outer spacing and fills the parent — handy in page bodies or drawers.',
        },
        demo: () => <CalendarFullscreenDemo />,
        code: `import { Calendar } from 'ew-solid-ui'

const [date, setDate] = createSignal('2026-11-29')

<Calendar fullscreen value={date()} onSelect={setDate} />`,
      },
    ],
    props: [
      { name: 'value / onSelect', type: 'string / (value: string) => void', desc: { zh: 'YYYY-MM-DD 受控值', en: 'Controlled YYYY-MM-DD value' } },
      { name: 'mode', type: "'month' | 'year'", default: "'month'", desc: { zh: '初始视图：日期 / 月份', en: 'Initial view: days or months' } },
      { name: 'fullscreen', type: 'boolean', default: 'false', desc: { zh: '铺满父容器', en: 'Fill the parent' } },
      { name: 'cellRender', type: '(date: Date) => JSX.Element', desc: { zh: '单元格补充内容', en: 'Extra cell content' } },
    ],
  },
  {
    id: 'watermark',
    group: 'data',
    name: { zh: 'Watermark 水印', en: 'Watermark' },
    desc: {
      zh: 'Canvas 生成平铺水印图，支持多行文字 / 图片、角度、间距、透明度，可固定全屏。',
      en: 'Canvas-generated tiled watermark with multi-line text or image, rotation, gap, opacity and fullscreen mode.',
    },
    demo: () => <WatermarkDemo />,
    code: `import { Watermark } from 'ew-solid-ui'

<Watermark text={['Internal', 'Do not distribute']} gap={[90, 90]} opacity={0.16}>
  <Card>Protected content</Card>
</Watermark>

<Watermark image="/logo.png" fullscreen />`,
    demos: [
      {
        title: { zh: '样式参数', en: 'Style options' },
        desc: {
          zh: 'rotate / fontSize / gap / opacity / color 共同决定水印密度，数组 text 会分多行绘制。',
          en: 'rotate, fontSize, gap, opacity and color control density; an array of text draws multiple lines.',
        },
        demo: () => <WatermarkStyleDemo />,
        code: `import { Card, Text, Watermark } from 'ew-solid-ui'

<Watermark text="Internal use only" rotate={0} fontSize={12} gap={[80, 80]} opacity={0.12}>
  <Card size="sm" title="Horizontal watermark">
    <Text>rotate={0} keeps it horizontal.</Text>
  </Card>
</Watermark>

<Watermark text={['Draft', 'Do not distribute']} gap={[120, 120]} opacity={0.2} color="#8f2d6b">
  <Card size="sm" title="Colorful multi-line watermark">An array of text draws multiple lines.</Card>
</Watermark>`,
      },
      {
        title: { zh: '深色背景', en: 'On dark surfaces' },
        desc: {
          zh: '浅色水印叠在深色容器上更清楚，透明度按背景对比度微调即可。',
          en: 'A light watermark reads better on dark surfaces; tune opacity to the contrast of the background.',
        },
        demo: () => <WatermarkDarkDemo />,
        code: `import { Watermark } from 'ew-solid-ui'

<Watermark text="DRAFT" color="#ffffff" opacity={0.22} rotate={-16} gap={[110, 110]}>
  <div style={{ padding: '24px', 'border-radius': '12px', background: '#2f2a26', color: '#f7f2ea' }}>
    Dark preview
  </div>
</Watermark>`,
      },
    ],
    props: [
      { name: 'text', type: 'string | string[]', desc: { zh: '文字水印，数组为多行', en: 'Text, array for multiple lines' } },
      { name: 'image', type: 'string', desc: { zh: '图片水印（同源或 data URL）', en: 'Image watermark (same-origin or data URL)' } },
      { name: 'rotate', type: 'number', default: '-22', desc: { zh: '旋转角度', en: 'Rotation' } },
      { name: 'gap', type: '[number, number]', default: '[100, 100]', desc: { zh: '横纵间距', en: 'Horizontal / vertical gap' } },
      { name: 'fontSize / color', type: 'number / string', default: '14 / #000', desc: { zh: '字号与颜色', en: 'Font size and color' } },
      { name: 'opacity', type: 'number', default: '0.15', desc: { zh: '整体透明度', en: 'Opacity' } },
      { name: 'fullscreen / zIndex', type: 'boolean / number', default: 'false / 9', desc: { zh: '全屏固定与层级', en: 'Fullscreen and z-index' } },
    ],
  },
  {
    id: 'qrcode',
    group: 'data',
    name: { zh: 'QRCode 二维码', en: 'QRCode' },
    desc: {
      zh: '基于 qrcode 动态加载生成，支持纠错级别、前景 / 背景色与静区；生成中显示骨架，失败时降级。',
      en: 'Generates via lazily loaded qrcode with error correction, colors and margin; shimmer while loading and a fallback on error.',
    },
    demo: () => <QRCodeDemo />,
    code: `import { QRCode } from 'ew-solid-ui'

<QRCode value="https://example.com" size={160} />
<QRCode value="https://example.com" size={120} level="H" color="#2f5d62" bgColor="#ffffff" />`,
    demos: [
      {
        title: { zh: '纠错级别', en: 'Error correction' },
        desc: {
          zh: 'level 越高容错越强但码点更密，margin 控制静区宽度，颜色可跟随品牌色。',
          en: 'Higher levels tolerate more damage but pack denser modules; margin sets the quiet zone and colors can follow the brand.',
        },
        demo: () => <QRCodeLevelDemo />,
        code: `import { QRCode } from 'ew-solid-ui'

<QRCode value="https://ew-solid-ui.example.com/a" size={120} level="L" margin={4} />
<QRCode value="https://ew-solid-ui.example.com/b" size={120} level="Q" color="#2f5d62" />
<QRCode value="https://ew-solid-ui.example.com/c" size={120} level="H" bgColor="#f7f2ea" />`,
      },
      {
        title: { zh: '空值兜底', en: 'Empty fallback' },
        desc: {
          zh: 'value 为空时不会加载生成器，直接渲染 fallback 占位内容。',
          en: 'An empty value skips the generator entirely and renders the fallback placeholder.',
        },
        demo: () => <QRCodeFallbackDemo />,
        code: `import { QRCode, Text } from 'ew-solid-ui'

<QRCode value="" size={120} fallback={<Text type="secondary">Content is empty</Text>} />`,
      },
    ],
    props: [
      { name: 'value', type: 'string', desc: { zh: '二维码内容', en: 'Encoded content' } },
      { name: 'size', type: 'number', default: '160', desc: { zh: '尺寸（px）', en: 'Size in px' } },
      { name: 'level', type: "'L' | 'M' | 'Q' | 'H'", default: "'M'", desc: { zh: '纠错级别', en: 'Error correction level' } },
      { name: 'color / bgColor', type: 'string', default: '#000000 / #ffffff', desc: { zh: '前景 / 背景色', en: 'Foreground / background' } },
      { name: 'margin', type: 'number', default: '2', desc: { zh: '静区宽度', en: 'Quiet zone margin' } },
      { name: 'fallback', type: 'JSX.Element', desc: { zh: '生成失败时的内容', en: 'Fallback content on error' } },
    ],
  },
]
