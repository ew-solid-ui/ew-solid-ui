import { For, createMemo, createSignal } from 'solid-js'
import {
  Avatar,
  Button,
  ControlPanel,
  Icon,
  Tag,
  Text,
  toast,
  type ControlPanelRow,
  type ControlPanelValue,
  type TableColumn,
} from 'ew-solid-ui'
import {
  ProDutyRoster,
  ProCard,
  ProDescriptions,
  ProForm,
  ProLayout,
  ProList,
  ProTable,
  type ProDutyRosterRow,
  type ProDutyRosterShift,
} from 'ew-solid-pro'
import { useDocT } from '../demo-i18n'
import type { DocEntry } from '../types'

/* ------------------------------------------------------------------ *
 * ProCard
 * ------------------------------------------------------------------ */

function ProCardDemo() {
  const t = useDocT()
  const [tab, setTab] = createSignal('overview')

  return (
    <ProCard
      title={t('Project Aurora', '极光计划')}
      subtitle={t('Design tokens · 12 components', '设计令牌 · 12 个组件')}
      avatar={<Avatar text="EW" />}
      tabs={[
        { key: 'overview', label: t('Overview', '概览') },
        { key: 'members', label: t('Members', '成员') },
        { key: 'settings', label: t('Settings', '设置') },
      ]}
      activeTabKey={tab()}
      onTabChange={setTab}
      actions={[
        {
          key: 'view',
          label: t('View details', '查看详情'),
          icon: <Icon name="external-link" size="sm" />,
          onClick: () => toast.info(t('Opening details', '正在打开详情')),
        },
        {
          key: 'share',
          label: t('Share', '分享'),
          icon: <Icon name="send" size="sm" />,
          onClick: () => toast.success(t('Link copied', '链接已复制')),
        },
      ]}
      collapsible
    >
      <p class="doc-note">
        {tab() === 'overview'
          ? t(
              'A token-driven card that composes header, tabs and actions.',
              '令牌驱动的卡片，组合了头部、标签页与操作区。',
            )
          : tab() === 'members'
            ? t('Members panel content.', '成员面板内容。')
            : t('Settings panel content.', '设置面板内容。')}
      </p>
    </ProCard>
  )
}

/* ------------------------------------------------------------------ *
 * ProDescriptions
 * ------------------------------------------------------------------ */

const PROFILE = {
  name: 'Ada Lovelace',
  email: 'ada@ew.dev',
  role: 'Engineer',
  status: 'active',
  joined: '2024-03-18',
}

function ProDescriptionsDemo() {
  const t = useDocT()
  const [loading, setLoading] = createSignal(false)

  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button onClick={() => setLoading(value => !value)}>
          {loading() ? t('Show data', '显示数据') : t('Toggle loading', '切换加载态')}
        </Button>
      </div>
      <ProDescriptions
        data={PROFILE}
        loading={loading()}
        bordered
        column={2}
        title={t('Profile', '资料')}
        items={[
          { key: 'name', label: t('Name', '姓名') },
          { key: 'email', label: t('Email', '邮箱') },
          { key: 'role', label: t('Role', '角色') },
          {
            key: 'status',
            label: t('Status', '状态'),
            render: data => (
              <Tag tone={data.status === 'active' ? 'success' : 'default'} size="sm">
                {data.status}
              </Tag>
            ),
          },
          { key: 'joined', label: t('Joined', '加入时间'), span: 2 },
        ]}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * ProForm
 * ------------------------------------------------------------------ */

function ProFormDemo() {
  const t = useDocT()

  return (
    <ProForm
      columns={2}
      initialValues={{ role: 'developer', subscribe: true }}
      fields={[
        {
          name: 'name',
          label: t('Name', '姓名'),
          placeholder: t('Your name', '请输入姓名'),
          rules: [{ required: true, message: t('Name is required', '姓名必填') }],
        },
        {
          name: 'email',
          label: t('Email', '邮箱'),
          control: 'email',
          placeholder: 'ada@ew.dev',
          rules: [
            { required: true, message: t('Email is required', '邮箱必填') },
            { type: 'email', message: t('Invalid email', '邮箱格式不正确') },
          ],
        },
        {
          name: 'role',
          label: t('Role', '角色'),
          control: 'select',
          options: [
            { label: t('Developer', '开发者'), value: 'developer' },
            { label: t('Designer', '设计师'), value: 'designer' },
            { label: t('Product manager', '产品经理'), value: 'pm' },
          ],
        },
        {
          name: 'subscribe',
          label: t('Newsletter', '订阅通知'),
          control: 'switch',
        },
        {
          name: 'bio',
          label: t('Bio', '简介'),
          control: 'textarea',
          span: 2,
          placeholder: t('A short introduction', '一句话介绍自己'),
        },
      ]}
      onSubmit={values => {
        toast.success(JSON.stringify(values))
      }}
    />
  )
}

/* ------------------------------------------------------------------ *
 * ProTable
 * ------------------------------------------------------------------ */

interface DemoUser {
  id: string
  name: string
  role: string
  status: 'active' | 'paused'
  joined: string
}

const USERS: DemoUser[] = [
  { id: '1', name: 'Ada Lovelace', role: 'developer', status: 'active', joined: '2024-03-18' },
  { id: '2', name: 'Grace Hopper', role: 'developer', status: 'active', joined: '2024-05-02' },
  { id: '3', name: 'Alan Turing', role: 'designer', status: 'paused', joined: '2023-11-09' },
  { id: '4', name: 'Katherine Johnson', role: 'pm', status: 'active', joined: '2024-01-26' },
  { id: '5', name: 'Linus Torvalds', role: 'developer', status: 'active', joined: '2023-08-14' },
  { id: '6', name: 'Margaret Hamilton', role: 'pm', status: 'active', joined: '2024-07-30' },
  { id: '7', name: 'Barbara Liskov', role: 'designer', status: 'paused', joined: '2024-02-11' },
]

function ProTableDemo() {
  const t = useDocT()
  const [query, setQuery] = createSignal<Record<string, string>>({})
  const [page, setPage] = createSignal(1)
  const pageSize = 4

  const filtered = createMemo(() =>
    USERS.filter(user => {
      const name = query().name?.trim().toLowerCase()
      const role = query().role
      return (!name || user.name.toLowerCase().includes(name)) && (!role || user.role === role)
    }),
  )

  const paged = createMemo(() =>
    filtered().slice((page() - 1) * pageSize, page() * pageSize),
  )

  const columns = (): TableColumn<DemoUser>[] => [
    { key: 'name', title: t('Name', '姓名'), field: 'name' },
    {
      key: 'role',
      title: t('Role', '角色'),
      render: row => (
        <Tag size="sm" tone="primary">
          {row.role}
        </Tag>
      ),
    },
    {
      key: 'status',
      title: t('Status', '状态'),
      render: row => (
        <Tag size="sm" tone={row.status === 'active' ? 'success' : 'warning'}>
          {row.status}
        </Tag>
      ),
    },
    { key: 'joined', title: t('Joined', '加入时间'), field: 'joined' },
  ]

  return (
    <ProTable
      title={t('Members', '成员列表')}
      columns={columns()}
      data={paged()}
      rowKey={row => row.id}
      query={[
        { name: 'name', label: t('Name', '姓名'), placeholder: t('Search by name', '按姓名搜索') },
        {
          name: 'role',
          label: t('Role', '角色'),
          control: 'select',
          options: [
            { label: t('Developer', '开发者'), value: 'developer' },
            { label: t('Designer', '设计师'), value: 'designer' },
            { label: t('Product manager', '产品经理'), value: 'pm' },
          ],
        },
      ]}
      onSearch={values => {
        setPage(1)
        setQuery(values)
      }}
      onReset={() => {
        setPage(1)
        setQuery({})
      }}
      pagination={{
        page: page(),
        pageSize,
        total: filtered().length,
        onChange: setPage,
      }}
    />
  )
}

/* ------------------------------------------------------------------ *
 * ProList
 * ------------------------------------------------------------------ */

function ProListDemo() {
  const t = useDocT()

  return (
    <ProList
      headerTitle={t('Templates', '模板')}
      searchable
      searchPlaceholder={t('Search templates', '搜索模板')}
      grid={{ column: 3, gutter: 12 }}
      pagination={{ pageSize: 3 }}
      toolbar={
        <Button size="sm" variant="primary">
          {t('New', '新建')}
        </Button>
      }
      dataSource={[
        {
          key: 'analytics',
          title: t('Analytics dashboard', '数据分析看板'),
          description: t('Charts, KPI cards and filters.', '图表、指标卡与筛选区。'),
          tags: ['chart', 'kpi'],
          avatar: <Avatar text="AN" size="sm" />,
        },
        {
          key: 'admin',
          title: t('Admin console', '管理后台'),
          description: t('Tables, forms and role management.', '表格、表单与角色管理。'),
          tags: ['table', 'form'],
          avatar: <Avatar text="AD" size="sm" />,
        },
        {
          key: 'marketing',
          title: t('Marketing site', '营销官网'),
          description: t('Hero sections and animated backgrounds.', '首屏区块与动态背景。'),
          tags: ['bits', 'landing'],
          avatar: <Avatar text="MK" size="sm" />,
        },
        {
          key: 'docs',
          title: t('Documentation', '文档站'),
          description: t('Sidebar navigation and code previews.', '侧栏导航与代码预览。'),
          tags: ['docs'],
          avatar: <Avatar text="DC" size="sm" />,
        },
      ]}
    />
  )
}

/* ------------------------------------------------------------------ *
 * ProLayout
 * ------------------------------------------------------------------ */

function ProLayoutDemo() {
  const t = useDocT()
  const [active, setActive] = createSignal('dashboard')

  return (
    <div style={{ height: '360px', overflow: 'hidden', 'border-radius': '8px' }}>
      <ProLayout
        title="ew-solid"
        logo={<Icon name="spark" size="sm" />}
        navItems={[
          { key: 'dashboard', label: t('Dashboard', '仪表盘'), icon: <Icon name="chart" size="sm" /> },
          { key: 'components', label: t('Components', '组件'), icon: <Icon name="menu" size="sm" /> },
          { key: 'settings', label: t('Settings', '设置'), icon: <Icon name="edit" size="sm" /> },
        ]}
        selectedKey={active()}
        onNavigate={setActive}
        breadcrumb={[
          { title: t('Workspace', '工作区') },
          { title: active() },
        ]}
        headerExtra={
          <Button size="sm" variant="ghost">
            <Icon name="user" size="sm" />
            Ada
          </Button>
        }
        footer={t('Token-driven layout', '令牌驱动布局')}
      >
        <ProCard title={t('Dashboard', '仪表盘')} bordered={false}>
          <p class="doc-note">
            {t(
              'Content rendered inside LayoutContent, reusing sider, header and footer.',
              '内容渲染在 LayoutContent 中，复用侧栏、顶栏与页脚。',
            )}
          </p>
        </ProCard>
      </ProLayout>
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * ProDutyRoster
 * ------------------------------------------------------------------ */

const rosterDate = (offset: number) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

const rosterStamp = (day: string, time: string) => {
  const [year, month, date] = day.split('-').map(Number)
  const [hour, minute, second] = time.split(':').map(Number)
  return Math.floor(
    new Date(year!, month! - 1, date!, hour!, minute!, second!).getTime() / 1000,
  )
}

const rosterShift = (
  offset: number,
  name: string,
  start: string,
  end: string,
): ProDutyRosterShift => {
  const day = rosterDate(offset)
  return {
    name,
    date: day,
    time: { start: rosterStamp(day, start), end: rosterStamp(day, end) },
  }
}

/** 演示班次名跟随语言包，与组件默认三班保持一致 / Demo shift names follow the locale, matching the component defaults */
const rosterRows = (names: { morning: string; afternoon: string; evening: string }): ProDutyRosterRow[] => [
  {
    username: 'alice@ew.dev',
    name: 'Alice',
    email: 'alice@ew.dev',
    shiftList: [
      rosterShift(0, names.morning, '08:00:00', '18:00:00'),
      rosterShift(1, names.afternoon, '14:00:00', '23:00:00'),
      rosterShift(3, names.evening, '23:00:00', '08:00:00'),
    ],
  },
  {
    username: 'bob@ew.dev',
    name: 'Bob',
    email: 'bob@ew.dev',
    shiftList: [
      rosterShift(0, names.afternoon, '14:00:00', '23:00:00'),
      rosterShift(2, names.morning, '08:00:00', '18:00:00'),
    ],
  },
  {
    username: 'carol@ew.dev',
    name: 'Carol',
    email: 'carol@ew.dev',
    shiftList: [
      rosterShift(1, names.morning, '08:00:00', '18:00:00'),
      rosterShift(4, names.afternoon, '14:00:00', '23:00:00'),
    ],
  },
  {
    username: 'dave@ew.dev',
    name: 'Dave',
    email: 'dave@ew.dev',
    shiftList: [rosterShift(2, names.evening, '23:00:00', '08:00:00')],
  },
]

function ProDutyRosterDemo() {
  const t = useDocT()

  const rows = createMemo(() =>
    rosterRows({
      // useDocT 的签名是 (en, zh)，别把语言顺序写反 / useDocT takes (en, zh), keep the order right
      morning: t('Morning shift', '早班'),
      afternoon: t('Afternoon shift', '中班'),
      evening: t('Night shift', '晚班'),
    }),
  )

  return (
    <div class="doc-col">
      <ProDutyRoster
        days={10}
        dataSource={rows()}
        onPublish={async () => {
          await new Promise(resolve => setTimeout(resolve, 400))
        }}
      />
      <div class="doc-note">
        {t(
          'A scheduling grid: search filters rows, clicking a cell edits the shift, changes are counted on the publish button, and restore falls back to the dataSource baseline. The default shift names follow the locale.',
          '排班网格：搜索过滤行、点击单元格编辑班次、变更数显示在发布按钮上，恢复会回到 dataSource 基线。默认三班的名称跟随语言包。',
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * ControlPanel
 * ------------------------------------------------------------------ */

function ControlPanelDemo() {
  const t = useDocT()
  const [values, setValues] = createSignal<Record<string, ControlPanelValue>>({
    grid: true,
    resolution: 1024,
    quality: 'high',
    mode: 'balanced',
    focal: 85,
    accent: '#c96',
  })

  return (
    <div class="doc-row" style={{ 'align-items': 'flex-start' }}>
      <div style={{ width: '320px', 'flex-shrink': 0 }}>
        <ControlPanel
          title={t('Scene settings', '场景设置')}
          schema={[
            { type: 'heading', label: t('Rendering', '渲染') },
            {
              type: 'toggle',
              key: 'grid',
              label: t('Show grid', '显示网格'),
              description: t('Ground helper', '地面辅助线'),
              value: true,
            },
            {
              type: 'range',
              key: 'resolution',
              label: t('Resolution', '分辨率'),
              min: 256,
              max: 2048,
              step: 256,
              value: 1024,
              unit: 'px',
            },
            {
              type: 'select',
              key: 'quality',
              label: t('Quality', '画质'),
              options: [
                { label: t('High', '高'), value: 'high' },
                { label: t('Balanced', '均衡'), value: 'balanced' },
                { label: t('Low', '低'), value: 'low' },
              ],
              value: 'high',
            },
            {
              type: 'segmented',
              key: 'mode',
              label: t('Mode', '模式'),
              options: [
                { label: t('Original', '原画'), value: 'original' },
                { label: t('Balanced', '均衡'), value: 'balanced' },
                { label: t('Saver', '省电'), value: 'saver' },
              ],
              value: 'balanced',
            },
            { type: 'heading', label: t('Advanced', '高级'), collapsible: true, collapsed: true },
            {
              type: 'number',
              key: 'focal',
              label: t('Focal length', '焦距'),
              min: 24,
              max: 200,
              value: 85,
              unit: 'mm',
            },
            {
              type: 'color',
              key: 'accent',
              label: t('Accent', '主题色'),
              value: '#c96',
              palette: ['#c96', '#456', '#7a8', '#e0b'],
            },
            {
              type: 'action',
              key: 'reset-view',
              label: t('Reset view', '重置视角'),
              kbd: 'R',
              // action 行拿到当前全部值的快照 / Action rows receive a snapshot of every value
              onClick: next => setValues(next),
            },
          ]}
          onChange={(key, value) => setValues(previous => ({ ...previous, [key]: value }))}
        />
      </div>
      <div class="doc-col" style={{ flex: '1', 'min-width': '220px' }}>
        <Text type="secondary">{t('onChange output', 'onChange 输出')}</Text>
        <For each={Object.entries(values())}>
          {([key, value]) => (
            <Text>
              {key} = {String(value)}
            </Text>
          )}
        </For>
      </div>
    </div>
  )
}

function ControlPanelResetDemo() {
  const t = useDocT()
  const [applied, setApplied] = createSignal(t('Nothing applied yet', '还没有应用'))

  return (
    <div class="doc-col" style={{ 'max-width': '340px' }}>
      <ControlPanel
        title={t('Playback', '播放设置')}
        resetLabel={t('Restore defaults', '恢复默认')}
        schema={[
          { type: 'heading', label: t('Audio', '音频') },
          { type: 'toggle', key: 'loop', label: t('Loop', '循环播放'), value: true },
          {
            type: 'range',
            key: 'volume',
            label: t('Volume', '音量'),
            min: 0,
            max: 100,
            step: 5,
            value: 60,
            unit: '%',
          },
          {
            type: 'action',
            key: 'apply',
            label: t('Apply', '应用'),
            onClick: next => setApplied(JSON.stringify(next)),
          },
        ]}
      />
      <Text type="secondary">{applied()}</Text>
      <div class="doc-note">
        {t(
          'resetLabel only renames the footer button; without storageKey nothing is persisted, so reset just clears the internal state.',
          'resetLabel 只改页脚按钮文案；不传 storageKey 时不会持久化，重置只是清空内部状态。',
        )}
      </div>
    </div>
  )
}

function ControlPanelNarrowDemo() {
  const t = useDocT()
  return (
    <div style={{ width: '240px' }}>
      <ControlPanel
        title={t('Fold animation', '折叠动画')}
        schema={[
          {
            type: 'segmented',
            key: 'speed',
            label: t('Speed', '速度'),
            layout: 'stacked',
            minItemWidth: 52,
            options: [
              { label: t('Slow', '慢'), value: 'slow' },
              { label: t('Normal', '适中'), value: 'normal' },
              { label: t('Fast', '快'), value: 'fast' },
            ],
            value: 'normal',
          },
          {
            type: 'select',
            key: 'ease',
            label: t('Easing', '缓动'),
            layout: 'stacked',
            options: [
              { label: t('Ease in', '缓入'), value: 'ease-in' },
              { label: t('Ease out', '缓出'), value: 'ease-out' },
            ],
            value: 'ease-out',
          },
          {
            type: 'toggle',
            key: 'preview',
            label: t('Live preview', '实时预览'),
            layout: 'stacked',
            value: true,
          },
          {
            type: 'number',
            key: 'duration',
            label: t('Duration', '时长'),
            labelWidth: 96,
            controlWidth: 88,
            min: 100,
            max: 2000,
            value: 320,
            unit: 'ms',
          },
        ]}
      />
    </div>
  )
}

function ControlPanelOverlayDemo() {
  const t = useDocT()
  const schema: ControlPanelRow[] = [
    { type: 'toggle', key: 'grid', label: t('Show grid', '显示网格'), value: true },
    {
      type: 'range',
      key: 'resolution',
      label: t('Resolution', '分辨率'),
      min: 256,
      max: 2048,
      step: 256,
      value: 1024,
      unit: 'px',
    },
  ]

  return (
    <div class="doc-row" style={{ 'align-items': 'flex-start' }}>
      <ControlPanel
        mode="popover"
        title={t('Scene settings', '场景设置')}
        trigger={t('Parameters', '参数')}
        schema={schema}
      />
      <ControlPanel
        mode="drawer"
        title={t('Scene settings', '场景设置')}
        trigger={t('Open drawer', '打开抽屉')}
        schema={schema}
      />
      <div class="doc-note" style={{ flex: '1', 'min-width': '220px' }}>
        {t(
          'popover closes on Esc or outside click, and switches to a drawer below 640px; drawer mode always uses the bottom sheet.',
          'popover 支持 Esc 与点击外部关闭，窄于 640px 时自动切为抽屉；drawer 模式始终使用底部抽屉。',
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * 文档条目
 * ------------------------------------------------------------------ */

export const proEntries: DocEntry[] = [
  {
    id: 'pro-card',
    group: 'pro',
    name: { zh: 'ProCard 高级卡片', en: 'ProCard' },
    desc: {
      zh: '在基础 Card 之上补齐头像、标签页、折叠与操作区，适合业务看板与详情页。',
      en: 'Adds avatar, tabs, collapsing and an action bar on top of the base Card.',
    },
    demo: () => <ProCardDemo />,
    code: `import { ProCard } from 'ew-solid-pro'
import 'ew-solid-pro/styles.css'

<ProCard
  title="Project Aurora"
  subtitle="Design tokens · 12 components"
  avatar={<Avatar text="EW" />}
  tabs={[
    { key: 'overview', label: 'Overview' },
    { key: 'members', label: 'Members' },
  ]}
  activeTabKey={tab()}
  onTabChange={setTab}
  actions={[{ key: 'view', label: 'View details', icon: <Icon name="external-link" /> }]}
  collapsible
>
  <p>Anything you want.</p>
</ProCard>`,
    props: [
      { name: 'title / subtitle', type: 'JSX.Element | string', desc: { zh: '标题与副标题', en: 'Title and subtitle' } },
      { name: 'avatar', type: 'JSX.Element', desc: { zh: '标题左侧头像', en: 'Avatar before the title' } },
      { name: 'cover', type: 'JSX.Element', desc: { zh: '顶部封面', en: 'Cover above the header' } },
      { name: 'tabs', type: 'ProCardTab[]', desc: { zh: '头部标签页', en: 'Header tabs' } },
      { name: 'activeTabKey / defaultActiveTabKey', type: 'string', desc: { zh: '标签页受控值 / 初始值', en: 'Controlled / initial tab key' } },
      { name: 'actions', type: 'ProCardAction[]', desc: { zh: '底部操作区', en: 'Footer action bar' } },
      { name: 'collapsible', type: 'boolean', default: 'false', desc: { zh: '头部可折叠', en: 'Collapse the body from the header' } },
      { name: 'ghost / bordered', type: 'boolean', desc: { zh: '透明背景 / 是否显示边框', en: 'Transparent background / border toggle' } },
      { name: 'loading', type: 'boolean', default: 'false', desc: { zh: '内容区骨架屏', en: 'Skeleton in the body' } },
      { name: 'padding', type: "'none' | 'sm' | 'lg'", desc: { zh: '内容区内边距', en: 'Body padding preset' } },
    ],
  },
  {
    id: 'pro-descriptions',
    group: 'pro',
    name: { zh: 'ProDescriptions 高级描述列表', en: 'ProDescriptions' },
    desc: {
      zh: 'schema 驱动取值，支持自定义渲染、加载态与空态，底层复用 Descriptions。',
      en: 'Schema-driven descriptions with custom rendering, loading and empty states.',
    },
    demo: () => <ProDescriptionsDemo />,
    code: `import { ProDescriptions } from 'ew-solid-pro'

<ProDescriptions
  data={profile}
  bordered
  column={2}
  title="Profile"
  items={[
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'status', label: 'Status', render: data => <Tag>{data.status}</Tag> },
  ]}
/>`,
    props: [
      { name: 'data', type: 'T', desc: { zh: '数据源，未传时展示空态', en: 'Data source; renders the empty state when omitted' } },
      { name: 'items', type: 'ProDescriptionsItem<T>[]', desc: { zh: '字段定义', en: 'Field definitions' } },
      { name: 'items[].render', type: '(data: T) => JSX.Element', desc: { zh: '自定义渲染', en: 'Custom renderer' } },
      { name: 'column', type: 'number', default: '3', desc: { zh: '每行列数', en: 'Columns per row' } },
      { name: 'bordered / size', type: 'boolean / sm | md', desc: { zh: '边框与尺寸', en: 'Border and size' } },
      { name: 'loading', type: 'boolean', default: 'false', desc: { zh: '加载态', en: 'Loading state' } },
      { name: 'emptyText', type: 'JSX.Element | string', desc: { zh: '空态文案', en: 'Empty state text' } },
    ],
  },
  {
    id: 'pro-form',
    group: 'pro',
    name: { zh: 'ProForm 高级表单', en: 'ProForm' },
    desc: {
      zh: '字段 schema + 栅格布局 + 可见性 + 内置操作区，控件全部复用主包 InputField / Select / Switch。',
      en: 'Field schema, grid layout, visibility and built-in actions — controls reuse InputField, Select and Switch.',
    },
    demo: () => <ProFormDemo />,
    code: `import { ProForm } from 'ew-solid-pro'

<ProForm
  columns={2}
  initialValues={{ role: 'developer' }}
  fields={[
    { name: 'name', label: 'Name', rules: [{ required: true }] },
    { name: 'email', label: 'Email', control: 'email', rules: [{ type: 'email' }] },
    { name: 'role', label: 'Role', control: 'select', options },
    { name: 'subscribe', label: 'Newsletter', control: 'switch' },
    { name: 'bio', label: 'Bio', control: 'textarea', span: 2 },
  ]}
  onSubmit={values => toast.success(JSON.stringify(values))}
/>`,
    props: [
      { name: 'fields', type: 'ProFormField[]', desc: { zh: '字段定义', en: 'Field schema' } },
      { name: 'form', type: 'FormInstance', desc: { zh: '外部表单实例；不传时内部创建', en: 'External form instance; created internally when omitted' } },
      { name: 'columns', type: 'number', default: '2', desc: { zh: '栅格列数', en: 'Grid columns' } },
      { name: 'fields[].control', type: "'text' | 'password' | 'email' | 'number' | 'date' | 'textarea' | 'select' | 'switch'", default: 'text', desc: { zh: '控件类型', en: 'Control type' } },
      { name: 'fields[].span', type: 'number', default: '1', desc: { zh: '占列数', en: 'Grid span' } },
      { name: 'fields[].visible', type: '(values) => boolean', desc: { zh: '根据当前值控制显示', en: 'Conditional visibility' } },
      { name: 'fields[].render', type: '(ctx) => JSX.Element', desc: { zh: '完全自定义控件', en: 'Fully custom control' } },
      { name: 'showActions', type: 'boolean', default: 'true', desc: { zh: '是否显示提交/重置', en: 'Show submit / reset buttons' } },
    ],
  },
  {
    id: 'pro-table',
    group: 'pro',
    name: { zh: 'ProTable 高级表格', en: 'ProTable' },
    desc: {
      zh: '查询区 + 工具栏 + 密度切换 + 分页，表格主体复用 DataTable，分页复用 Pagination。',
      en: 'Query bar, toolbar, density switcher and pagination — the grid reuses DataTable and Pagination.',
    },
    demo: () => <ProTableDemo />,
    code: `import { ProTable } from 'ew-solid-pro'

<ProTable
  title="Members"
  columns={columns}
  data={rows}
  rowKey={row => row.id}
  query={[
    { name: 'name', label: 'Name' },
    { name: 'role', label: 'Role', control: 'select', options },
  ]}
  onSearch={values => setQuery(values)}
  onReset={() => setQuery({})}
  pagination={{ page, pageSize: 4, total, onChange: setPage }}
/>`,
    props: [
      { name: 'columns / data / rowKey', type: 'TableColumn<T>[] / T[] / (row) => string', desc: { zh: '复用 DataTable 的列与行定义', en: 'Same column / row contract as DataTable' } },
      { name: 'query', type: 'ProTableQueryField[]', desc: { zh: '查询区字段', en: 'Query fields' } },
      { name: 'onSearch / onReset', type: '(values) => void / () => void', desc: { zh: '查询与重置回调', en: 'Search and reset callbacks' } },
      { name: 'density', type: "'default' | 'middle' | 'small'", default: 'default', desc: { zh: '行密度（受控）', en: 'Row density (controlled)' } },
      { name: 'defaultDensity', type: "'default' | 'middle' | 'small'", desc: { zh: '初始行密度', en: 'Initial density' } },
      { name: 'pagination', type: '{ page, pageSize, total, onChange }', desc: { zh: '底部分页', en: 'Footer pagination' } },
      { name: 'toolbar', type: 'JSX.Element', desc: { zh: '工具栏自定义操作', en: 'Custom toolbar actions' } },
      { name: 'selectable / selectedKeys / onSelect', type: 'boolean / string[] / (key, checked) => void', desc: { zh: '行选择能力，透传给 DataTable', en: 'Row selection, forwarded to DataTable' } },
      { name: 'showOverflowTooltip', type: 'boolean', default: 'false', desc: { zh: '单元格溢出时截断并在悬停显示提示，透传给 DataTable（0.0.7 新增）', en: 'Clamp overflowing cells and reveal a tooltip on hover; forwarded to DataTable (added in 0.0.7)' } },
    ],
  },
  {
    id: 'pro-list',
    group: 'pro',
    name: { zh: 'ProList 高级列表', en: 'ProList' },
    desc: {
      zh: '宫格卡片列表，带标题工具栏、关键词过滤与分页，条目复用 List / ListItem。',
      en: 'Card grid list with header toolbar, keyword filtering and pagination, reusing List / ListItem.',
    },
    demo: () => <ProListDemo />,
    code: `import { ProList } from 'ew-solid-pro'

<ProList
  headerTitle="Templates"
  searchable
  grid={{ column: 3, gutter: 12 }}
  pagination={{ pageSize: 3 }}
  dataSource={[
    { key: 'analytics', title: 'Analytics dashboard', tags: ['chart'], avatar: <Avatar text="AN" /> },
  ]}
/>`,
    props: [
      { name: 'dataSource', type: 'ProListItem[]', desc: { zh: '列表数据', en: 'List data' } },
      { name: 'headerTitle / toolbar', type: 'JSX.Element | string / JSX.Element', desc: { zh: '头部标题与操作区', en: 'Header title and toolbar' } },
      { name: 'searchable', type: 'boolean', default: 'false', desc: { zh: '关键词过滤输入框', en: 'Keyword filter input' } },
      { name: 'grid', type: '{ column?, gutter? }', desc: { zh: '宫格列数与间距', en: 'Grid columns and gutter' } },
      { name: 'pagination', type: 'false | { pageSize?, current?, onChange? }', desc: { zh: '分页，传 false 关闭', en: 'Pagination; pass false to disable' } },
      { name: 'dataSource[].tags', type: 'string[]', desc: { zh: '标签，同时参与关键词过滤', en: 'Tags, also matched by the keyword filter' } },
    ],
  },
  {
    id: 'pro-layout',
    group: 'pro',
    name: { zh: 'ProLayout 高级布局', en: 'ProLayout' },
    desc: {
      zh: '侧栏导航 + 顶栏面包屑 + 内容区 + 页脚，复用 Layout / LayoutSider / Menu / Breadcrumb。',
      en: 'Sider navigation, header breadcrumb, content and footer, reusing Layout, LayoutSider, Menu and Breadcrumb.',
    },
    demo: () => <ProLayoutDemo />,
    code: `import { ProLayout } from 'ew-solid-pro'

<ProLayout
  title="ew-solid"
  logo={<Icon name="spark" />}
  navItems={[
    { key: 'dashboard', label: 'Dashboard', icon: <Icon name="chart" /> },
  ]}
  selectedKey={active()}
  onNavigate={setActive}
  breadcrumb={[{ title: 'Workspace' }, { title: active() }]}
  headerExtra={<Button size="sm">Ada</Button>}
  footer="Token-driven layout"
>
  <ProCard title="Dashboard">...</ProCard>
</ProLayout>`,
    props: [
      { name: 'navItems', type: 'MenuItem[]', desc: { zh: '侧栏菜单项', en: 'Sider menu items' } },
      { name: 'title / logo', type: 'JSX.Element | string', desc: { zh: '品牌区标题与图标', en: 'Brand title and logo' } },
      { name: 'selectedKey / defaultSelectedKey', type: 'string', desc: { zh: '菜单受控值 / 初始值', en: 'Controlled / initial selected key' } },
      { name: 'onNavigate', type: '(key: string) => void', desc: { zh: '菜单点击回调', en: 'Menu select callback' } },
      { name: 'breadcrumb', type: 'BreadcrumbItem[]', desc: { zh: '顶栏面包屑', en: 'Header breadcrumb' } },
      { name: 'headerExtra', type: 'JSX.Element', desc: { zh: '顶栏右侧操作区', en: 'Header right-side actions' } },
      { name: 'siderWidth', type: 'number', desc: { zh: '侧栏宽度', en: 'Sider width' } },
      { name: 'collapsed / onCollapse', type: 'boolean / (collapsed) => void', desc: { zh: '侧栏折叠', en: 'Sider collapse control' } },
      { name: 'contentBare', type: 'boolean', default: 'false', desc: { zh: '去掉内容区默认内边距，后台可自行控制留白', en: 'Drops the default content padding so the admin controls its own spacing' } },
      { name: 'contentClass / contentStyle', type: 'string / JSX.CSSProperties', desc: { zh: '内容区类名与内联样式', en: 'Class and inline styles for the content area' } },
      { name: 'footer', type: 'JSX.Element', desc: { zh: '页脚内容', en: 'Footer content' } },
    ],
  },
  {
    id: 'pro-duty-roster',
    group: 'pro',
    name: { zh: 'ProDutyRoster 值班表', en: 'ProDutyRoster' },
    desc: {
      zh: '重业务型排班组件：按日期列展示多人的班次，支持搜索、单元格编辑、变更计数、发布与恢复。',
      en: 'A heavy scheduling component: a per-date shift grid with search, inline editing, change counting, publishing and restoring.',
    },
    badge: { zh: '0.0.7 新增', en: 'New in 0.0.7' },
    demo: () => <ProDutyRosterDemo />,
    code: `import { ProDutyRoster } from 'ew-solid-pro'
import 'ew-solid-pro/styles.css'

<ProDutyRoster
  days={14}
  dataSource={rows}
  onDataChange={next => console.log(next)}
  onPublish={async schedules => {
    await api.save(schedules)
  }}
/>`,
    props: [
      { name: 'value / defaultValue', type: 'string', desc: { zh: '受控 / 初始日期（YYYY-MM-DD），默认今天', en: 'Controlled / initial date (YYYY-MM-DD), defaults to today' } },
      { name: 'onChange', type: '(date: string) => void', desc: { zh: '日期切换回调，配合 value 用于按日期拉取数据', en: 'Date change callback; pair with value to fetch data per period' } },
      { name: 'dataSource', type: 'ProDutyRosterRow[]', desc: { zh: '已保存数据，同时作为「恢复」的基线', en: 'Committed data, also the baseline for “Restore”' } },
      { name: 'onDataChange', type: '(rows: ProDutyRosterRow[]) => void', desc: { zh: '草稿变化回调（新增 / 编辑 / 删除）', en: 'Draft change callback (add / edit / delete)' } },
      { name: 'onPublish', type: '(schedules: ProDutyRosterSchedule[]) => void | Promise<void>', desc: { zh: '发布回调，按日期聚合；返回 Promise 时按钮进入 loading', en: 'Publish callback grouped by date; a returned Promise drives the loading state' } },
      { name: 'days', type: 'number', default: '14', desc: { zh: '日期列数', en: 'Number of day columns' } },
      { name: 'shifts', type: 'ProDutyRosterShiftPreset[]', default: '早班 / 中班 / 晚班（跟随语言包）', desc: { zh: '班次预设：名称、默认时段与配色；不传时使用内置三班', en: 'Shift presets: name, default range and colors; falls back to the three localized defaults' } },
      { name: 'searchable / searchPlaceholder', type: 'boolean / string', default: 'true', desc: { zh: '是否显示搜索框与占位文案', en: 'Search field toggle and placeholder' } },
      { name: 'loading', type: 'boolean', default: 'false', desc: { zh: '数据加载遮罩', en: 'Loading mask' } },
      { name: 'dataSource[].username / name / email / avatar', type: 'string', desc: { zh: '行标识、显示名、次要信息与头像', en: 'Row key, display name, secondary text and avatar' } },
      { name: 'dataSource[].shiftList[].name / time / date', type: 'string / { start, end } / string', desc: { zh: '班次名称、秒级时间戳时段与所属日期', en: 'Shift name, epoch-second range and owning date' } },
      { name: 'shiftList[].isAdd / isShowEdit / isDelete', type: 'boolean', desc: { zh: '变更标记，驱动单元格角标与发布计数', en: 'Change flags driving the cell badge and publish count' } },
    ],
  },
  {
    // ControlPanel 由基础包提供（src/components/control-panel），不是 pro-components 的组件，
    // 因此归到基础包的「反馈」分组；留在本文件只是历史原因。
    // ControlPanel ships with the base package (src/components/control-panel), not pro-components,
    // so it is filed under the base "feedback" group; it only lives in this file for history.
    // 注释放到 id 之前：press 的条目扫描只读取 id 起始的六行，插在中间会把 name 挤出窗口
    // Keep the note above id: the press entry scan only reads six lines from id onwards.
    id: 'control-panel',
    group: 'feedback',
    name: { zh: 'ControlPanel 控制面板', en: 'ControlPanel' },
    badge: { zh: '0.0.12 新增', en: 'New in 0.0.12' },
    desc: {
      zh: 'schema 驱动的紧凑调参面板：heading / toggle / range / select / action 五种行，分别复用 Switch、Slider、Select 与 Button；可选 storageKey 持久化，action 行支持快捷键徽标。',
      en: 'A schema-driven tuning panel with heading / toggle / range / select / action rows that reuse Switch, Slider, Select and Button. An optional storageKey persists values and action rows can show a shortcut badge.',
    },
    demo: () => <ControlPanelDemo />,
    code: `import { ControlPanel } from 'ew-solid-ui'

<ControlPanel
  title="Scene settings"
  schema={[
    { type: 'heading', label: 'Rendering' },
    { type: 'toggle', key: 'grid', label: 'Show grid', value: true },
    { type: 'range', key: 'resolution', label: 'Resolution', min: 256, max: 2048, step: 256, unit: 'px' },
    { type: 'select', key: 'quality', label: 'Quality', options: [{ label: 'High', value: 'high' }] },
    { type: 'segmented', key: 'mode', label: 'Mode', options: [{ label: 'Original', value: 'original' }, { label: 'Balanced', value: 'balanced' }] },
    { type: 'heading', label: 'Advanced', collapsible: true, collapsed: true },
    { type: 'number', key: 'focal', label: 'Focal length', min: 24, max: 200, unit: 'mm' },
    { type: 'color', key: 'accent', label: 'Accent', value: '#c96', palette: ['#c96', '#456'] },
    { type: 'action', label: 'Reset view', kbd: 'R', onClick: values => apply(values) },
  ]}
  onChange={(key, value) => console.log(key, value)}
/>`,
    demos: [
      {
        title: { zh: '自定义标题与重置文案', en: 'Custom title and reset label' },
        desc: {
          zh: 'title 渲染面板头部，resetLabel 只改页脚按钮文案；不传 storageKey 时面板不落盘，重置仅清空内部状态。',
          en: 'title renders the panel header and resetLabel renames the footer button only; without storageKey nothing is persisted, so reset just clears internal state.',
        },
        since: '0.0.12',
        demo: () => <ControlPanelResetDemo />,
        code: `import { ControlPanel } from 'ew-solid-ui'

<ControlPanel
  title="Playback"
  resetLabel="Restore defaults"
  schema={[
    { type: 'heading', label: 'Audio' },
    { type: 'toggle', key: 'loop', label: 'Loop', value: true },
    { type: 'range', key: 'volume', label: 'Volume', min: 0, max: 100, step: 5, unit: '%' },
    { type: 'action', key: 'apply', label: 'Apply', onClick: values => setApplied(values) },
  ]}
/>`,
      },
      {
        title: { zh: '浮层与抽屉形态', en: 'Popover and drawer modes' },
        desc: {
          zh: 'mode 切换 inline / popover / drawer；trigger 自定义触发按钮内容，popover 在窄屏自动切为抽屉。',
          en: 'mode switches between inline, popover and drawer; trigger customizes the trigger, and popover becomes a drawer on narrow screens.',
        },
        since: '0.0.12',
        demo: () => <ControlPanelOverlayDemo />,
        code: `import { ControlPanel } from 'ew-solid-ui'

<ControlPanel
  mode="popover"
  trigger="Parameters"
  title="Scene settings"
  schema={[
    { type: 'toggle', key: 'grid', label: 'Show grid', value: true },
    { type: 'range', key: 'resolution', label: 'Resolution', min: 256, max: 2048, step: 256 },
  ]}
/>`,
      },
      {
        title: { zh: '窄面板与中文选项', en: 'Narrow panels and short labels' },
        since: '0.0.12',
        desc: {
          zh: 'layout="stacked" 把标签放在上面、控件占满整行，segmented 再配合 minItemWidth 固定项宽，窄面板里的「慢 / 适中 / 快」不会被省略号截断；inline 行可用 labelWidth / controlWidth 精确控制两列。',
          en: 'layout="stacked" puts the label above a full-width control, and minItemWidth keeps segmented options from collapsing into an ellipsis in narrow panels; inline rows can size both columns with labelWidth / controlWidth.',
        },
        demo: () => <ControlPanelNarrowDemo />,
        code: `import { ControlPanel } from 'ew-solid-ui'

<ControlPanel
  title="Fold animation"
  schema={[
    {
      type: 'segmented',
      key: 'speed',
      label: 'Speed',
      layout: 'stacked',
      minItemWidth: 52,
      options: [
        { label: 'Slow', value: 'slow' },
        { label: 'Normal', value: 'normal' },
        { label: 'Fast', value: 'fast' },
      ],
    },
    {
      type: 'number',
      key: 'duration',
      label: 'Duration',
      labelWidth: 96,
      controlWidth: 88,
      unit: 'ms',
    },
  ]}
/>`,
      },
    ],
    props: [
      { name: 'schema', type: 'ControlPanelRow[]', desc: { zh: '行定义：heading { label, collapsible?, collapsed? }、toggle、range { ..., format?, marks? }、select、segmented、color { ..., palette? }、number、action；hotkey 参与快捷键绑定，kbd 仅展示，可折叠分组会隐藏其后的行直到下一个标题', en: 'Row definitions: heading { label, collapsible?, collapsed? }, toggle, range { ..., format?, marks? }, select, segmented, color { ..., palette? }, number and action; hotkey is bound while kbd is display-only, and a collapsible group hides the rows after it until the next heading' } },
      { name: 'schema[].layout', type: "'inline' | 'stacked'", default: "'inline'", desc: { zh: '行布局：左右两列，或标签在上、控件占满整行', en: 'Row layout: two inline columns, or the label above a full-width control' } },
      { name: 'schema[].labelWidth / controlWidth', type: 'number | string', desc: { zh: 'inline 行的两列宽度，数字按 px；不传时使用默认比例', en: 'Column widths of an inline row, numbers in px; the default ratio applies when omitted' } },
      { name: 'schema[].minItemWidth', type: 'number', desc: { zh: 'segmented 行的每个选项最小宽度（px），窄面板里避免省略号截断', en: 'Minimum option width (px) for segmented rows, avoiding ellipsis truncation in narrow panels' } },
      { name: 'values', type: 'Record<string, ControlPanelValue>', desc: { zh: '外部受控值，优先级高于内部状态与持久值', en: 'Externally controlled values, beating internal state and persisted values' } },
      { name: 'onChange', type: '(key: string, value: ControlPanelValue) => void', desc: { zh: '任一 toggle / range / select / segmented / color / number 变化时回调，值类型为 boolean | number | string', en: 'Called when any toggle / range / select / segmented / color / number changes; the value is boolean | number | string' } },
      { name: 'onReset', type: '() => void', desc: { zh: '重置后回调，用于同步外部状态或受控值', en: 'Fired after reset so external state or controlled values can follow' } },
      { name: 'storageKey', type: 'string', desc: { zh: '传入后才持久化，属于创建期选项；不传时面板之间互不影响', en: 'Only persists when provided; a creation-time option. Without it panels never share state' } },
      { name: 'title', type: 'string', desc: { zh: '面板头部标题，不传则没有头部', en: 'Panel header title; omitted means no header' } },
      { name: 'resetLabel', type: 'string', default: 'locale.controlPanel.reset', desc: { zh: '页脚重置按钮文案', en: 'Footer reset button text' } },
      { name: 'mode', type: "'inline' | 'popover' | 'drawer'", default: "'inline'", desc: { zh: '展示形态：静态面板、浮层或抽屉；popover 复用 Popover 定位与 useDismiss 关闭', en: 'Display mode: inline panel, popover or drawer; popover reuses Popover positioning and useDismiss' } },
      { name: 'trigger', type: 'JSX.Element', desc: { zh: '浮层 / 抽屉模式下触发按钮的内容，默认取 locale.controlPanel.title', en: 'Trigger content in popover/drawer modes, defaulting to locale.controlPanel.title' } },
      { name: 'drawerOnMobile', type: 'boolean', default: 'true', desc: { zh: 'popover 在窄屏是否自动切换为抽屉', en: 'Whether popover switches to a drawer on narrow screens' } },
      { name: 'mobileBreakpoint', type: 'number', default: '640', desc: { zh: '窄屏断点（px），仅 popover 模式生效', en: 'Narrow-screen breakpoint in pixels, only used by popover mode' } },
      { name: 'class', type: 'string', desc: { zh: '根节点类名', en: 'Root class name' } },
    ],
  },
]
