import { For, Show, createSignal } from 'solid-js'
import {
  AutoImage,
  Badge,
  Button,
  ChipGroup,
  CodeBlock,
  escapeCodeHtml,
  EWImage,
  Icon,
  IconText,
  InputField,
  Kbd,
  Link,
  Markdown,
  Paragraph,
  StatusBadge,
  Text,
  ThemeSwitcher,
  Title,
  Tooltip,
  useThemeSwitcher,
  registerIcon,
  brandIconPaths,
  iconPaths,
  illustrationPaths,
  picturePaths,
  type BadgeTone,
  type ChipOption,
  type CodeHighlighter,
  type IconName,
  type IllustrationName,
  type PictureName,
} from 'ew-solid-ui'
import type { DocEntry } from '../types'
import { useDocLang, useDocT } from '../demo-i18n'

/* ---------------- Button ---------------- */

function ButtonIconDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button variant="primary">
          <Icon name="plus" size="sm" />
          {t('New', '新建')}
        </Button>
        <Button>
          <Icon name="download" size="sm" />
          {t('Export', '导出')}
        </Button>
        <Button variant="danger">
          <Icon name="trash" size="sm" />
          {t('Delete', '删除')}
        </Button>
        <Button variant="ghost" aria-label={t('Search', '搜索')}>
          <Icon name="search" size="sm" />
        </Button>
      </div>
      <div class="doc-row">
        <Button variant="primary" disabled>
          {t('Saving', '保存中')}
        </Button>
        <Button variant="link">{t('View details', '查看详情')}</Button>
      </div>
    </div>
  )
}

function ButtonBlockDemo() {
  const t = useDocT()
  return (
    <div class="doc-col" style={{ 'max-width': '320px' }}>
      <Button variant="primary" block>
        {t('Sign in', '登录')}
      </Button>
      <Button block>
        <Icon name="link" size="sm" />
        {t('Continue with a third-party account', '使用第三方账号登录')}
      </Button>
      <Button variant="ghost" block disabled>
        {t('Guest mode (unavailable)', '游客模式（不可用）')}
      </Button>
    </div>
  )
}

function ButtonDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button>{t('Default', '默认')}</Button>
        <Button variant="primary">{t('Primary', '主要')}</Button>
        <Button variant="danger">{t('Danger', '危险')}</Button>
        <Button variant="ghost">{t('Ghost', '幽灵')}</Button>
        <Button variant="link">{t('Link', '链接')}</Button>
        <Button variant="text">{t('Text', '文本')}</Button>
        <Button disabled>{t('Disabled', '禁用')}</Button>
      </div>
      <div class="doc-row">
        <Button size="sm" variant="primary">
          {t('Small', '小号')}
        </Button>
        <Button variant="primary">{t('Medium', '中号')}</Button>
        <Button size="lg" variant="primary">
          {t('Large', '大号')}
        </Button>
        <Button href="https://www.eveningwater.com" target="_blank" variant="ghost">
          {t('External link', '外链')}
        </Button>
      </div>
    </div>
  )
}

function ButtonPlainDemo() {
  const t = useDocT()
  const [active, setActive] = createSignal('week')
  const options = () => [
    { value: 'day', label: t('Day', '日') },
    { value: 'week', label: t('Week', '周') },
    { value: 'month', label: t('Month', '月') },
  ]

  return (
    <div class="doc-col">
      <div class="doc-row">
        <For each={options()}>
          {option => (
            <Button
              variant="plain"
              class={`doc-plain-btn${active() === option.value ? ' doc-plain-btn--active' : ''}`}
              onClick={() => setActive(option.value)}
            >
              {option.label}
            </Button>
          )}
        </For>
      </div>
      <div class="doc-note">
        {t(
          'Non-plain buttons render as span.ew-btn-host (display: contents) around the button, so child selectors such as .toolbar > button no longer match; use .toolbar .ew-btn instead, or plain to keep your own classes.',
          '非 plain 按钮渲染为 span.ew-btn-host（display: contents）包住按钮，`.toolbar > button` 这类子代选择器不再命中；请改用 `.toolbar .ew-btn`，或直接用 plain 让业务类接管外观。',
        )}
      </div>
    </div>
  )
}

function ButtonScopedThemeDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button variant="primary">{t('Default accent', '默认主题色')}</Button>
      </div>
      <div
        class="doc-row"
        style={{
          '--ew-accent': '#0055ff',
          '--ew-accent-soft': 'rgba(0, 85, 255, 0.16)',
        }}
      >
        <Button variant="primary">{t('Scoped --ew-accent', '局部覆盖 --ew-accent')}</Button>
        <Button>{t('Plain button follows', '普通按钮同步')}</Button>
      </div>
    </div>
  )
}

/* ---------------- Button shapes ---------------- */

function ButtonShapeDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button shape="circle" iconOnly aria-label={t('Add', '新增')}>
          <Icon name="plus" size="sm" />
        </Button>
        <Button shape="circle" iconOnly size="sm" variant="ghost" aria-label={t('Search', '搜索')}>
          <Icon name="search" size="sm" />
        </Button>
        <Button shape="circle" iconOnly size="lg" variant="primary" aria-label={t('Download', '下载')}>
          <Icon name="download" size="sm" />
        </Button>
        <Button variant="plain" shape="circle" size="lg" aria-label={t('Close', '关闭')}>
          <Icon name="close" size="sm" />
        </Button>
      </div>
      <div class="doc-note">
        {t(
          'shape="circle" pairs with iconOnly for round icon buttons; plain + shape keeps custom styling and picks up the size token.',
          'shape="circle" 搭配 iconOnly 得到圆形图标按钮；plain + shape 保留自定义样式并自动补上尺寸令牌。',
        )}
      </div>
    </div>
  )
}

/* ---------------- Button loading ---------------- */

function ButtonLoadingDemo() {
  const t = useDocT()
  const [saving, setSaving] = createSignal(false)

  const save = () => {
    setSaving(true)
    setTimeout(() => setSaving(false), 1200)
  }

  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button variant="primary" loading>
          {t('Submitting', '提交中')}
        </Button>
        <Button loading>{t('Saving', '保存中')}</Button>
        <Button variant="ghost" loading>
          <Icon name="refresh" size="sm" />
          {t('Syncing', '同步中')}
        </Button>
      </div>
      <div class="doc-row">
        <Button variant="primary" loading={saving()} onClick={save}>
          {saving() ? t('Saving…', '保存中…') : t('Click to save', '点击保存')}
        </Button>
        <span class="doc-note">
          {t(
            'While loading the button blocks clicks but keeps its variant colors instead of turning grey.',
            'loading 期间按钮拦住点击，但保留变体配色，不会变成禁用态的灰色。',
          )}
        </span>
      </div>
    </div>
  )
}

/* ---------------- Icon ---------------- */

/** progress-ring 是 100 网格的图形原语，供 Progress 内部使用，不列入图标总览 */
const INTERNAL_ICONS = ['progress-ring']

const ICON_NAMES = [
  ...Object.keys(iconPaths).filter(name => !INTERNAL_ICONS.includes(name)),
  ...Object.keys(brandIconPaths),
] as IconName[]

/** 0.0.5 新增的图标：图标墙上打版本角标，新增图标时同步维护 */
const ICONS_ADDED_IN_005 = new Set<string>([
  'dashboard',
  'chart-pie',
  'trending-up',
  'trending-down',
  'activity',
  'table',
  'users',
  'user-plus',
  'building',
  'briefcase',
  'log-in',
  'log-out',
  'key',
  'credit-card',
  'wallet',
  'money',
  'shopping-cart',
  'package',
  'truck',
  'receipt',
  'gift',
  'phone',
  'mobile',
  'printer',
  'wifi',
  'server',
  'save',
  'share',
  'undo',
  'redo',
  'history',
  'archive',
  'inbox',
  'clipboard',
  'qr-code',
  'play',
  'pause',
  'volume-x',
  'help',
  'dots-vertical',
  // 品牌图标同样是 0.0.5 新增
  'github',
  'gitee',
  'gitcode',
])

function IconDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-note">
        {t(
          'Badge 0.0.5 marks icons added in that release; illustrations (0.0.7) and multi-color pictures (0.0.9) are listed in the demos below.',
          '带 0.0.5 角标的是 0.0.5 新增图标；插画（0.0.7）与多色插画（0.0.9）见下方示例。',
        )}
      </div>
      <div class="doc-icon-grid">
        <For each={ICON_NAMES}>
          {name => (
            <div class="doc-icon-cell" classList={{ 'doc-icon-cell--new': ICONS_ADDED_IN_005.has(name) }}>
              <Icon name={name} size="lg" />
              <span>{name}</span>
              <Show when={ICONS_ADDED_IN_005.has(name)}>
                <span class="doc-icon-cell__badge" title={t('Added in 0.0.5', '0.0.5 新增')}>
                  0.0.5
                </span>
              </Show>
            </div>
          )}
        </For>
      </div>
      <div class="doc-row">
        <Icon name="success" size="sm" />
        <Icon name="warning" size="md" color="var(--ew-warn)" />
        <Icon name="info" size="lg" color="var(--ew-accent)" />
        <Icon name="loading" size="md" spin />
      </div>
    </div>
  )
}

const ICON_SIZES = ['xs', 'sm', 'md', 'lg'] as const

function IconSizeColorDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row" style={{ gap: '18px' }}>
        <For each={ICON_SIZES}>
          {size => (
            <div class="doc-col" style={{ gap: '6px', 'align-items': 'center' }}>
              <Icon name="spark" size={size} />
              <span class="doc-note">{size}</span>
            </div>
          )}
        </For>
        <div class="doc-col" style={{ gap: '6px', 'align-items': 'center' }}>
          <Icon name="spark" size={32} />
          <span class="doc-note">32</span>
        </div>
      </div>
      <div class="doc-row" style={{ gap: '16px' }}>
        <Icon name="success" size="lg" color="var(--ew-ok)" />
        <Icon name="warning" size="lg" color="var(--ew-warn)" />
        <Icon name="error" size="lg" color="var(--ew-danger)" />
        <Icon name="info" size="lg" color="var(--ew-accent)" />
      </div>
      <div class="doc-note">
        {t(
          'size accepts the xs / sm / md / lg presets or a pixel number; color inherits currentColor by default.',
          'size 支持 xs / sm / md / lg 预设与数字像素，color 缺省继承 currentColor。',
        )}
      </div>
    </div>
  )
}

function IconSpinA11yDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Icon name="loading" spin ariaLabel={t('Loading', '加载中')} />
        <Icon name="refresh" spin color="var(--ew-accent)" ariaLabel={t('Refreshing', '刷新中')} />
        <Icon name="loading" size="lg" spin />
      </div>
      <div class="doc-row">
        <Icon name="user" ariaLabel={t('User avatar', '用户头像')} />
        <Icon name="chevron-right" strokeWidth={2.5} ariaLabel={t('Expand', '展开')} />
        <Icon name="close" size="sm" />
      </div>
      <div class="doc-note">
        {t(
          'spin rotates the icon at a constant speed; ariaLabel becomes the accessible name, without it the icon is hidden from screen readers.',
          'spin 让图标匀速旋转；传 ariaLabel 会作为可访问名称，不传时对读屏隐藏。',
        )}
      </div>
    </div>
  )
}

function IconIllustrationDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-illustration-row">
        <For each={Object.keys(illustrationPaths) as IllustrationName[]}>
          {name => (
            <div class="doc-illustration">
              <Icon name={name} viewBox="0 0 960 260" style={{ height: '56px', width: 'auto' }} />
              <div class="doc-illustration__meta">
                <span class="doc-illustration__badge">0.0.7</span>
                <code>{name}</code>
              </div>
            </div>
          )}
        </For>
      </div>
      <div class="doc-note">
        {t(
          'Illustrations added in 0.0.7 are wide multi-shape graphics with their own viewBox; they live in illustrationPaths and are not part of the 24×24 icon set.',
          '0.0.7 新增的插画是宽幅多图形，使用独立 viewBox，存放在 illustrationPaths 中，不计入 24×24 图标名。',
        )}
      </div>
    </div>
  )
}

function IconPictureDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row" style={{ gap: '28px', 'align-items': 'flex-end' }}>
        <For each={Object.keys(picturePaths) as PictureName[]}>
          {name => (
            <div class="doc-col" style={{ gap: '6px', 'align-items': 'center' }}>
              <Icon name={name} ariaLabel={t('Drop to upload', '拖拽上传')} />
              <code class="doc-note">{name}</code>
            </div>
          )}
        </For>
        <div class="doc-col" style={{ gap: '6px', 'align-items': 'center' }}>
          <Icon name="upload-picture" size={120} ariaLabel={t('Drop to upload', '拖拽上传')} />
          <code class="doc-note">size=120</code>
        </div>
      </div>
      <div class="doc-note">
        {t(
          'Pictures added in 0.0.9 carry their own fill / stroke / transform per node and their own viewBox plus default size; the root never tints them, so the palette stays identical across themes.',
          '0.0.9 新增的多色插画由每个节点自带 fill / stroke / transform，并有独立的 viewBox 与默认尺寸；根节点不参与着色，各主题下配色保持一致。',
        )}
      </div>
    </div>
  )
}

function IconCustomDemo() {
  const t = useDocT()
  // 业务图标可直接传 paths，也可用 registerIcon 注册后按名字复用 / Product icons can pass paths directly or register a name for reuse
  registerIcon('bird-demo', [
    'M4 17c4-8 8-8 12 0',
    { tag: 'circle', cx: 16, cy: 8, r: 2 },
  ])
  return (
    <div class="doc-col">
      <div class="doc-row" style={{ gap: '24px', 'align-items': 'center' }}>
        <Icon paths={['M3 12c3-5 15-5 18 0', 'M8 12h.01', 'M16 12h.01']} size="lg" ariaLabel="feather" />
        <Icon name="bird-demo" size="lg" ariaLabel="bird" />
        <Icon name="bird-demo" size={40} color="var(--ew-accent)" ariaLabel="bird accent" />
      </div>
      <div class="doc-note">
        {t(
          'paths renders custom nodes directly (strings or tagged shapes); registerIcon(name, paths) makes the same paths reusable by name.',
          'paths 直接渲染自定义节点（路径字符串或带 tag 的形状）；registerIcon(name, paths) 可让同一组路径按名字复用。',
        )}
      </div>
    </div>
  )
}

/* ---------------- Chip ---------------- */

const chipOptions = (t: (en: string, zh: string) => string): ChipOption[] => [
  { value: 'all', label: t('All', '全部'), count: 42 },
  { value: 'poem', label: t('Poems', '诗词'), count: 18 },
  { value: 'essay', label: t('Essays', '散文'), count: 15 },
  { value: 'draft', label: t('Drafts', '草稿'), count: 0, disabled: true },
]

function ChipDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal('all')
  return (
    <div class="doc-col">
      <ChipGroup options={chipOptions(t)} value={value()} onChange={setValue} />
      <ChipGroup options={chipOptions(t)} value="poem" onChange={() => {}} size="sm" />
    </div>
  )
}

function ChipAllowEmptyDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal('poem')
  return (
    <div class="doc-col">
      <ChipGroup options={chipOptions(t)} value={value()} onChange={setValue} allowEmpty />
      <div class="doc-note">
        {t('Selected: ', '当前选中：')}
        {value() || t('(none)', '（未选中）')}
        {t('; click the active chip again to clear it.', '；再次点击已选中项即可取消。')}
      </div>
    </div>
  )
}

const chipTags = (t: (en: string, zh: string) => string): ChipOption[] => [
  { value: 'all', label: t('All', '全部') },
  { value: 'tech', label: t('Tech', '技术') },
  { value: 'design', label: t('Design', '设计') },
  { value: 'ops', label: t('Ops', '运维') },
]

function ChipSizeDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal('all')
  return (
    <div class="doc-col">
      <div class="doc-col" style={{ gap: '6px' }}>
        <span class="doc-note">{t('md (default)', 'md（默认）')}</span>
        <ChipGroup options={chipTags(t)} value={value()} onChange={setValue} />
      </div>
      <div class="doc-col" style={{ gap: '6px' }}>
        <span class="doc-note">{t('sm (compact)', 'sm（紧凑）')}</span>
        <ChipGroup options={chipTags(t)} value={value()} onChange={setValue} size="sm" />
      </div>
      <div class="doc-note">
        {t(
          'Without count no counter badge is rendered; both groups share the same controlled value.',
          '不传 count 时不渲染计数角标，两组共享同一个受控 value。',
        )}
      </div>
    </div>
  )
}

/* ---------------- Badge ---------------- */

const TONES: BadgeTone[] = ['default', 'muted', 'primary', 'success', 'warning', 'danger']

function BadgeDemo() {
  return (
    <div class="doc-row">
      <For each={TONES}>{tone => <StatusBadge label={tone} tone={tone} />}</For>
    </div>
  )
}

function BadgeChildrenDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row">
        <StatusBadge tone="success">
          <span class="doc-row" style={{ gap: '4px' }}>
            <Icon name="check" size="xs" />
            {t('Approved', '已通过')}
          </span>
        </StatusBadge>
        <StatusBadge tone="warning">
          <span class="doc-row" style={{ gap: '4px' }}>
            <Icon name="clock" size="xs" />
            {t('In review', '审核中')}
          </span>
        </StatusBadge>
        <StatusBadge tone="danger">
          <span class="doc-row" style={{ gap: '4px' }}>
            <Icon name="close" size="xs" />
            {t('Rejected', '已驳回')}
          </span>
        </StatusBadge>
      </div>
      <div class="doc-note">
        {t(
          'Without label you can pass arbitrary JSX as children, e.g. an Icon inside the badge.',
          '不传 label 时可用 children 传任意 JSX，例如在徽章里放 Icon。',
        )}
      </div>
    </div>
  )
}

const articleRows = (
  t: (en: string, zh: string) => string,
): { name: string; label: string; tone: BadgeTone }[] => [
  {
    name: t('Homepage redesign', '首页改版方案'),
    label: t('Published', '已发布'),
    tone: 'success',
  },
  {
    name: t('Editor shortcuts guide', '编辑器快捷键说明'),
    label: t('In review', '审核中'),
    tone: 'warning',
  },
  {
    name: t('Legacy migration guide', '旧版迁移指南'),
    label: t('Offline', '已下线'),
    tone: 'muted',
  },
  { name: t('Untitled draft', '未命名草稿'), label: t('Draft', '草稿'), tone: 'default' },
]

function BadgeListDemo() {
  const t = useDocT()
  return (
    <div class="doc-col" style={{ 'max-width': '420px' }}>
      <For each={articleRows(t)}>
        {row => (
          <div class="doc-row" style={{ 'justify-content': 'space-between' }}>
            <Text ellipsis>{row.name}</Text>
            <StatusBadge label={row.label} tone={row.tone} />
          </div>
        )}
      </For>
      <div class="doc-note">
        {t(
          'Badges express tone only; mapping business states to colors is up to the consumer.',
          '徽章只表达色调，具体业务状态与颜色的映射由使用方维护。',
        )}
      </div>
    </div>
  )
}

/* ---------------- Image ---------------- */

const SAMPLE_IMG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="160"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9a5b33"/><stop offset="1" stop-color="#2d8f73"/></linearGradient></defs><rect width="240" height="160" fill="url(#g)"/></svg>',
  )

const galleryImage = (from: string, to: string) =>
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="640" height="420" fill="url(#g)"/></svg>`,
  )

const GALLERY = [
  galleryImage('#9a5b33', '#2d8f73'),
  galleryImage('#3b5b9a', '#8f2d6b'),
  galleryImage('#b4802d', '#2d7f8f'),
]

function ImageDemo() {
  const t = useDocT()
  return (
    <div class="doc-row">
      <EWImage
        src={SAMPLE_IMG}
        alt={t('Sample image', '示例图')}
        width={160}
        height={100}
        radius="8px"
      />
      <EWImage width={160} height={100} />
      <EWImage src="https://invalid.example.com/missing.png" width={160} height={100} />
      <EWImage
        src={GALLERY[1]}
        alt={t('Gallery', '画廊')}
        width={160}
        height={100}
        previewImgs={GALLERY}
        previewIndex={1}
      />
    </div>
  )
}

const FIT_MODES = ['cover', 'contain', 'fill', 'none', 'scale-down'] as const

function ImageFitDemo() {
  return (
    <div class="doc-grid">
      <For each={FIT_MODES}>
        {fit => (
          <div class="doc-col" style={{ gap: '6px' }}>
            <EWImage
              src={GALLERY[0]}
              alt={fit}
              width={160}
              height={100}
              fit={fit}
              radius="8px"
              preview={false}
            />
            <span class="doc-note">fit: {fit}</span>
          </div>
        )}
      </For>
    </div>
  )
}

function ImageStateDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row">
        <div class="doc-col" style={{ gap: '6px' }}>
          <EWImage
            src="/missing-cover.png"
            fallback={SAMPLE_IMG}
            width={160}
            height={100}
            radius="8px"
            alt={t('Fallback image', '失败兜底')}
          />
          <span class="doc-note">{t('Load failed → fallback', '加载失败 → fallback')}</span>
        </div>
        <div class="doc-col" style={{ gap: '6px' }}>
          <EWImage
            width={160}
            height={100}
            placeholderText={t('No cover', '暂无封面')}
          />
          <span class="doc-note">{t('No src → placeholder', '无 src → 占位')}</span>
        </div>
        <div class="doc-col" style={{ gap: '6px' }}>
          <EWImage
            src={SAMPLE_IMG}
            width={160}
            height={100}
            radius="8px"
            preview={false}
            alt={t('Preview disabled', '关闭预览')}
          />
          <span class="doc-note">preview: false</span>
        </div>
        <div class="doc-col" style={{ gap: '6px' }}>
          <EWImage
            src={GALLERY[2]}
            width={160}
            height={100}
            radius="8px"
            previewImgs={GALLERY}
            alt={t('Gallery', '画廊')}
          />
          <span class="doc-note">{t('previewImgs gallery', 'previewImgs 画廊')}</span>
        </div>
      </div>
      <div class="doc-note">
        {t(
          'Click an image with preview enabled to open the viewer; in gallery mode you can switch back and forth and jump via thumbnails.',
          '点击带预览的图片可打开大图，画廊模式下还能左右切换与缩略图跳转。',
        )}
      </div>
    </div>
  )
}

/* ---------------- AutoImage ---------------- */

/** 真实长图，便于看清裁剪效果 */
const LONG_IMG = 'https://www.eveningwater.com/docs/assets/docs/css-world/images/1/1.png'

function AutoImageDemo() {
  const t = useDocT()
  return (
    <div class="doc-col" style={{ 'max-width': '520px' }}>
      <AutoImage src={LONG_IMG} scale={16 / 9} alt={t('Long image', '长图')} />
      <AutoImage src={LONG_IMG} scale={2} alt={t('Long image (square-ish crop)', '长图（方形裁剪）')} />
    </div>
  )
}

const AUTO_SCALES = [
  { scale: 4 / 3, label: '4 : 3' },
  { scale: 1, label: '1 : 1' },
  { scale: 21 / 9, label: '21 : 9' },
]

function AutoImageScaleDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-grid">
        <For each={AUTO_SCALES}>
          {item => (
            <div class="doc-col" style={{ gap: '6px' }}>
              <AutoImage
                src={LONG_IMG}
                scale={item.scale}
                alt={`${item.label} ${t('crop', '裁剪')}`}
              />
              <span class="doc-note">scale: {item.label}</span>
            </div>
          )}
        </For>
      </div>
      <div class="doc-note">
        {t(
          'scale is an aspect ratio, not a zoom factor — larger values crop a flatter region.',
          'scale 是宽高比而不是缩放倍数，数值越大裁剪出来的区域越扁。',
        )}
      </div>
    </div>
  )
}

function AutoImagePanDemo() {
  const t = useDocT()
  return (
    <div class="doc-col" style={{ 'max-width': '520px' }}>
      <AutoImage src={LONG_IMG} scale={2} alt={t('Hover to pan', '悬停平移查看')} />
      <div class="doc-note">
        {t(
          'Move the cursor to switch the visible slice; the bottom bar shows the current vertical position.',
          '移动光标切换可见区域，底部进度条反映当前纵向位置。',
        )}
      </div>
    </div>
  )
}


/* ---------------- Tooltip ---------------- */

function TooltipDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Tooltip content={t('Top tooltip', '上方提示')}>
          <Button>{t('Top', '上')}</Button>
        </Tooltip>
        <Tooltip content={t('Right tooltip', '右侧提示')} placement="right">
          <Button>{t('Right', '右')}</Button>
        </Tooltip>
        <Tooltip
          content={t('Bottom tooltip, wraps to a second line', '下方提示，换行看看效果')}
          placement="bottom"
        >
          <Button>{t('Bottom', '下')}</Button>
        </Tooltip>
        <Tooltip content={t('Left tooltip', '左侧提示')} placement="left" effect="dark">
          <Button>{t('Left', '左')}</Button>
        </Tooltip>
        <Tooltip content={t('Click to trigger', '点击触发')} trigger="click">
          <Button variant="ghost">{t('Click', '点击')}</Button>
        </Tooltip>
        <Tooltip
          content={
            <span class="doc-row" style={{ gap: '6px' }}>
              <Icon name="info" size="sm" />
              {t('Supports JSX content', '支持 JSX 内容')}
            </span>
          }
        >
          <Button variant="ghost">{t('JSX content', 'JSX 内容')}</Button>
        </Tooltip>
        <Tooltip content={t('Disabled', '已禁用')} disabled>
          <Button variant="ghost">{t('Disabled', '禁用')}</Button>
        </Tooltip>
        <Tooltip content={t('Fly off', '飞走')} kbd="F">
          <Button variant="ghost">{t('Shortcut', '快捷键')}</Button>
        </Tooltip>
      </div>
      <div class="doc-note">
        {t(
          'hover / click / focus / contextmenu triggers with automatic flipping and positioning.',
          '支持 hover / click / focus / contextmenu 触发，自动翻转定位。',
        )}
      </div>
    </div>
  )
}

function TooltipDelayDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Tooltip content={t('Appears instantly', '立即出现')} showAfter={0}>
          <Button>{t('No delay', '无延迟')}</Button>
        </Tooltip>
        <Tooltip
          content={t('Appears after a 500ms hover', '停留 500ms 后出现')}
          showAfter={500}
          hideAfter={200}
        >
          <Button>{t('500ms delay', '延迟 500ms')}</Button>
        </Tooltip>
        <Tooltip
          content={t('Dark popper without an arrow', '深色浮层，不带箭头')}
          effect="dark"
          showArrow={false}
        >
          <Button variant="ghost">{t('No arrow', '无箭头')}</Button>
        </Tooltip>
        <Tooltip content={t('16px gap from the trigger', '与触发元素间距 16px')} offset={16}>
          <Button variant="ghost">offset</Button>
        </Tooltip>
        <Tooltip content={t('Appears on focus', '聚焦时出现')} trigger="focus">
          <div style={{ width: '180px' }}>
            <InputField placeholder={t('Focus me', '聚焦我')} />
          </div>
        </Tooltip>
      </div>
      <div class="doc-note">
        {t(
          'showAfter / hideAfter control hover delays and offset adjusts the gap between the popper and the trigger; trigger="focus" works on any focusable child such as an input.',
          'showAfter / hideAfter 控制悬停延迟，offset 调整浮层与触发元素的间距；trigger="focus" 对输入框等任意可聚焦子元素都生效。',
        )}
      </div>
    </div>
  )
}

function TooltipControlledDemo() {
  const t = useDocT()
  const [open, setOpen] = createSignal(false)
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Tooltip
          content={t('Controlled tooltip', '受控显示的提示')}
          trigger="click"
          visible={open()}
          onVisibleChange={setOpen}
        >
          <Button>{t('Click to trigger', '点击触发')}</Button>
        </Tooltip>
        <Button variant="ghost" onClick={() => setOpen(true)}>
          {t('Expand tooltip', '展开提示')}
        </Button>
        <Button variant="ghost" onClick={() => setOpen(false)}>
          {t('Collapse tooltip', '收起提示')}
        </Button>
        <StatusBadge label={open() ? 'open' : 'closed'} tone={open() ? 'success' : 'muted'} />
      </div>
      <div class="doc-note">
        {t(
          'Passing visible makes it controlled: interaction is only reported through onVisibleChange and the consumer owns the state. Keep expand and collapse as separate actions, because clicking outside already emits false before your own click handler runs.',
          '传入 visible 后进入受控模式，交互只通过 onVisibleChange 通知，显示状态由使用方维护。展开与收起请拆成两个动作：点击浮层外部时厂商会先回调 false，再执行你自己的点击逻辑，用取反会互相抵消。',
        )}
      </div>
    </div>
  )
}

function TooltipOptionsDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Tooltip
          content={t(
            'This popper is capped at 200px through options.popperStyle, so the sentence wraps.',
            '这个浮层通过 options.popperStyle 限制到 200px，所以文案会换行。',
          )}
          options={{ appendTo: 'body', popperStyle: { maxWidth: '200px', padding: '10px 14px' } }}
        >
          <Button variant="ghost">{t('Custom popper style', '自定义浮层样式')}</Button>
        </Tooltip>
        <Tooltip
          content={t(
            'Closes itself 1.5s after opening through options.autoClose',
            '通过 options.autoClose 在打开 1.5 秒后自动关闭',
          )}
          trigger="click"
          options={{ autoClose: 1500 }}
        >
          <Button variant="ghost">{t('Auto close in 1.5s', '1.5 秒自动关闭')}</Button>
        </Tooltip>
      </div>
      <div class="doc-note">
        {t(
          'options is forwarded to @ew-color-picker/tooltip, so popperStyle / appendTo / triggerKeys / arrowOffset / autoClose / fallbackPlacements / ariaLabel and friends all work; target, prefix and content stay owned by this component.',
          'options 原样透传给 @ew-color-picker/tooltip：popperStyle / appendTo / triggerKeys / arrowOffset / autoClose / fallbackPlacements / ariaLabel 等都能用；target、prefix 与 content 仍由本组件接管。',
        )}
      </div>
    </div>
  )
}

/* ---------------- CodeBlock ---------------- */

const FOLD_SNIPPET = `import { createSignal } from 'solid-js'
import { Button, CodeBlock } from 'ew-solid-ui'

export function Playground() {
  const [code, setCode] = createSignal('<Button variant="primary">Save</Button>')
  const [language, setLanguage] = createSignal('tsx')

  const reset = () => {
    setCode('<Button variant="primary">Save</Button>')
    setLanguage('tsx')
  }

  return (
    <div class="playground">
      <Button size="sm" onClick={reset}>
        Reset
      </Button>
      <CodeBlock code={code()} language={language()} collapsible maxHeight={200} />
    </div>
  )
}`

function CodeBlockCollapsibleDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <CodeBlock
        language="ts"
        title={t('Collapsible code', '折叠代码')}
        code={FOLD_SNIPPET}
        collapsible
        maxHeight={150}
      />
      <div class="doc-note">
        {t(
          'collapsible enables the fold toggle, maxHeight sets the collapsed height and defaultExpanded controls the initial state.',
          'collapsible 打开后可折叠，maxHeight 决定收起时的高度，defaultExpanded 控制初始展开状态。',
        )}
      </div>
    </div>
  )
}

function CodeBlockBatchDemo() {
  const t = useDocT()
  // 每个代码块各自独立，只有顶部按钮才批量写入
  // Each block keeps its own state; only the header button writes all of them
  const [openMap, setOpenMap] = createSignal<Record<number, boolean>>({})
  const snippets = [
    { en: 'First block', zh: '第一段', code: FOLD_SNIPPET },
    { en: 'Second block', zh: '第二段', code: FOLD_SNIPPET },
  ]
  const allOpen = () => snippets.every((_, index) => openMap()[index] === true)
  const toggleAll = () => {
    const next = !allOpen()
    setOpenMap(Object.fromEntries(snippets.map((_, index) => [index, next])))
  }
  return (
    <div class="doc-col">
      <div class="doc-row" style={{ 'justify-content': 'flex-end' }}>
        <Button
          size="sm"
          variant="ghost"
          aria-expanded={allOpen()}
          onClick={toggleAll}
        >
          <Icon name={allOpen() ? 'chevron-up' : 'chevron-down'} size="sm" />
          {allOpen() ? t('Collapse all', '全部收起') : t('Expand all', '全部展开')}
        </Button>
      </div>
      <For each={snippets}>
        {(item, index) => (
          <CodeBlock
            language="ts"
            title={t(item.en, item.zh)}
            code={item.code}
            collapsible
            open={openMap()[index()] === true}
            onOpenChange={value =>
              setOpenMap(map => ({ ...map, [index()]: value }))
            }
          />
        )}
      </For>
      <div class="doc-note">
        {t(
          'Each block keeps its own open state, so its own toggle only affects itself; the button above writes every index at once to expand or collapse all of them.',
          '每个代码块各自维护展开状态，单独点自己的「展开代码」只影响自己；上方按钮一次性写入所有索引，才会全部展开或收起。',
        )}
      </div>
    </div>
  )
}

function CodeBlockHideDemo() {
  const t = useDocT()
  const [visible, setVisible] = createSignal(true)
  return (
    <div class="doc-col">
      <div class="doc-row" style={{ 'justify-content': 'flex-end' }}>
        <Button
          size="sm"
          variant="ghost"
          aria-pressed={!visible()}
          onClick={() => setVisible(value => !value)}
        >
          <Icon name={visible() ? 'eye-off' : 'code'} size="sm" />
          {visible() ? t('Hide code', '隐藏代码') : t('Show code', '显示代码')}
        </Button>
      </div>
      <div class="doc-preview">
        <div class="doc-preview__label">{t('Preview', '示例')}</div>
        <Button variant="primary" size="sm">
          {t('Save', '保存')}
        </Button>
      </div>
      <Show when={visible()}>
        <CodeBlock
          language="tsx"
          title="TSX"
          code={`import { Button } from 'ew-solid-ui'

<Button variant="primary" size="sm">Save</Button>`}
        />
      </Show>
      <Show when={!visible()}>
        <div class="doc-note">
          {t(
            'The code block is unmounted, not just collapsed — header, copy button and toggle all disappear with no empty placeholder left behind. This is how the Hide code button in the docs header works.',
            '代码块是整个卸载而不是折叠，连头部、复制按钮一起消失，不会留下空白占位；文档站标题右侧的「隐藏代码」就是这个做法。',
          )}
        </div>
      </Show>
    </div>
  )
}

function CodeBlockLanguageDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <CodeBlock
        language="bash"
        title={t('Install', '安装')}
        copyable={false}
        code="pnpm add ew-solid-ui"
      />
      <CodeBlock
        language="json"
        title={t('Theme config', '主题配置')}
        code={'{\n  "accent": "#9a5b33",\n  "radius": "8px"\n}'}
      />
      <CodeBlock language="css" title="CSS" code={'.ew-card {\n  border-radius: 8px;\n}'} />
      <CodeBlock
        title={t('Auto detected', '自动检测')}
        copyable={false}
        code={'const answer = 42\nconsole.log(answer)'}
      />
      <CodeBlock
        language="unknown-lang"
        title={t('Unregistered language', '未注册语言')}
        code={'<custom-widget ratio="4 / 3" />'}
        wrap
      />
      <div class="doc-note">
        {t(
          'Omit language to let the built-in highlighter detect it. Unknown languages render as plain text; switch to highlight.js or Prism with setDefaultCodeHighlighter, or pass a highlighter to one instance.',
          '省略 language 时由内置高亮器自动检测；未知语言按纯文本渲染。可以用 setDefaultCodeHighlighter 切换到 highlight.js 或 Prism，也可以只给单个实例传 highlighter。',
        )}
      </div>
    </div>
  )
}

const ENGINE_SNIPPET = `import { createSignal } from 'solid-js'
import { CodeBlock } from 'ew-solid-ui'

export function Snippet() {
  const [code] = createSignal('const answer = 42')
  return <CodeBlock code={code()} collapsible />
}`

/** 演示用轻量高亮器：只把关键字染成强调色，用来替换默认高亮器 / Demo-only lightweight highlighter that paints keywords with the accent token */
const miniHighlighter: CodeHighlighter = {
  id: 'mini',
  name: 'Mini',
  supports: () => true,
  highlight: (code, language) => ({
    html: escapeCodeHtml(code).replace(
      /\b(import|from|export|const|return|function|if|else)\b/g,
      '<span style="color: var(--ew-ok, #16a34a); font-weight: 600">$1</span>',
    ),
    language: language ?? 'tsx',
  }),
}

function CodeBlockEngineDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <CodeBlock
        language="tsx"
        title={t('Built-in (default)', '内置（默认）')}
        copyable={false}
        code={ENGINE_SNIPPET}
      />
      <CodeBlock
        language="tsx"
        title={t('Custom highlighter', '自定义高亮器')}
        copyable={false}
        highlighter={miniHighlighter}
        code={ENGINE_SNIPPET}
      />
      <div class="doc-note">
        {t(
          'Both blocks share the same source and language; only the highlighter differs. A highlighter only needs id / name / supports / highlight, so Prism or an in-house tokenizer can be plugged in without touching the component.',
          '两段代码、语言完全一样，只有高亮器不同。高亮器只需要 id / name / supports / highlight 四个成员，因此 Prism 或自研分词器都能直接接入，不用改组件。',
        )}
      </div>
    </div>
  )
}

/* ---------------- 导出 ---------------- */

function TypographyDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Title level={2}>{t('Heading level 2', '标题二号')}</Title>
      <Text>
        {t('Body text supports ', '默认正文，支持')}
        <Text strong>{t('bold', '加粗')}</Text>
        {', '}
        <Text type="secondary">{t('secondary color', '次要色')}</Text>
        {', '}
        <Text code>code</Text>
        {', '}
        <Text mark>{t('highlight', '高亮')}</Text>
        {', '}
        <Text delete>{t('strikethrough', '删除线')}</Text>
        {t('.', '。')}
      </Text>
      <Paragraph ellipsis={{ rows: 2 }}>
        {t(
          'This paragraph demonstrates multi-line ellipsis: the layout truncates by line count and appends an ellipsis, useful for card summaries and space-constrained list descriptions. ',
          '这是一段用于演示多行省略的段落：排版系统会按行数截断并显示省略号，适用于卡片摘要、列表描述等空间受限的场景。',
        )}
        {t(
          'More text is appended so the content exceeds two lines and triggers the truncation.',
          '继续补充一些文字，确保内容超过两行，从而触发省略效果。',
        )}
      </Paragraph>
      <div class="doc-row">
        <Text copyable>{t('Copyable text', '可复制的文本')}</Text>
        <Link href="#/zh/button">{t('Go to Button', '跳转到 Button')}</Link>
        <Link href="#/zh/card" underline={false}>
          {t('Link without underline', '无下划线链接')}
        </Link>
      </div>
    </div>
  )
}

const TYPO_TYPES = ['default', 'secondary', 'success', 'warning', 'danger'] as const
const TITLE_LEVELS = [3, 4, 5] as const

function TypographyLevelDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <For each={TITLE_LEVELS}>
        {level => <Title level={level}>{t(`Heading level ${level}`, `标题 ${level} 级`)}</Title>}
      </For>
      <div class="doc-row">
        <For each={TYPO_TYPES}>{type => <Text type={type}>{type}</Text>}</For>
      </div>
      <div class="doc-row">
        <Text strong>{t('Bold', '加粗')}</Text>
        <Text italic>{t('Italic', '斜体')}</Text>
        <Text underline>{t('Underline', '下划线')}</Text>
        <Text delete>{t('Strikethrough', '删除线')}</Text>
        <Text code>const a = 1</Text>
        <Text mark>{t('Highlight', '高亮')}</Text>
      </div>
      <div class="doc-note">
        {t(
          'Title level maps to h1 - h5, this demo shows levels 3 - 5; Text type picks the semantic color.',
          'Title 的 level 对应 h1 - h5，示例展示 3 - 5 级；Text 的 type 决定语义色。',
        )}
      </div>
    </div>
  )
}

function TypographyEllipsisDemo() {
  const t = useDocT()
  return (
    <div class="doc-col" style={{ 'max-width': '420px' }}>
      <Text ellipsis>
        {t(
          'Single-line ellipsis: this text is truncated with an ellipsis once it exceeds the container width.',
          '单行省略：这段文字超出容器宽度后会截断并补上省略号。',
        )}
      </Text>
      <Text ellipsis type="secondary">
        {t(
          'Secondary-colored text supports single-line ellipsis too, common in list titles and breadcrumbs.',
          '次要色文本同样支持单行省略，常用在列表标题、面包屑等空间受限的位置。',
        )}
      </Text>
      <Paragraph ellipsis={{ rows: 3 }}>
        {t(
          'Multi-line ellipsis: passing an object uses rows to control the line count, three here. More text follows to make the content long enough to trigger the three-line clamp. ',
          '多行省略：传对象形式时按 rows 控制行数，这里是三行。继续补充文字让内容足够长，从而触发三行截断的效果。',
        )}
        {t(
          'Even more text is added so the height exceeds three lines and the ellipsis shows at the end of the third line instead of the full text.',
          '再多写一些内容，确保高度超过三行，这样才能看到省略号出现在第三行末尾而不是被完整展示。',
        )}
      </Paragraph>
      <Text ellipsis={{ tooltip: true }} type="secondary">
        {t(
          'Hover to see the full text: with tooltip enabled the truncated label reveals itself in a Tooltip.',
          '悬停可看全文：开启 tooltip 后，被截断的文案会用 Tooltip 展示完整内容。',
        )}
      </Text>
      <div class="doc-row">
        <Text copyable>{t('Copyable text', '可复制的文本')}</Text>
        <Link href="#/zh/button">{t('Available link', '可用链接')}</Link>
        <Link href="#/zh/button" disabled>
          {t('Disabled link', '禁用链接')}
        </Link>
      </div>
      <div class="doc-note">
        {t(
          'ellipsis: true for a single line, an object for multiple lines; copyable only applies to plain text.',
          'ellipsis 传 true 为单行、传对象为多行；copyable 仅对纯文本内容生效。',
        )}
      </div>
    </div>
  )
}

function TypographyBareLinkDemo() {
  const t = useDocT()
  return (
    <div class="doc-row">
      <Link bare href="#/zh/card" class="doc-card-link">
        <div class="doc-card">
          <Text strong>{t('A whole card as a link', '整张卡片当链接')}</Text>
          <div class="doc-note" style={{ 'margin-top': '4px' }}>
            {t(
              'bare drops the Button display, padding and color, so the card keeps its own layout.',
              'bare 去掉 Button 的 display、padding 与 color，卡片布局不受影响。',
            )}
          </div>
        </div>
      </Link>
    </div>
  )
}

function TypographyInheritDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Text style={{ 'margin-right': '8px' }} aria-hidden="true">
          ▶
        </Text>
        <Text as="div" type="secondary">
          {t('Decorative glyph with aria-hidden; this line renders as a div.', '装饰性文字带 aria-hidden；这一行用 div 渲染。')}
        </Text>
      </div>
      <div
        style={{
          color: '#fff',
          'font-size': '20px',
          background: '#1b1f2a',
          padding: '12px 16px',
          'border-radius': '8px',
        }}
      >
        <Title level={3} inherit>
          {t('inherit follows the parent colour and font size', 'inherit 跟随父级颜色与字号')}
        </Title>
      </div>
      <div class="doc-note">
        {t(
          'Without inherit the heading keeps the theme ink and its own font size, which disappears on a dark cover.',
          '不传 inherit 时标题仍取主题墨色与自身字号，在深色封面上会看不见。',
        )}
      </div>
    </div>
  )
}

/* ---------------- Typography size ---------------- */

function TypographySizeDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Text size="lg">{t('lg: page-level emphasis', 'lg：页面级强调')}</Text>
      <Text size="md">{t('md: the base size, same as default', 'md：基准字号，与默认一致')}</Text>
      <Text size="sm" type="secondary">
        {t('sm: helper text and form labels', 'sm：辅助说明与表单标签')}
      </Text>
      <Text size="xs" type="secondary">
        {t('xs: captions and meta info', 'xs：说明文字与元信息')}
      </Text>
      <div class="doc-note">
        {t(
          'size uses the --ew-font-size-* tokens and mirrors Title level; inherit still wins over size.',
          'size 走 --ew-font-size-* 令牌，与 Title 的 level 对称；同时传 inherit 时仍然以父级为准。',
        )}
      </div>
    </div>
  )
}

/* ---------------- Typography icon ---------------- */

function TypographyIconDemo() {
  const t = useDocT()
  return (
    <div class="doc-col" style={{ 'max-width': '320px' }}>
      <Text icon={<Icon name="check" size="sm" />}>{t('Passed', '已通过')}</Text>
      <Text size="sm" type="secondary" icon={<Icon name="clock" size="xs" />}>
        {t('Updated 2 minutes ago', '2 分钟前更新')}
      </Text>
      <Title level={4} icon={<Icon name="bulb" size="sm" />}>
        {t('An icon inside a title', '标题里也能放图标')}
      </Title>
      <Text ellipsis icon={<Icon name="folder" size="sm" />}>
        {t(
          'A long label truncates while the icon stays put long enough to be clipped',
          '文案很长时会省略，图标不会被文字挤掉，这里故意写长一点看效果',
        )}
      </Text>
    </div>
  )
}

/* ---------------- IconText ---------------- */

function IconTextDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row">
        <IconText icon={<Icon name="check" size="sm" />} style={{ color: 'var(--ew-ok)' }}>
          {t('Passed', '已通过')}
        </IconText>
        <IconText
          icon={<Icon name="clock" size="sm" />}
          size="sm"
          style={{ color: 'var(--ew-muted)' }}
        >
          {t('Updated 2 minutes ago', '2 分钟前更新')}
        </IconText>
        <IconText icon={<Icon name="flame" size="sm" />} size="lg">
          {t('7-day streak', '连续点亮 7 天')}
        </IconText>
      </div>
      <div class="doc-row">
        <IconText as="p" gap={10} icon={<Icon name="bulb" size="sm" />}>
          {t('as changes the tag; gap controls the icon spacing', 'as 换渲染标签，gap 控制图标间距')}
        </IconText>
      </div>
      <div class="doc-row" style={{ 'max-width': '220px' }}>
        <IconText icon={<Icon name="folder" size="sm" />} ellipsis={{ tooltip: true }}>
          {t(
            'A very long folder name that truncates with a Tooltip',
            '一个很长会被截断、悬停看全文的目录名',
          )}
        </IconText>
      </div>
      <div class="doc-row">
        <IconText
          dot="ok"
          icon={<Icon name="check" size="sm" />}
          description={t('Synced 2 minutes ago', '2 分钟前同步')}
        >
          {t('Deployment', '部署状态')}
        </IconText>
        <IconText
          icon={<Icon name="folder" size="sm" />}
          trailing={<span>›</span>}
          description={t('12 files, updated today', '12 个文件，今天更新')}
        >
          {t('Design assets', '设计素材')}
        </IconText>
      </div>
      <div class="doc-note">
        {t(
          'IconText centres the icon and label in one line and hides the icon from screen readers, so Text and Title no longer need per-case flex styles.',
          'IconText 把图标与文字在一行内垂直居中，图标对读屏隐藏；Text / Title 里不必再逐个写 flex 与 gap。',
        )}
      </div>
    </div>
  )
}

/* ---------------- Markdown ---------------- */

/** 离线可用的示例图，避免文档站依赖外链 */
const MARKDOWN_IMAGE = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="320"><rect width="100%" height="100%" fill="#f3e6da"/><text x="50%" y="52%" text-anchor="middle" font-size="30" fill="#9a5b33">ew-solid-ui</text></svg>',
)}`

const MARKDOWN_SAMPLE = `# Markdown 渲染

支持 **加粗**、*斜体*、\`行内代码\` 与 [链接](https://github.com/ew-solid-ui/ew-solid-ui)。

> 引用块：每种节点的渲染都可以替换。

- 列表项一
- 列表项二

| 能力 | 说明 |
| --- | --- |
| 图片 | 换成 EWImage 即可大图预览 |
| 代码块 | 换成 CodeBlock 即可高亮 |

质能方程 $E=mc^2$，引用标记 [1]。

$$
a^2 + b^2 = c^2
$$

\`\`\`ts
const total = 1 + 1
\`\`\`

![示例图](${MARKDOWN_IMAGE})`

const MARKDOWN_MATH_SAMPLE = `行内公式 $E=mc^2$，也可以写分数 $\\frac{a}{b}$。

$$
\\int_0^1 x^2 \\, dx = \\frac{1}{3}
$$

两处引用：质能方程 [1]，勾股定理 [2]。`

function KbdHelpDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Kbd keys={['⌘/Ctrl', 'drag']} aria-label="Hold Command or Control and drag" />
        <span class="doc-note">{t('Move the canvas', '拖动画布')}</span>
      </div>
      <div class="doc-row">
        <Kbd keys={['W', 'A', 'S', 'D']} separator="/" aria-label="WASD keys" />
        <Kbd keys={['↑', '↓', '←', '→']} separator="/" aria-label="Arrow keys" />
        <span class="doc-note">{t('Move the character', '角色移动')}</span>
      </div>
    </div>
  )
}

function VendorThemeDemo() {
  const t = useDocT()
  const lang = useDocLang()
  let host: HTMLDivElement | undefined
  const switcher = useThemeSwitcher({
    variant: 'tabs',
    modes: ['light', 'dark', 'system'],
    locale: lang === 'zh' ? 'zh' : 'en',
    storageKey: 'ew-docs-vendor-theme',
    target: () => host,
  })
  return (
    <div class="doc-col">
      <div
        ref={node => {
          host = node
          switcher.el(node)
        }}
      />
      <span class="doc-note">
        {t('Vendor mode:', 'Vendor 模式：')} {switcher.mode() ?? 'system'}
      </span>
    </div>
  )
}

export const basicEntries: DocEntry[] = [
  {
    id: 'typography',
    group: 'basic',
    name: { zh: 'Typography 排版', en: 'Typography' },
    desc: {
      zh: 'Text / Title / Paragraph / Link 四个原子组件：语义色、加粗斜体、行内代码、省略与复制；Link 支持 bare 裸链接，供其他组件复用。',
      en: 'Text / Title / Paragraph / Link atoms: semantic colors, emphasis, inline code, ellipsis and copy; Link adds a bare variant, all reusable by other components.',
    },
    demo: () => <TypographyDemo />,
    code: `import { Link, Paragraph, Text, Title } from 'ew-solid-ui'

<Title level={2}>Heading level 2</Title>
<Text>
  Body text supports <Text strong>bold</Text>, <Text type="secondary">secondary</Text>, <Text code>code</Text>
</Text>
<Paragraph ellipsis={{ rows: 2 }}>Ellipsis after two lines…</Paragraph>
<Text copyable>Copyable text</Text>
<Link href="#/zh/button">Go to Button</Link>`,
    demos: [
      {
        title: { zh: '标题层级与语义色', en: 'Title levels and semantic colors' },
        desc: {
          zh: 'Title 的 level 对应 h1 - h5，级别越小字号越大；Text 的 type 提供五种语义色，可再叠加加粗、斜体、行内代码等样式。',
          en: 'level maps to h1–h5 with larger sizes for smaller levels; type offers five semantic colors, composable with emphasis and inline code.',
        },
        demo: () => <TypographyLevelDemo />,
        code: `import { For, Text, Title } from 'ew-solid-ui'

const levels = [3, 4, 5] as const
const types = ['default', 'secondary', 'success', 'warning', 'danger'] as const

<For each={levels}>{level => <Title level={level}>Heading level {level}</Title>}</For>
<For each={types}>{type => <Text type={type}>{type}</Text>}</For>

<Text strong>Bold</Text>
<Text italic>Italic</Text>
<Text underline>Underline</Text>
<Text delete>Strikethrough</Text>
<Text code>const a = 1</Text>
<Text mark>Highlight</Text>`,
      },
      {
        title: { zh: '省略与复制', en: 'Ellipsis and copyable' },
        desc: {
          zh: 'ellipsis 传 true 为单行省略、传对象为多行省略；copyable 为纯文本追加复制按钮。',
          en: 'ellipsis: true truncates a single line, an object clamps multiple lines; copyable appends a copy button for plain text.',
        },
        demo: () => <TypographyEllipsisDemo />,
        code: `import { Link, Paragraph, Text } from 'ew-solid-ui'

<div style={{ 'max-width': '420px' }}>
  <Text ellipsis>Single-line ellipsis: truncated with an ellipsis when too wide</Text>
  <Text ellipsis type="secondary">Secondary text supports single-line ellipsis too</Text>
  <Paragraph ellipsis={{ rows: 3 }}>The ellipsis shows only after three lines…</Paragraph>
</div>

<Text copyable>Copyable text</Text>
<Link href="#/zh/button">Available link</Link>
<Link href="#/zh/button" disabled>Disabled link</Link>`,
      },
      {
        title: { zh: '裸链接当布局容器', en: 'Bare link as a layout container' },
        since: '0.0.12',
        desc: {
          zh: 'bare 直出原生 <a>，不再带 Button 的 display / padding / color，也不套 Typography 基础字号与颜色，font / color 跟随父级；整张卡片或列表行可以直接包成链接。',
          en: 'bare renders a native <a> without the Button display / padding / color and without the Typography base font-size or color, so font / color inherit from the parent; a whole card or list row can be wrapped in a link.',
        },
        demo: () => <TypographyBareLinkDemo />,
        code: `import { Link, Text } from 'ew-solid-ui'

<Link bare href="#/zh/card" class="doc-card-link">
  <div class="doc-card">
    <Text strong>A whole card as a link</Text>
  </div>
</Link>`,
      },
      {
        title: { zh: '原生属性、as 与 inherit', en: 'Native attributes, as and inherit' },
        since: '0.0.13',
        desc: {
          zh: 'Text / Title / Paragraph 现在透传原生属性：style 就地写间距、aria-hidden 标注装饰文字、onClick 等事件也能直接用，classList 与 Button / Switch / Segmented 一致，可直接做两态类名切换。as 可以换渲染标签；inherit 让颜色、字号、字族、行高全部跟随父级——深色封面、品牌区这类「父级已经定好文字样式」的场景用它，默认仍是主题墨色与基准字号。',
          en: 'Text / Title / Paragraph now forward native attributes: inline style for spacing, aria-hidden for decorative glyphs, and events such as onClick. classList works like it does on Button / Switch / Segmented, so two-state class toggles need no string building. as changes the rendered tag; inherit makes colour, font size, family and line height follow the parent, which is what dark covers and brand strips need, while the theme ink and base size stay the default.',
        },
        demo: () => <TypographyInheritDemo />,
        code: `import { Text, Title } from 'ew-solid-ui'

<Text style={{ 'margin-right': '8px' }} aria-hidden="true">▶</Text>
<Text as="div">Rendered as a div</Text>
<Text classList={{ 'is-active': active() }}>Two-state text</Text>

<div style={{ color: '#fff', 'font-size': '20px', background: '#1b1f2a', padding: '12px' }}>
  <Title level={3} inherit>
    Inherits the parent colour and font size
  </Title>
</div>`,
      },
      {
        title: { zh: 'Text 字号', en: 'Text sizes' },
        since: '0.0.13',
        desc: {
          zh: 'size 提供 xs / sm / md / lg 四档，取值来自 --ew-font-size-* 令牌，与 Title 的 level 对称；与 inherit 同时使用时以父级为准。',
          en: 'size offers xs / sm / md / lg from the --ew-font-size-* tokens, mirroring Title level; combined with inherit the parent still wins.',
        },
        demo: () => <TypographySizeDemo />,
        code: `import { Text } from 'ew-solid-ui'

<Text size="lg">lg: page-level emphasis</Text>
<Text size="md">md: the base size</Text>
<Text size="sm" type="secondary">sm: helper text</Text>
<Text size="xs" type="secondary">xs: captions</Text>`,
      },
      {
        title: { zh: '带图标', en: 'With an icon' },
        since: '0.0.14',
        desc: {
          zh: 'icon 与文案垂直居中并留出固定间距（--ew-icon-text-gap，默认 6px），图标自动 aria-hidden；与 ellipsis 一起用时优先截断文案，图标不收缩。与 IconText 的区别：icon 附带 Typography 的字号与语义色，IconText 只是布局原语，适合放进 Button / Tag / Tab 的标签里。',
          en: 'icon sits vertically centred with the label and keeps a fixed gap (--ew-icon-text-gap, 6px by default); it is aria-hidden automatically. Combined with ellipsis the label truncates first while the icon never shrinks. Compared with IconText: icon carries Typography font sizes and semantic colours, while IconText is a pure layout atom for labels inside Button / Tag / Tab.',
        },
        demo: () => <TypographyIconDemo />,
        code: `import { Icon, Text, Title } from 'ew-solid-ui'

<Text icon={<Icon name="check" size="sm" />}>Passed</Text>
<Text size="sm" type="secondary" icon={<Icon name="clock" size="xs" />}>
  Updated 2 minutes ago
</Text>
<Title level={4} icon={<Icon name="bulb" size="sm" />}>An icon inside a title</Title>

{/* 超长时优先截断文案，图标不收缩 / The label truncates first, the icon never shrinks */}
<Text ellipsis icon={<Icon name="folder" size="sm" />}>
  A very long label that ends with an ellipsis
</Text>`,
      },
    ],
    props: [
      { name: 'type', type: "'default' | 'secondary' | 'success' | 'warning' | 'danger'", desc: { zh: '语义色', en: 'Semantic color' } },
      { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg'", desc: { zh: 'Text / Paragraph 字号，走 --ew-font-size-* 令牌（0.0.13 新增）', en: 'Font size for Text / Paragraph from the --ew-font-size-* tokens (added in 0.0.13)' } },
      { name: 'strong / italic / underline / delete', type: 'boolean', desc: { zh: '文字强调样式', en: 'Emphasis styles' } },
      { name: 'code / mark', type: 'boolean', desc: { zh: '行内代码 / 高亮', en: 'Inline code / mark' } },
      { name: 'ellipsis', type: 'boolean | { rows?: number; tooltip?: boolean | { content?: string; placement?: string; showAfter?: number } }', desc: { zh: '单行或多行省略；tooltip 开启后只在真的截断时用 Tooltip 展示全文（0.0.14-beta.15 新增）', en: 'Single or multi-line ellipsis; tooltip reveals the full text only once it is really truncated (added in 0.0.14-beta.15)' } },
      { name: 'icon', type: 'JSX.Element', desc: { zh: '前置图标：装饰性（自动 aria-hidden）、垂直居中、固定间距；与 ellipsis 同用时优先截断文案（0.0.14-beta.10 新增）', en: 'Leading icon: decorative (auto aria-hidden), vertically centred with a fixed gap; with ellipsis the label truncates first (added in 0.0.14-beta.10)' } },
      { name: 'copyable', type: 'boolean', desc: { zh: '追加复制按钮（纯文本生效）', en: 'Append copy button (text only)' } },
      { name: 'level', type: '1 | 2 | 3 | 4 | 5', default: '1', desc: { zh: 'Title 级别', en: 'Title level' } },
      { name: 'href / target / rel', type: 'string', desc: { zh: 'Link 链接属性', en: 'Link attributes' } },
      { name: 'bare', type: 'boolean', default: 'false', desc: { zh: '裸链接：直出原生 <a>，不带 Button 外观，字号与颜色跟随父级；传 type 可指定语义色', en: 'Bare link: renders a native <a> without Button chrome; font and color inherit from the parent, while type still applies a semantic color' } },
      { name: 'id / data-*', type: 'string', desc: { zh: '原生 id 与 data-* 属性，直接落到根元素', en: 'Native id and data-* attributes land on the root element' } },
      { name: 'classList', type: 'JSX.ClassList', desc: { zh: '动态类名开关，与 Button / Switch / Segmented 一致（0.0.13 新增）', en: 'Dynamic class toggles, same as Button / Switch / Segmented (added in 0.0.13)' } },
    ],
  },
  {
    id: 'icon-text',
    group: 'basic',
    name: { zh: 'IconText 图标文字', en: 'IconText' },
    desc: {
      zh: '图标 + 文字的对齐原语，也是标签类场景的复合标签部件：一行内垂直居中、固定间距，图标对读屏隐藏；可加尾部图标 trailing、副标题 description 与状态点 dot，给出 description 时变成「主行 + 说明」两行结构。正文与标题需要图标时优先用 Text / Title 的 icon 属性；IconText 适合放进 Button / Tag / Tab 的标签、列表项等不属于 Typography 的场景。',
      en: 'Icon + text alignment atom that doubles as a compound label for tags: one line, vertically centred, fixed gap, with the icon hidden from screen readers; add a trailing icon, a description or a status dot, and the description switches it to a main-row plus secondary-line layout. For body text and headings prefer the icon prop on Text / Title; IconText suits labels inside Button / Tag / Tab and list items.',
    },
    badge: { zh: '0.0.13 新增', en: 'Added in 0.0.13' },
    demo: () => <IconTextDemo />,
    code: `import { Icon, IconText } from 'ew-solid-ui'

<IconText icon={<Icon name="check" size="sm" />}>Passed</IconText>
<IconText size="sm" gap={10} icon={<Icon name="clock" size="sm" />}>Updated 2 minutes ago</IconText>
<IconText as="p" icon={<Icon name="bulb" size="sm" />}>as changes the tag</IconText>
<IconText dot="ok" icon={<Icon name="check" size="sm" />} description="Synced 2 minutes ago">Deployment</IconText>
<IconText icon={<Icon name="folder" size="sm" />} trailing={<span>›</span>} ellipsis={{ tooltip: true }}>Design assets</IconText>`,
    props: [
      { name: 'icon', type: 'JSX.Element', desc: { zh: '前置图标，直接传 <Icon /> 节点', en: 'Leading icon; pass an <Icon /> node' } },
      { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg'", default: "'md'", desc: { zh: '字号，走 --ew-font-size-* 令牌', en: 'Font size from the --ew-font-size-* tokens' } },
      { name: 'gap', type: 'number | string', default: '6', desc: { zh: '图标与文字间距，数字按 px', en: 'Gap between icon and text; number = px' } },
      { name: 'as', type: "'span' | 'div' | 'p' | 'label'", default: "'span'", desc: { zh: '渲染标签', en: 'Rendered tag' } },
      { name: 'trailing', type: 'JSX.Element', desc: { zh: '尾部图标或徽标，不参与收缩（0.0.14-beta.15 新增）', en: 'Trailing icon or badge that never shrinks (added in 0.0.14-beta.15)' } },
      { name: 'description', type: 'JSX.Element', desc: { zh: '副标题：给出后变成「主行 + 说明」两行结构（0.0.14-beta.15 新增）', en: 'Secondary line: switches to a main-row plus description layout (added in 0.0.14-beta.15)' } },
      { name: 'dot', type: "boolean | 'ok' | 'warn' | 'danger' | 'muted'", desc: { zh: '前置状态点，true 为 muted（0.0.14-beta.15 新增）', en: 'Leading status dot; true uses muted (added in 0.0.14-beta.15)' } },
      { name: 'ellipsis', type: 'boolean | { rows?: number; tooltip?: boolean | { content?: string; placement?: string } }', desc: { zh: '单行或多行省略，语义与 Text 一致；tooltip 开启后只在真的截断时展示全文（0.0.14-beta.15 新增）', en: 'Single or multi-line ellipsis with the same semantics as Text; tooltip reveals the full label only once it is really truncated (added in 0.0.14-beta.15)' } },
    ],
  },
  {
    id: 'button',
    group: 'basic',
    name: { zh: 'Button 按钮', en: 'Button' },
    desc: {
      zh: 'variant 控制视觉、size 控制尺寸；传 href 时渲染为 <a>，路由能力交给使用方。',
      en: 'variant controls the look, size controls the scale. With href it renders an <a>; routing is left to the consumer.',
    },
    demo: () => <ButtonDemo />,
    code: `import { Button } from 'ew-solid-ui'

<Button>Default</Button>
<Button variant="primary">Primary</Button>
<Button variant="danger">Danger</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="link">Link</Button>
<Button variant="text">Text</Button>

<Button size="sm" variant="primary">Small</Button>
<Button size="lg" variant="primary">Large</Button>
<Button href="/docs" variant="ghost">External / routed link</Button>`,
    demos: [
      {
        title: { zh: '图标按钮', en: 'Buttons with icons' },
        desc: {
          zh: 'children 可直接放 Icon，按顺序排列；只放图标时记得给 aria-label。',
          en: 'Put an Icon inside children; always pass aria-label for icon-only buttons.',
        },
        demo: () => <ButtonIconDemo />,
        code: `import { Button, Icon } from 'ew-solid-ui'

<Button variant="primary">
  <Icon name="plus" size="sm" />
  New
</Button>
<Button variant="danger">
  <Icon name="trash" size="sm" />
  Delete
</Button>
<Button variant="ghost" aria-label="Search">
  <Icon name="search" size="sm" />
</Button>`,
      },
      {
        title: { zh: '块级按钮', en: 'Block buttons' },
        desc: {
          zh: 'block 让按钮占满父容器宽度，常见于登录、结算等纵向表单。',
          en: 'block fills the parent width — handy in login or checkout forms.',
        },
        demo: () => <ButtonBlockDemo />,
        code: `import { Button, Icon } from 'ew-solid-ui'

<Button variant="primary" block>Sign in</Button>
<Button block>
  <Icon name="link" size="sm" />
  Continue with a third-party account
</Button>
<Button variant="ghost" block disabled>Guest mode (unavailable)</Button>`,
      },
      {
        title: { zh: '极简变体（plain）', en: 'Plain variant' },
        since: '0.0.7',
        desc: {
          zh: 'plain 直出原生 button，不含 vendor 实例、宿主与内容包裹层，外观完全由自定义类接管；日历格、标签、触发器这类高频或高度定制的按钮用它。',
          en: 'plain renders a bare native button — no vendor instance, host or content wrapper — leaving the look to your own classes. Use it for grid cells, tags and triggers.',
        },
        demo: () => <ButtonPlainDemo />,
        code: `import { Button } from 'ew-solid-ui'

<Button variant="plain" class="my-cell">Day</Button>
<Button variant="plain" class="my-cell my-cell--active">Week</Button>
<Button variant="plain" class="my-cell">Month</Button>`,
      },
      {
        title: { zh: '圆形与仅图标', en: 'Circle and icon-only' },
        since: '0.0.12',
        desc: {
          zh: 'shape="circle" 与 iconOnly 组合成动作按钮：宽高相等、内边距归零；plain 变体同样支持，并按 size 取边长。iconOnly 在开发期缺少 aria-label 会提示。',
          en: 'shape="circle" plus iconOnly builds action buttons with equal width and height and no horizontal padding; the plain variant works too and takes its edge from size. iconOnly warns in development when aria-label is missing.',
        },
        demo: () => <ButtonShapeDemo />,
        code: `import { Button, Icon } from 'ew-solid-ui'

<Button shape="circle" iconOnly aria-label="Add">
  <Icon name="plus" size="sm" />
</Button>
<Button shape="circle" iconOnly size="lg" variant="primary" aria-label="Download">
  <Icon name="download" size="sm" />
</Button>
<Button variant="plain" shape="circle" size="lg" aria-label="Close">
  <Icon name="close" size="sm" />
</Button>`,
      },
      {
        title: { zh: '加载中按钮', en: 'Loading button' },
        since: '0.0.13',
        desc: {
          zh: 'loading 内置转圈图标、拦住点击并标记 aria-busy；它不写 disabled，所以按钮仍保留变体配色，适合提交、保存这类异步动作。',
          en: 'loading adds a spinner, blocks clicks and marks aria-busy without setting disabled, so the variant colors survive — handy for async submit and save actions.',
        },
        demo: () => <ButtonLoadingDemo />,
        code: `import { Button } from 'ew-solid-ui'

<Button variant="primary" loading>Submitting</Button>
<Button loading>Saving</Button>

// 受控写法：提交期间切到 loading，完成后恢复
<Button variant="primary" loading={saving()} onClick={save}>
  {saving() ? 'Saving…' : 'Save'}
</Button>`,
      },
      {
        title: { zh: '局部覆盖主题色', en: 'Scoped accent override' },
        since: '0.0.11',
        desc: {
          zh: '在任意容器上覆盖 --ew-accent，内部的按钮、复选框等底层组件会跟着变；此前桥接写在 :root 上，局部覆盖不生效。',
          en: 'Override --ew-accent on any container and the buttons, checkboxes and other vendor-backed components inside follow; previously the bridge lived on :root and scoped overrides were ignored.',
        },
        demo: () => <ButtonScopedThemeDemo />,
        code: `import { Button } from 'ew-solid-ui'

<Button variant="primary">Default accent</Button>

<div style={{ '--ew-accent': '#0055ff', '--ew-accent-soft': 'rgba(0, 85, 255, 0.16)' }}>
  <Button variant="primary">Scoped accent</Button>
</div>`,
      },
    ],
    props: [
      {
        name: 'variant',
        type: "'default' | 'primary' | 'danger' | 'ghost' | 'link' | 'text' | 'plain'",
        default: "'default'",
        desc: {
          zh: '视觉变体；text 无边框无背景，用于列表项与内联触发器；plain 直出原生元素，只保留基础交互底座',
          en: 'Visual variant; text has no border or background for list rows and inline triggers; plain renders a bare native element with only the base interaction layer',
        },
      },
      {
        name: 'size',
        type: "'sm' | 'md' | 'lg'",
        default: "'md'",
        desc: { zh: '控件尺寸', en: 'Control size' },
      },
      {
        name: 'shape',
        type: "'default' | 'circle'",
        default: "'default'",
        desc: {
          zh: '圆形按钮：宽高相等、内边距归零，plain 变体也可用（按 size 取边长）',
          en: 'Round button with equal width and height and no horizontal padding; also works with the plain variant, sized by size',
        },
      },
      {
        name: 'iconOnly',
        type: 'boolean',
        default: 'false',
        desc: {
          zh: '仅图标按钮：去掉左右内边距；开发期缺少 aria-label 会给出提示',
          en: 'Icon-only button without horizontal padding; a missing aria-label warns in development',
        },
      },
      {
        name: 'loading',
        type: 'boolean',
        default: 'false',
        desc: {
          zh: '加载中：内置转圈图标、阻止点击并标记 aria-busy；不改 disabled，保留变体配色（0.0.13 新增）',
          en: 'Loading: adds a spinner, blocks clicks and marks aria-busy without setting disabled, so the variant colors stay (added in 0.0.13)',
        },
      },
      {
        name: 'href',
        type: 'string',
        desc: { zh: '存在时渲染为 <a>', en: 'Renders an <a> when provided' },
      },
      {
        name: 'block',
        type: 'boolean',
        default: 'false',
        desc: { zh: '占满父容器宽度', en: 'Fill the parent width' },
      },
      {
        name: 'onMouseDown / onMouseEnter',
        type: '(event: MouseEvent) => void',
        desc: {
          zh: '列表项等场景的鼠标事件透传，分别用于阻止聚焦转移与悬停联动',
          en: 'Mouse events forwarded to the root element for list rows (prevent focus shift, hover state)',
        },
      },
      {
        name: 'onPointerDown / onPointerUp / onPointerCancel / onWheel',
        type: '(event: PointerEvent | WheelEvent) => void',
        desc: {
          zh: '自绘拖拽控件（旋钮、滑块）需要的指针与滚轮事件，plain 与其余形态都会触发',
          en: 'Pointer and wheel events for custom drag controls such as knobs and sliders, fired for both plain and other variants',
        },
      },
      {
        name: 'ref',
        type: '(el: HTMLButtonElement | HTMLAnchorElement) => void',
        desc: {
          zh: '原生根元素引用：plain 指向直出的 button / a，其余形态指向内部按钮，适合 setPointerCapture 这类场景',
          en: 'Native root ref: the plain button / a, or the inner button for other variants, useful for setPointerCapture',
        },
      },
      {
        name: 'class / hostClass / contentClass',
        type: 'string',
        desc: {
          zh: 'class 落内层按钮（plain 落原生元素）；hostClass 落非 plain 的宿主 span，用于整体布局与定位；contentClass 落内容包裹层（.ew-btn__content），plain 没有宿主与内容层（hostClass 为 0.0.13 新增）',
          en: 'class lands on the inner button (the native element for plain); hostClass lands on the host span of non-plain variants for whole-button layout; contentClass lands on the content wrapper (.ew-btn__content); plain has neither host nor content layer (hostClass added in 0.0.13)',
        },
      },
      {
        name: 'style',
        type: 'JSX.CSSProperties',
        desc: {
          zh: '根元素内联样式：plain 直接落到原生 button / a，其余形态落在宿主 span 上，适合传 CSS 变量',
          en: 'Inline styles for the root: plain applies them to the native button / a, other variants to the host span, suitable for CSS variables',
        },
      },
      {
        name: 'id / data-*',
        type: 'string',
        desc: { zh: '原生 id 与 data-* 属性，透传到原生 button / a', en: 'Native id and data-* attributes forwarded to the native button or a' },
      },
    ],
  },
  {
    id: 'icon',
    group: 'basic',
    name: { zh: 'Icon 图标', en: 'Icon' },
    desc: {
      zh: '内置 24×24 描边图标与 GitHub / Gitee / GitCode 品牌图标，颜色跟随 currentColor，零运行时依赖；带 0.0.5 角标的是 0.0.5 新增，插画图标为 0.0.7 新增，多色插画为 0.0.9 新增，可按名字从 iconPaths / brandIconPaths / illustrationPaths / picturePaths 取路径自定义。',
      en: 'Bundled 24×24 stroke icons plus GitHub / Gitee / GitCode brand marks. Color follows currentColor with zero runtime deps; icons tagged 0.0.5 are new in that release, illustration icons in 0.0.7 and multi-color pictures in 0.0.9. iconPaths, brandIconPaths, illustrationPaths and picturePaths expose raw paths for custom use.',
    },
    demo: () => <IconDemo />,
    code: `import { Icon, iconPaths, brandIconPaths } from 'ew-solid-ui'

<Icon name="close" />
<Icon name="search" size="lg" />
<Icon name="warning" color="var(--ew-warn)" />
<Icon name="loading" spin />
<Icon name="success" ariaLabel="Completed" />

// Brand marks are filled and take no strokeWidth
<Icon name="github" />
<Icon name="gitee" ariaLabel="Gitee" />

// Grab raw paths when you need to draw the SVG yourself
const paths = iconPaths['chevron-down']`,
    demos: [
      {
        title: { zh: '尺寸与颜色', en: 'Sizes and colors' },
        desc: {
          zh: 'size 支持 xs / sm / md / lg 预设，也可直接传数字像素；color 缺省继承 currentColor。',
          en: 'size accepts the xs/sm/md/lg presets or a pixel number; color inherits currentColor by default.',
        },
        demo: () => <IconSizeColorDemo />,
        code: `import { For, Icon } from 'ew-solid-ui'

const sizes = ['xs', 'sm', 'md', 'lg'] as const

<For each={sizes}>{size => <Icon name="spark" size={size} />}</For>
<Icon name="spark" size={32} />

<Icon name="success" size="lg" color="var(--ew-ok)" />
<Icon name="warning" size="lg" color="var(--ew-warn)" />
<Icon name="error" size="lg" color="var(--ew-danger)" />
<Icon name="info" size="lg" color="var(--ew-accent)" />`,
      },
      {
        title: { zh: '旋转与无障碍', en: 'Spin and accessibility' },
        desc: {
          zh: 'spin 让图标匀速旋转（加载态常用）；传 ariaLabel 提供可访问名称，不传则对读屏隐藏。',
          en: 'spin keeps the icon rotating (loading states); ariaLabel provides an accessible name, otherwise it is hidden from AT.',
        },
        demo: () => <IconSpinA11yDemo />,
        code: `import { Icon } from 'ew-solid-ui'

<Icon name="loading" spin ariaLabel="Loading" />
<Icon name="refresh" spin color="var(--ew-accent)" ariaLabel="Refreshing" />

<Icon name="user" ariaLabel="User avatar" />
<Icon name="chevron-right" strokeWidth={2.5} ariaLabel="Expand" />
<Icon name="close" size="sm" />`,
      },
      {
        title: { zh: '插画图标', en: 'Illustration icons' },
        since: '0.0.7',
        desc: {
          zh: '插画是宽幅多图形，用 viewBox 指定原视口，尺寸交给 style / class；它们放在 illustrationPaths 里，不占用 24×24 图标名。',
          en: 'Illustrations are wide multi-shape graphics: pass viewBox for their native viewport and size them with style / class. They live in illustrationPaths, separate from the 24×24 icon names.',
        },
        demo: () => <IconIllustrationDemo />,
        code: `import { Icon, illustrationPaths } from 'ew-solid-ui'

<Icon
  name="console-illustration"
  viewBox="0 0 960 260"
  style={{ height: '56px', width: 'auto' }}
/>

// Illustration names are the keys of illustrationPaths
Object.keys(illustrationPaths)`,
      },
      {
        title: { zh: '多色插画', en: 'Multi-color pictures' },
        since: '0.0.9',
        desc: {
          zh: '多色插画由每个节点自带 fill / stroke / transform，并注册独立 viewBox 与默认尺寸；根节点不参与着色，各主题下配色不变。自定义 picturePaths 时节点不要同时写 className 与 fill / stroke，CSS 类会覆盖呈现属性。',
          en: 'Each node in a multi-color picture carries its own fill / stroke / transform, and the entry registers its own viewBox plus default size. The root never tints them, so the palette is theme-independent. When authoring picturePaths, avoid combining className with fill / stroke: CSS classes override presentation attributes.',
        },
        demo: () => <IconPictureDemo />,
        code: `import { Icon, picturePaths } from 'ew-solid-ui'

// Default: 84px tall, width derived from the 115:84 viewBox
<Icon name="upload-picture" ariaLabel="Drop to upload" />
<Icon name="upload-picture" size={120} ariaLabel="Drop to upload" />

// Picture names are the keys of picturePaths
Object.keys(picturePaths)`,
      },
      {
        title: { zh: '自定义图形', en: 'Custom shapes' },
        since: '0.0.12',
        desc: {
          zh: '业务图标可直接传 paths，不必改注册表；registerIcon(name, paths) 把同一组路径注册成名字，之后 <Icon name="bird" /> 即可复用，unregisterIcon 移除。',
          en: 'Product icons can pass paths directly without touching the registry; registerIcon(name, paths) turns the same paths into a reusable name rendered by <Icon name="bird" />, and unregisterIcon removes it.',
        },
        demo: () => <IconCustomDemo />,
        code: `import { Icon, registerIcon } from 'ew-solid-ui'

<Icon paths={['M3 12c3-5 15-5 18 0', 'M8 12h.01']} ariaLabel="feather" />

registerIcon('bird', [
  'M4 17c4-8 8-8 12 0',
  { tag: 'circle', cx: 16, cy: 8, r: 2 },
])
<Icon name="bird" size="lg" ariaLabel="bird" />`,
      },
    ],
    props: [
      {
        name: 'name',
        type: 'IconName | string',
        desc: {
          zh: '图标名，见 iconPaths、brandIconPaths、illustrationPaths 与 picturePaths 的键；registerIcon 注册过的名字也可用',
          en: 'Icon name, keys of iconPaths / brandIconPaths / illustrationPaths / picturePaths; names added through registerIcon work too',
        },
      },
      {
        name: 'paths',
        type: 'readonly IconPart[]',
        desc: {
          zh: '自定义图形节点（路径字符串或带 tag 的形状），优先于 name 与注册表；业务图标不必改注册表。配合 registerIcon(name, paths) 可按名字复用，unregisterIcon 移除。形状样式支持 fillRule / clipRule（nonzero | evenodd），evenodd 可做镂空图形',
          en: 'Custom shape nodes (path strings or tagged shapes) that win over name and the registry, so product icons need no registry change. Pair it with registerIcon(name, paths) for reuse by name and unregisterIcon to remove. Shape styles accept fillRule / clipRule (nonzero | evenodd), where evenodd punches holes',
        },
      },
      {
        name: 'size',
        type: "'xs' | 'sm' | 'md' | 'lg' | number",
        default: "'md'",
        desc: { zh: '预设尺寸或像素值；多色插画缺省取注册表的 defaultSize', en: 'Preset size or pixel value; pictures fall back to their registered defaultSize' },
      },
      {
        name: 'color',
        type: 'string',
        desc: { zh: '颜色，默认继承 currentColor', en: 'Color, inherits currentColor by default' },
      },
      {
        name: 'spin',
        type: 'boolean',
        default: 'false',
        desc: { zh: '匀速旋转，用于加载态', en: 'Rotates continuously for loading states' },
      },
      {
        name: 'strokeWidth',
        type: 'number',
        default: '1.75',
        desc: { zh: '描边宽度，品牌图标不支持', en: 'Stroke width; not applied to brand icons' },
      },
      {
        name: 'viewBox',
        type: 'string',
        default: "'0 0 24 24'",
        desc: {
          zh: '0.0.7 新增：覆盖默认视口，用于插画这类非 24×24 图形；多色插画不传时取注册表 viewBox，尺寸由 size / style 控制',
          en: 'New in 0.0.7. Overrides the default viewBox for non 24×24 graphics; pictures fall back to their registered viewBox and are sized by size / style',
        },
      },
      {
        name: 'ariaLabel',
        type: 'string',
        desc: {
          zh: '提供后作为可访问名称，否则对读屏隐藏',
          en: 'Accessible name; hidden from AT when omitted',
        },
      },
    ],
  },
  {
    id: 'chip',
    group: 'basic',
    name: { zh: 'ChipGroup 筛选组', en: 'ChipGroup' },
    desc: {
      zh: '受控的语义化筛选 / Tab 组，支持计数角标、禁用与可取消选中。',
      en: 'Controlled filter / tab group with counts, disabled options and optional deselect.',
    },
    demo: () => <ChipDemo />,
    code: `import { ChipGroup } from 'ew-solid-ui'

const options = [
  { value: 'all', label: 'All', count: 42 },
  { value: 'poem', label: 'Poems', count: 18 },
  { value: 'draft', label: 'Drafts', disabled: true },
]

<ChipGroup options={options} value={value()} onChange={setValue} />`,
    demos: [
      {
        title: { zh: '可取消选中', en: 'Deselectable group' },
        desc: {
          zh: 'allowEmpty 打开后，再次点击已选中项会回传空字符串，用来表达「全部 / 不限」。',
          en: 'With allowEmpty, clicking the active chip emits an empty string meaning "all / any".',
        },
        demo: () => <ChipAllowEmptyDemo />,
        code: `import { ChipGroup } from 'ew-solid-ui'
import { createSignal } from 'solid-js'

const [value, setValue] = createSignal('poem')

<ChipGroup options={options} value={value()} onChange={setValue} allowEmpty />
<p>Selected: {value() || '(none)'}</p>`,
      },
      {
        title: { zh: '紧凑尺寸', en: 'Compact size' },
        desc: {
          zh: 'size 默认 md，传 sm 用于工具栏等紧凑场景；不传 count 时不渲染计数角标。',
          en: 'size defaults to md, sm fits compact toolbars; without count no counter badge is rendered.',
        },
        demo: () => <ChipSizeDemo />,
        code: `import { ChipGroup } from 'ew-solid-ui'
import { createSignal } from 'solid-js'

const tags = [
  { value: 'all', label: 'All' },
  { value: 'tech', label: 'Tech' },
]

const [value, setValue] = createSignal('all')

<ChipGroup options={tags} value={value()} onChange={setValue} />
<ChipGroup options={tags} value={value()} onChange={setValue} size="sm" />`,
      },
    ],
    props: [
      { name: 'options', type: 'ChipOption[]', desc: { zh: '可选项列表', en: 'Option list' } },
      { name: 'value', type: 'string', desc: { zh: '当前选中值', en: 'Selected value' } },
      {
        name: 'onChange',
        type: '(value: string) => void',
        desc: { zh: '选中变化回调', en: 'Selection change handler' },
      },
      {
        name: 'allowEmpty',
        type: 'boolean',
        default: 'false',
        desc: { zh: '允许取消选中', en: 'Allow deselecting' },
      },
    ],
  },
  {
    id: 'badge',
    group: 'basic',
    name: { zh: 'StatusBadge 徽章', en: 'StatusBadge' },
    desc: {
      zh: '只表达色调语义，不绑定任何业务状态值；文案由业务传入。',
      en: 'Expresses tone semantics only, never business states. Labels come from your data.',
    },
    demo: () => <BadgeDemo />,
    code: `import { StatusBadge } from 'ew-solid-ui'

<StatusBadge label="Published" tone="success" />
<StatusBadge label="Draft" tone="muted" />
<StatusBadge label="In review" tone="warning" />
<StatusBadge label="Rejected" tone="danger" />`,
    demos: [
      {
        title: { zh: '用 children 传内容', en: 'Content via children' },
        desc: {
          zh: '不传 label 时可用 children 放任意 JSX，例如图标加文案的组合。',
          en: 'Skip label and pass JSX children, e.g. an icon next to the text.',
        },
        demo: () => <BadgeChildrenDemo />,
        code: `import { Icon, StatusBadge } from 'ew-solid-ui'

<StatusBadge tone="success">
  <span class="doc-row" style={{ gap: '4px' }}>
    <Icon name="check" size="xs" />
    Approved
  </span>
</StatusBadge>
<StatusBadge tone="warning">
  <span class="doc-row" style={{ gap: '4px' }}>
    <Icon name="clock" size="xs" />
    In review
  </span>
</StatusBadge>`,
      },
      {
        title: { zh: '列表中的状态', en: 'States in a list' },
        desc: {
          zh: '把业务状态映射到 tone，标题省略、徽章右侧对齐，文案长度不同也不会错位。',
          en: 'Map business states to tones, let the title truncate and keep the badge aligned on the right.',
        },
        demo: () => <BadgeListDemo />,
        code: `import { For, StatusBadge, Text } from 'ew-solid-ui'

const rows = [
  { name: 'Homepage redesign', label: 'Published', tone: 'success' },
  { name: 'Legacy migration guide', label: 'Offline', tone: 'muted' },
] as const

<For each={rows}>
  {row => (
    <div class="doc-row" style={{ 'justify-content': 'space-between' }}>
      <Text ellipsis>{row.name}</Text>
      <StatusBadge label={row.label} tone={row.tone} />
    </div>
  )}
</For>`,
      },
    ],
    props: [
      { name: 'label', type: 'string', desc: { zh: '徽章文案', en: 'Badge label' } },
      {
        name: 'tone',
        type: "'default' | 'muted' | 'primary' | 'success' | 'warning' | 'danger'",
        default: "'muted'",
        desc: { zh: '语义色调', en: 'Semantic tone' },
      },
    ],
  },
  {
    id: 'image',
    group: 'basic',
    name: { zh: 'EWImage 图片', en: 'EWImage' },
    desc: {
      zh: '统一图片组件：懒加载、加载骨架、失败兜底、object-fit、尺寸控制与点击大图预览；预览层由 ew-viewer 提供缩放、旋转、翻转与全屏。',
      en: 'Unified image: lazy loading, skeleton, fallback, object-fit, sizing and click-to-preview powered by ew-viewer (zoom, rotate, flip, fullscreen).',
    },
    demo: () => <ImageDemo />,
    more: {
      href: 'https://eveningwater.github.io/ew-viewer/packages/viewer.html',
      label: { zh: '更多 API（ew-viewer 预览层）', en: 'More API (ew-viewer preview layer)' },
    },
    code: `import { EWImage } from 'ew-solid-ui'

<EWImage src="/cover.jpg" alt="Cover" width={160} height={100} radius="8px" previewSrc="/cover@2x.jpg" />
<EWImage src={list[1]} previewImgs={list} previewIndex={1} />
<EWImage src="/broken.jpg" fallback="/placeholder.png" />
<EWImage src="/cover.jpg" preview={false} />
<EWImage width={160} height={100} placeholderText="No image" />

// Plain: a bare <img> — no container, skeleton, fallback or preview
<EWImage src="/cover.jpg" plain width={160} height={100} onError={event => console.log(event)} />`,
    demos: [
      {
        title: { zh: '填充模式', en: 'object-fit modes' },
        desc: {
          zh: 'fit 直接映射到 object-fit，同样尺寸下 cover 裁剪、contain 留白、fill 拉伸。',
          en: 'fit maps to object-fit: cover crops, contain letterboxes, fill stretches.',
        },
        demo: () => <ImageFitDemo />,
        code: `import { EWImage } from 'ew-solid-ui'
import { For } from 'solid-js'

const fits = ['cover', 'contain', 'fill', 'none', 'scale-down'] as const

<For each={fits}>
  {fit => (
    <EWImage src={cover} alt={fit} width={160} height={100} fit={fit} radius="8px" preview={false} />
  )}
</For>`,
      },
      {
        title: { zh: '占位、兜底与预览开关', en: 'Placeholder, fallback and preview' },
        since: '0.0.7',
        desc: {
          zh: '无 src 渲染占位，加载失败走 fallback，preview={false} 关闭点击预览，previewImgs 打开画廊。',
          en: 'No src renders a placeholder, failed loads use fallback, preview={false} disables the viewer and previewImgs opens a gallery.',
        },
        demo: () => <ImageStateDemo />,
        code: `import { EWImage } from 'ew-solid-ui'

<EWImage src="/missing-cover.png" fallback={cover} width={160} height={100} />
<EWImage width={160} height={100} placeholderText="No cover" />
<EWImage src={cover} width={160} height={100} preview={false} />
<EWImage src={gallery[2]} width={160} height={100} previewImgs={gallery} />`,
      },
      {
        title: { zh: '极简预览', en: 'Minimal preview' },
        since: '0.0.12',
        desc: {
          zh: 'previewMode="minimal" 打开只含遮罩与图片的预览层：没有工具条、缩略图、标题与关闭按钮，遮罩带背景模糊，点击遮罩即可关闭。',
          en: 'previewMode="minimal" opens a mask-and-image-only viewer: no toolbar, thumbnails, title or close button; the mask blurs the backdrop and clicking it closes the viewer.',
        },
        demo: () => (
          <EWImage
            src={SAMPLE_IMG}
            width={220}
            height={132}
            radius="8px"
            previewMode="minimal"
            alt="Minimal preview"
          />
        ),
        code: `<EWImage src={cover} width={220} height={132} previewMode="minimal" />`,
      },
    ],
    props: [
      { name: 'src', type: 'string', desc: { zh: '图片地址', en: 'Image URL' } },
      { name: 'fallback', type: 'string', desc: { zh: '加载失败兜底图', en: 'Fallback URL' } },
      {
        name: 'onError',
        type: '(event: Event) => void',
        desc: {
          zh: '加载失败回调；极简模式下同样生效，便于业务自己接管兜底',
          en: 'Fired when loading fails; also works in plain mode so callers can handle the fallback',
        },
      },
      {
        name: 'fit',
        type: "'cover' | 'contain' | 'fill' | 'none' | 'scale-down'",
        default: "'cover'",
        desc: { zh: 'object-fit', en: 'object-fit' },
      },
      {
        name: 'lazy',
        type: 'boolean',
        default: 'true',
        desc: { zh: '是否懒加载', en: 'Lazy loading' },
      },
      {
        name: 'preview',
        type: 'boolean',
        default: 'true',
        desc: { zh: '点击打开大图预览，传 false 关闭', en: 'Click to preview; pass false to disable' },
      },
      {
        name: 'previewMode',
        type: "'default' | 'minimal'",
        default: "'default'",
        desc: {
          zh: '预览形态：default 带工具条与缩略图；minimal 只保留遮罩与图片，点击遮罩关闭',
          en: 'Preview variant: default keeps the toolbar and thumbnails; minimal keeps the mask and image only and closes on mask click',
        },
      },
      {
        name: 'plain',
        type: 'boolean',
        default: 'false',
        desc: {
          zh: '极简形态：直出原生 img，不带容器、骨架、兜底与预览',
          en: 'Plain mode: renders a bare img without container, skeleton, fallback or preview',
        },
      },
      {
        name: 'class / imgClass',
        type: 'string',
        desc: {
          zh: '普通形态 class 落容器、imgClass 落 img；plain 形态两者都落原生 img，class 不再被忽略',
          en: 'In the normal form class lands on the container and imgClass on the img; in plain mode both land on the native img, so class is no longer ignored',
        },
      },
      {
        name: 'id / data-*',
        type: 'string',
        desc: {
          zh: '原生 id 与 data-* 属性，普通形态落根容器，plain 形态落原生 img',
          en: 'Native id and data-* attributes land on the root container, or on the native img in plain mode',
        },
      },
      {
        name: 'previewSrc',
        type: 'string',
        desc: { zh: '预览使用的高清图，缺省复用 src', en: 'Hi-res URL for preview, defaults to src' },
      },
      {
        name: 'previewImgs',
        type: 'string[]',
        desc: {
          zh: '多图预览列表，打开后可缩略图切换、左右滑动',
          en: 'Gallery list enabling thumbnails and prev/next switching',
        },
      },
      {
        name: 'previewIndex',
        type: 'number',
        desc: {
          zh: '预览初始下标，缺省按当前 src 在列表中的位置',
          en: 'Initial index; defaults to the position of src in the list',
        },
      },
    ],
  },
  {
    id: 'kbd',
    group: 'basic',
    name: { zh: 'Kbd 按键芯片', en: 'Kbd' },
    desc: {
      zh: '用原生 kbd 展示单个按键或组合键：等宽字体、键帽阴影与组合键分隔符，帮助弹窗里的快捷键说明不用再用 Tag 模拟。',
      en: 'Shows a single key or a key combination on the native kbd element: monospace type, a keycap shadow and a separator, so help dialogs no longer fake shortcuts with Tag.',
    },
    demo: () => (
      <div class="doc-row">
        <Kbd>Esc</Kbd>
        <Kbd keys={['⌘', 'K']} />
        <Kbd keys={['Ctrl', 'Shift', 'P']} />
      </div>
    ),
    code: `import { Kbd } from 'ew-solid-ui'

<Kbd>Esc</Kbd>
<Kbd keys={['⌘', 'K']} />
<Kbd keys={['Ctrl', 'Shift', 'P']} />`,
    demos: [
      {
        title: { zh: '帮助弹窗里的组合键', en: 'Shortcuts in a help dialog' },
        since: '0.0.12',
        desc: {
          zh: 'keys 每个键一个键帽；⌘/Ctrl、方向键这类读屏不直观的组合可传 aria-label 说明。分隔符默认 +，可改成 / 等。',
          en: 'keys renders one cap per key; pass aria-label for combinations like ⌘/Ctrl or arrow keys that do not read naturally. The separator defaults to + and can be changed.',
        },
        demo: () => <KbdHelpDemo />,
        code: `<Kbd keys={['⌘/Ctrl', 'drag']} aria-label="Hold Command or Control and drag" />
<Kbd keys={['W', 'A', 'S', 'D']} separator="/" aria-label="WASD keys" />
<Kbd keys={['↑', '↓', '←', '→']} separator="/" aria-label="Arrow keys" />`,
      },
      {
        title: { zh: '尺寸', en: 'Size' },
        since: '0.0.12',
        desc: {
          zh: 'size="sm" 用于工具条、列表这类紧凑位置；默认 md 适合帮助弹窗与正文。',
          en: 'size="sm" fits toolbars and lists; the default md suits help dialogs and prose.',
        },
        demo: () => (
          <div class="doc-row">
            <Kbd size="sm">Enter</Kbd>
            <Kbd keys={['Alt', 'Enter']} size="sm" />
            <Kbd>Enter</Kbd>
            <Kbd keys={['Alt', 'Enter']} />
          </div>
        ),
        code: `<Kbd size="sm">Enter</Kbd>
<Kbd keys={['Alt', 'Enter']} size="sm" />
<Kbd>Enter</Kbd>
<Kbd keys={['Alt', 'Enter']} />`,
      },
    ],
    props: [
      {
        name: 'keys',
        type: '(string | number)[]',
        desc: {
          zh: '组合键列表，每个键一个键帽并插入分隔符；不传时渲染 children 作为单个按键',
          en: 'Key combination, one cap per key with a separator; when omitted children render as a single key',
        },
      },
      {
        name: 'separator',
        type: 'string',
        default: "'+'",
        desc: { zh: '组合键分隔符', en: 'Separator between keys' },
      },
      {
        name: 'size',
        type: "'sm' | 'md'",
        default: "'md'",
        desc: { zh: '尺寸', en: 'Size' },
      },
      {
        name: 'aria-label',
        type: 'string',
        desc: {
          zh: '可访问名称；组合键缺省用 " + " 拼接，⌘/Ctrl 这类写法建议显式传入',
          en: 'Accessible name; combinations default to a " + " join, and forms like ⌘/Ctrl should pass an explicit label',
        },
      },
      { name: 'class', type: 'string', desc: { zh: '追加类名', en: 'Extra class names' } },
    ],
  },
  {
    id: 'auto-image',
    group: 'basic',
    name: { zh: 'AutoImage 长图裁剪', en: 'AutoImage' },
    desc: {
      zh: '长图按比例裁剪出固定高度，悬停时在裁剪框内平移查看，底部进度条提示当前所在位置。',
      en: 'Crops long images to a fixed ratio and pans the image inside the frame on hover, with a bottom progress hint.',
    },
    demo: () => <AutoImageDemo />,
    more: {
      href: 'https://eveningwater.github.io/ew-viewer/packages/auto-image.html',
      label: { zh: '更多 API（ew-auto-image）', en: 'More API (ew-auto-image)' },
    },
    code: `import { AutoImage } from 'ew-solid-ui'

<AutoImage src={longImage} scale={16 / 9} alt="Long image" />
<AutoImage src={longImage} scale={2} alt="Square-ish crop" />`,
    demos: [
      {
        title: { zh: '不同宽高比', en: 'Different ratios' },
        desc: {
          zh: 'scale 是宽高比：4 / 3 接近封面、1 为方形、21 / 9 是超宽横幅。',
          en: 'scale is width ÷ height: 4/3 for covers, 1 for squares, 21/9 for wide banners.',
        },
        demo: () => <AutoImageScaleDemo />,
        code: `import { AutoImage } from 'ew-solid-ui'
import { For } from 'solid-js'

const ratios = [
  { scale: 4 / 3, label: '4 : 3' },
  { scale: 1, label: '1 : 1' },
  { scale: 21 / 9, label: '21 : 9' },
]

<For each={ratios}>
  {item => <AutoImage src={longImage} scale={item.scale} alt={item.label + ' crop'} />}
</For>`,
      },
      {
        title: { zh: '悬停平移查看', en: 'Pan on hover' },
        desc: {
          zh: '悬停时光标位置决定裁剪框内显示的区域，底部进度条随纵向位置变化；移出后复位到顶部。',
          en: 'On hover the cursor decides which slice of the long image is visible, with the bottom hint tracking the vertical position; it resets to the top on leave.',
        },
        demo: () => <AutoImagePanDemo />,
        code: `import { AutoImage } from 'ew-solid-ui'

<AutoImage src={longImage} scale={2} alt="Hover to pan" />`,
      },
    ],
    props: [
      { name: 'src', type: 'string', desc: { zh: '长图地址', en: 'Long image URL' } },
      {
        name: 'scale',
        type: 'number',
        default: '16 / 9',
        desc: { zh: '宽高比（不是缩放倍数）', en: 'Aspect ratio (not a zoom factor)' },
      },
      { name: 'alt', type: 'string', desc: { zh: '图片描述', en: 'Image alt' } },
      { name: 'class', type: 'string', desc: { zh: '附加类名', en: 'Extra class name' } },
    ],
  },
  {
    id: 'tooltip',
    group: 'basic',
    name: { zh: 'Tooltip 文字提示', en: 'Tooltip' },
    desc: {
      zh: '基于 @ew-color-picker/tooltip 的浮层提示：自动定位与翻转、四种触发方式、显示/隐藏延迟，样式映射到组件库令牌。',
      en: 'Powered by @ew-color-picker/tooltip: auto positioning and flipping, four triggers, show/hide delays, themed with library tokens.',
    },
    demo: () => <TooltipDemo />,
    more: {
      href: 'https://eveningwater.github.io/ew-color-picker/',
      label: { zh: '更多 API（@ew-color-picker/tooltip）', en: 'More API (@ew-color-picker/tooltip)' },
    },
    code: `import { Button, Icon, Tooltip } from 'ew-solid-ui'

<Tooltip content="Top tooltip">
  <Button>Top</Button>
</Tooltip>
<Tooltip content="Right tooltip" placement="right">
  <Button>Right</Button>
</Tooltip>
<Tooltip content="Click to trigger" trigger="click">
  <Button variant="ghost">Click</Button>
</Tooltip>
<Tooltip content={<span><Icon name="info" size="sm" /> Supports JSX</span>}>
  <Button variant="ghost">JSX content</Button>
</Tooltip>
<Tooltip content="Fly off" kbd="F">
  <Button variant="ghost">Shortcut</Button>
</Tooltip>`,
    demos: [
      {
        title: { zh: '延迟与浮层细节', en: 'Delays and popper details' },
        desc: {
          zh: 'showAfter / hideAfter 控制悬停延迟，effect 切换深浅配色，offset 调整间距，showArrow 可关闭箭头。',
          en: 'showAfter/hideAfter tune hover delays, effect switches light/dark, offset adjusts spacing and showArrow hides the arrow.',
        },
        demo: () => <TooltipDelayDemo />,
        code: `import { Button, InputField, Tooltip } from 'ew-solid-ui'

<Tooltip content="Appears instantly" showAfter={0}>
  <Button>No delay</Button>
</Tooltip>
<Tooltip content="Appears after a 500ms hover" showAfter={500} hideAfter={200}>
  <Button>500ms delay</Button>
</Tooltip>
<Tooltip content="Dark popper without an arrow" effect="dark" showArrow={false}>
  <Button variant="ghost">No arrow</Button>
</Tooltip>
<Tooltip content="16px gap from the trigger" offset={16}>
  <Button variant="ghost">offset</Button>
</Tooltip>
<Tooltip content="Appears on focus" trigger="focus">
  <InputField placeholder="Focus me" />
</Tooltip>`,
      },
      {
        title: { zh: '受控显示', en: 'Controlled visibility' },
        desc: {
          zh: '传 visible 后进入受控模式，组件只通过 onVisibleChange 通知，显示状态由使用方维护。',
          en: 'Passing visible makes it controlled: the component only reports via onVisibleChange and you own the state.',
        },
        demo: () => <TooltipControlledDemo />,
        code: `import { Button, StatusBadge, Tooltip } from 'ew-solid-ui'
import { createSignal } from 'solid-js'

const [open, setOpen] = createSignal(false)

<Tooltip content="Controlled tooltip" trigger="click" visible={open()} onVisibleChange={setOpen}>
  <Button>Click to trigger</Button>
</Tooltip>

// Outside clicks also report false, so avoid a toggle that negates the reported state
<Button variant="ghost" onClick={() => setOpen(true)}>Expand tooltip</Button>
<Button variant="ghost" onClick={() => setOpen(false)}>Collapse tooltip</Button>
<StatusBadge label={open() ? 'open' : 'closed'} tone={open() ? 'success' : 'muted'} />`,
      },
      {
        title: { zh: '透传底层选项', en: 'Forward vendor options' },
        since: '0.0.7',
        desc: {
          zh: 'options 会原样透传给 @ew-color-picker/tooltip，popperStyle / appendTo / triggerKeys / arrowOffset / autoClose / fallbackPlacements 等都能直接用；target、prefix 与 content 由组件接管。',
          en: 'options is forwarded as-is to @ew-color-picker/tooltip, so popperStyle, appendTo, triggerKeys, arrowOffset, autoClose, fallbackPlacements and more just work; target, prefix and content stay owned by this component.',
        },
        demo: () => <TooltipOptionsDemo />,
        code: `import { Button, Tooltip } from 'ew-solid-ui'

<Tooltip
  content="This popper is capped at 200px through options.popperStyle"
  options={{ appendTo: 'body', popperStyle: { maxWidth: '200px', padding: '10px 14px' } }}
>
  <Button variant="ghost">Custom popper style</Button>
</Tooltip>

<Tooltip content="Closes itself after 1.5s" trigger="click" options={{ autoClose: 1500 }}>
  <Button variant="ghost">Auto close in 1.5s</Button>
</Tooltip>`,
      },
    ],
    props: [
      { name: 'content', type: 'string | number | HTMLElement | JSX.Element | () => JSX.Element', desc: { zh: '提示内容：文本、HTML 字符串、DOM 节点或 JSX', en: 'Tooltip content: text, HTML string, DOM node or JSX' } },
      {
        name: 'kbd',
        type: 'string',
        desc: {
          zh: '快捷键徽标，显示在内容右侧（如 kbd="F"）；只做展示，绑定交给 useHotkey',
          en: 'Shortcut badge shown to the right of the content, e.g. kbd="F"; display-only, binding stays with useHotkey',
        },
      },
      { name: 'children', type: 'JSX.Element', desc: { zh: '触发元素', en: 'Trigger element' } },
      {
        name: 'class / hostClass',
        type: 'string',
        desc: {
          zh: '宿主 span 的类名，把 tooltip 放进 flex 行、标题等场景时用来覆盖布局',
          en: 'Class names on the host span, for layout overrides when placing a tooltip inside flex rows or headings',
        },
      },
      {
        name: 'hostStyle',
        type: 'JSX.CSSProperties',
        desc: {
          zh: '宿主 span 的内联样式，例如 display: contents 让宿主不参与布局',
          en: 'Inline styles for the host span, e.g. display: contents to keep it out of the layout',
        },
      },
      {
        name: 'options',
        type: 'Partial<TooltipOptions>',
        desc: {
          zh: '透传给 @ew-color-picker/tooltip 的其余选项（如 popperStyle / appendTo / teleported / triggerKeys / arrowOffset / autoClose / fallbackPlacements / persistent / ariaLabel / attrs / onShow / onHide），变化时同步到实例；弹窗或抽屉里可用 appendTo 挂到容器、popperStyle 调整 z-index 与宽度',
          en: 'Extra options forwarded to @ew-color-picker/tooltip (popperStyle, appendTo, teleported, triggerKeys, arrowOffset, autoClose, fallbackPlacements, persistent, ariaLabel, attrs, onShow, onHide…), synced to the instance on change; inside dialogs or drawers use appendTo to mount into the container and popperStyle to tune z-index and width',
        },
      },
      {
        name: 'placement',
        type: "'top' | 'bottom' | 'left' | 'right' | ...",
        default: "'top'",
        desc: { zh: '浮层位置', en: 'Placement' },
      },
      {
        name: 'effect',
        type: "'light' | 'dark'",
        default: "'light'",
        desc: { zh: '浮层配色', en: 'Visual effect' },
      },
      {
        name: 'trigger',
        type: "'hover' | 'click' | 'focus' | 'contextmenu'",
        default: "'hover'",
        desc: { zh: '触发方式；focus 跟随子元素（输入框、按钮等任意可聚焦节点）的焦点', en: 'Trigger mode; focus follows the focus of any focusable child such as an input or button' },
      },
      {
        name: 'visible',
        type: 'boolean',
        desc: { zh: '受控显示状态', en: 'Controlled visibility' },
      },
      {
        name: 'showAfter / hideAfter',
        type: 'number',
        desc: { zh: '显示 / 隐藏延迟（毫秒）', en: 'Show / hide delay in ms' },
      },
      { name: 'disabled', type: 'boolean', default: 'false', desc: { zh: '禁用提示', en: 'Disable tooltip' } },
    ],
  },

  {
    id: 'code-block',
    group: 'basic',
    name: { zh: 'CodeBlock 代码块', en: 'CodeBlock' },
    desc: {
      zh: '内置轻量高亮器的代码高亮块，内置复制按钮；省略 language 时自动检测，可切换为 highlight.js、Prism 或自研实现，颜色全部映射到主题令牌。',
      en: 'Code block backed by a built-in lightweight highlighter with a copy button; language is auto-detected when omitted, and the engine can be swapped for highlight.js, Prism or a custom one; all colors map to theme tokens.',
    },
    demo: () => (
      <CodeBlock
        language="tsx"
        title="TSX"
        code={`import { Button } from 'ew-solid-ui'

<Button variant="primary">Save</Button>`}
      />
    ),
    code: `import { CodeBlock } from 'ew-solid-ui'

<CodeBlock language="tsx" title="TSX" code={source} />
<CodeBlock language="bash" code="pnpm add ew-solid-ui" />
<CodeBlock language="json" copyable={false} wrap code={json} />`,
    demos: [
      {
        title: { zh: '折叠长代码', en: 'Collapsible code' },
        desc: {
          zh: 'collapsible 打开折叠开关，maxHeight 决定收起时高度，defaultExpanded 控制初始展开状态；传 open + onOpenChange 可以完全受控（文档站标题右侧的「全部展开 / 全部收起」就是这样实现的）。',
          en: 'collapsible enables the fold toggle, maxHeight sets the collapsed height and defaultExpanded the initial state; pass open + onOpenChange for full control (this is how the expand-all / collapse-all button next to the page title works).',
        },
        demo: () => <CodeBlockCollapsibleDemo />,
        code: `import { CodeBlock } from 'ew-solid-ui'

<CodeBlock
  language="ts"
  title="Collapsible code"
  code={source}
  collapsible
  maxHeight={150}
  defaultExpanded={false}
/>

// Controlled: expand or collapse every block from a single button
<CodeBlock
  code={source}
  collapsible
  open={open()}
  onOpenChange={setOpen}
/>`,
      },
      {
        title: { zh: '批量展开与收起', en: 'Expand and collapse in batches' },
        since: '0.0.7',
        desc: {
          zh: '每个代码块用自己的 index 维护展开状态，点它自己的「展开代码」只影响自己；上方按钮一次性写入所有 index，才会全部展开或收起。展开时会先量出真实高度再过渡 max-height，所以是平滑滑动。',
          en: 'Every block keys its state by index, so its own toggle only affects itself; the button above writes all indexes at once to expand or collapse everything. The real content height is measured before transitioning max-height, so the fold glides.',
        },
        demo: () => <CodeBlockBatchDemo />,
        code: `import { For, createSignal } from 'solid-js'
import { Button, CodeBlock, Icon } from 'ew-solid-ui'

const [openMap, setOpenMap] = createSignal({})
const allOpen = () => snippets.every((_, index) => openMap()[index])
const toggleAll = () =>
  setOpenMap(Object.fromEntries(snippets.map((_, index) => [index, !allOpen()])))

<Button size="sm" variant="ghost" onClick={toggleAll}>
  <Icon name={allOpen() ? 'chevron-up' : 'chevron-down'} size="sm" />
  {allOpen() ? 'Collapse all' : 'Expand all'}
</Button>

<For each={snippets}>
  {(item, index) => (
    <CodeBlock
      code={item.code}
      collapsible
      open={openMap()[index()] === true}
      onOpenChange={value => setOpenMap(map => ({ ...map, [index()]: value }))}
    />
  )}
</For>`,
      },
      {
        title: { zh: '隐藏 / 显示代码', en: 'Hide and show code' },
        desc: {
          zh: '想只看效果不看源码时，用一个信号配合 Show 把代码块整个卸载即可，不会留下空白占位；文档站标题右侧的「隐藏代码」就是这样实现的。',
          en: 'To read the demo without the source, toggle a signal and let Show unmount the code block entirely — no empty placeholder is left. This is how the Hide code button in the docs header works.',
        },
        demo: () => <CodeBlockHideDemo />,
        code: `import { Show, createSignal } from 'solid-js'
import { Button, CodeBlock, Icon } from 'ew-solid-ui'

const [visible, setVisible] = createSignal(true)

<Button size="sm" variant="ghost" onClick={() => setVisible(value => !value)}>
  <Icon name={visible() ? 'eye-off' : 'code'} size="sm" />
  {visible() ? 'Hide code' : 'Show code'}
</Button>

<Show when={visible()}>
  <CodeBlock language="tsx" code={source} />
</Show>`,
      },
      {
        title: { zh: '语言、自动检测与引擎切换', en: 'Languages, auto detection and engines' },
        since: '0.0.10',
        desc: {
          zh: 'language 决定高亮规则，省略时由内置高亮器自动检测；未知语言按纯文本。copyable={false} 隐藏复制按钮，wrap 让长行换行。需要更多语法时可切到 highlight.js，或替换为 Prism / 自研实现。',
          en: 'language selects the rules and is auto-detected when omitted; unknown languages fall back to plain text. copyable={false} hides the copy button, wrap soft-wraps lines. Switch to highlight.js for more grammars, or swap in Prism / a custom engine.',
        },
        demo: () => <CodeBlockLanguageDemo />,
        code: `import { CodeBlock, createPrismHighlighter, setDefaultCodeHighlighter } from 'ew-solid-ui'
import {
  highlightJsHighlighter,
  registerCodeLanguages,
} from 'ew-solid-ui/components/code-block/hljs'
import Prism from 'prismjs'

<CodeBlock language="bash" title="Install" copyable={false} code="pnpm add ew-solid-ui" />
<CodeBlock language="json" title="Theme config" code={json} />
<CodeBlock code={snippet} />  {/* 省略 language：自动检测 */}
<CodeBlock language="unknown-lang" title="Unregistered language" code={snippet} wrap />

// 切到 highlight.js 后再扩充语言
setDefaultCodeHighlighter(highlightJsHighlighter)
registerCodeLanguages({ rust })
// 或整体换成 Prism（也可通过 highlighter prop 只作用于单个实例）
setDefaultCodeHighlighter(createPrismHighlighter(Prism))`,
      },
      {
        title: { zh: '接入自定义高亮引擎', en: 'Plug in a custom highlighter' },
        since: '0.0.10',
        desc: {
          zh: 'highlighter 只影响当前实例，适合给单个代码块做特殊处理；setDefaultCodeHighlighter 则全局生效。createPrismHighlighter 把 Prism 适配到 CodeHighlighter 契约，语言别名沿用组件内置映射（ts → typescript 等）。',
          en: 'The highlighter prop only affects one instance, while setDefaultCodeHighlighter changes the global default. createPrismHighlighter adapts Prism to the CodeHighlighter contract and reuses the built-in aliases (ts → typescript, etc.).',
        },
        demo: () => <CodeBlockEngineDemo />,
        code: `import Prism from 'prismjs'
import {
  CodeBlock,
  createPrismHighlighter,
  escapeCodeHtml,
  setDefaultCodeHighlighter,
  type CodeHighlighter,
} from 'ew-solid-ui'

// 只影响单个实例：任何满足 CodeHighlighter 契约的对象都可以
const mini: CodeHighlighter = {
  id: 'mini',
  name: 'Mini',
  supports: () => true,
  highlight: (code, language) => ({
    html: escapeCodeHtml(code).replace(/\\b(const|import|return)\\b/g, '<span class="kw">$1</span>'),
    language: language ?? 'tsx',
  }),
}

<CodeBlock language="tsx" code={source} highlighter={mini} />

// 接入 Prism：Prism 由业务自己安装，组件库不新增依赖
<CodeBlock language="tsx" code={source} highlighter={createPrismHighlighter(Prism)} />

// 全局切换默认引擎，之后所有未传 highlighter 的代码块都走 Prism
setDefaultCodeHighlighter(createPrismHighlighter(Prism))`,
      },
    ],
    props: [
      {
        name: 'code',
        type: 'string',
        desc: { zh: '要高亮的源码', en: 'Source code to highlight' },
      },
      {
        name: 'language',
        type: 'string',
        default: "'自动检测'",
        desc: {
          zh: '省略时由内置高亮器自动检测；内置 ts / tsx / js / jsx / css / html / json / bash / md。需要更多语法时切到 highlight.js，再用 registerCodeLanguages 扩充；未知语言按纯文本展示',
          en: 'Auto-detected by the built-in highlighter when omitted; ships ts / tsx / js / jsx / css / html / json / bash / md. Switch to highlight.js and extend with registerCodeLanguages for more grammars; unknown languages render as plain text',
        },
      },
      {
        name: 'highlighter',
        type: 'CodeHighlighter',
        default: '内置轻量高亮器 / built-in lightweight',
        desc: {
          zh: '自定义高亮器；可用 setDefaultCodeHighlighter 全局切换，或 createPrismHighlighter(Prism) 接入 Prism',
          en: 'Custom highlighter; switch globally with setDefaultCodeHighlighter or plug Prism with createPrismHighlighter(Prism)',
        },
      },
      {
        name: 'title',
        type: 'string',
        desc: { zh: '头部标题，默认显示语言名', en: 'Header title, defaults to the language name' },
      },
      {
        name: 'copyable',
        type: 'boolean',
        default: 'true',
        desc: { zh: '是否展示复制按钮', en: 'Show the copy button' },
      },
      {
        name: 'wrap',
        type: 'boolean',
        default: 'false',
        desc: { zh: '长行换行（默认横向滚动）', en: 'Wrap long lines instead of horizontal scrolling' },
      },
      {
        name: 'collapsible',
        type: 'boolean',
        default: 'false',
        desc: { zh: '代码过长时展示折叠开关', en: 'Show a fold toggle for long snippets' },
      },
      {
        name: 'defaultExpanded',
        type: 'boolean',
        default: 'false',
        desc: { zh: '折叠状态下是否默认展开', en: 'Whether collapsed mode starts expanded' },
      },
      {
        name: 'open',
        type: 'boolean',
        desc: {
          zh: '受控的展开状态，配合 onOpenChange 可实现「全部展开 / 收起」',
          en: 'Controlled expanded state; pair with onOpenChange for expand-all / collapse-all',
        },
      },
      {
        name: 'onOpenChange',
        type: '(open: boolean) => void',
        desc: { zh: '展开状态变化回调', en: 'Called whenever the expanded state changes' },
      },
      {
        name: 'maxHeight',
        type: 'number',
        default: '200',
        desc: { zh: '收起时的可视高度（px）', en: 'Visible height when collapsed (px)' },
      },
      { name: 'class', type: 'string', desc: { zh: '附加类名', en: 'Extra class name' } },
    ],
  },
  {
    id: 'markdown',
    group: 'basic',
    name: { zh: 'Markdown 渲染', en: 'Markdown' },
    desc: {
      zh: 'marked 只做词法解析，节点交给 Solid 渲染；components 可以替换任意节点渲染，例如图片换成 EWImage 接入大图预览、代码块换成 CodeBlock 做高亮。',
      en: 'marked only tokenizes the source and Solid renders the nodes; components can replace any node renderer, e.g. images with EWImage preview or code blocks with CodeBlock highlighting.',
    },
    badge: { zh: '0.0.5 新增', en: 'New in 0.0.5' },
    demo: () => (
      <Markdown
        content={MARKDOWN_SAMPLE}
        components={{
          image: ({ src, alt }) => (
            <EWImage src={src} alt={alt} preview width="100%" height={200} />
          ),
          code: ({ code, lang }) => (
            <CodeBlock code={code} language={lang ?? 'ts'} copyable={false} />
          ),
          mathInline: ({ value }) => <code class="ew-markdown__code">{value}</code>,
          mathBlock: ({ value }) => <pre class="ew-markdown__pre">{value}</pre>,
          citation: ({ index }) => <sup>[{index}]</sup>,
        }}
      />
    ),
    code: `import { CodeBlock, EWImage, Markdown } from 'ew-solid-ui'

<Markdown
  content={markdown}
  components={{
    // 图片改用 EWImage：懒加载 + 点击大图预览
    image: ({ src, alt }) => <EWImage src={src} alt={alt} preview />,
    // 代码块改用 CodeBlock：语法高亮
    code: ({ code, lang }) => <CodeBlock code={code} language={lang ?? 'ts'} />,
    // 数学与引用：交给 KaTeX / 业务组件渲染
    mathInline: ({ value }) => <TeX value={value} />,
    mathBlock: ({ value }) => <TeX value={value} block />,
    citation: ({ index }) => <sup>[{index}]</sup>,
  }}
/>`,
    demos: [
      {
        title: { zh: '数学公式与引用', en: 'Math and citations' },
        since: '0.0.9',
        desc: {
          zh: 'mathInline / mathBlock 收到公式源码后交给 KaTeX 等渲染器；citation 收到引用序号，可渲染成上标或跳转链接。',
          en: 'mathInline and mathBlock receive raw formulas for KaTeX or any renderer; citation receives the reference index for a superscript or link.',
        },
        demo: () => (
          <Markdown
            content={MARKDOWN_MATH_SAMPLE}
            components={{
              mathInline: ({ value }) => <code class="ew-markdown__code">{value}</code>,
              mathBlock: ({ value }) => <pre class="ew-markdown__pre">{value}</pre>,
              citation: ({ index }) => <sup>[{index}]</sup>,
            }}
          />
        ),
        code: `const components = {
  // 行内公式
  mathInline: ({ value }) => <code>{value}</code>,
  // 块级公式：交给 KaTeX / MathJax
  mathBlock: ({ value }) => <TeX block>{value}</TeX>,
  // 引用序号
  citation: ({ index }) => <sup>[{index}]</sup>,
}

<Markdown content={markdown} components={components} />`,
      },
    ],
    props: [
      {
        name: 'content',
        type: 'string',
        desc: { zh: 'Markdown 源文本', en: 'Markdown source text' },
      },
      {
        name: 'components',
        type: 'MarkdownComponents',
        desc: {
          zh: '替换节点渲染：heading / paragraph / list / listItem / code / inlineCode / blockquote / hr / table / link / image / strong / em / del / mathInline / mathBlock / citation',
          en: 'Override node renderers: heading / paragraph / list / listItem / code / inlineCode / blockquote / hr / table / link / image / strong / em / del / mathInline / mathBlock / citation',
        },
      },
      {
        name: 'allowHtml',
        type: 'boolean',
        default: 'false',
        desc: { zh: '是否允许原始 HTML 直接插入，默认按纯文本展示', en: 'Insert raw HTML instead of showing it as plain text' },
      },
      {
        name: 'breaks',
        type: 'boolean',
        default: 'false',
        desc: { zh: '单个换行也渲染成 <br>', en: 'Render single newlines as <br>' },
      },
      {
        name: 'class / ...rest',
        type: 'string / HTMLAttributes',
        desc: {
          zh: 'class 与其余属性（id、style、data-*、事件等）都会透传到根节点',
          en: 'class plus all remaining attributes (id, style, data-*, events) are forwarded to the root element',
        },
      },
    ],
  },
  {
    id: 'theme-switcher',
    group: 'basic',
    name: { zh: 'ThemeSwitcher 主题切换', en: 'ThemeSwitcher' },
    desc: {
      zh: '读取 ThemeProvider 的 6 套主题并提供圆点 / 标签页 / 下拉三种形态，末尾还带一个「自定义」入口，可现场调主色与亮暗基底，不用再手写主题选择器。',
      en: 'Reads the six themes from ThemeProvider and offers dots, tabs or select variants, plus a trailing custom entry for editing the accent and light/dark base, so theme pickers are no longer hand-rolled.',
    },
    demo: () => <ThemeSwitcher />,
    code: `import { ThemeSwitcher } from 'ew-solid-ui'

<ThemeSwitcher />
<ThemeSwitcher variant="tabs" />
<ThemeSwitcher variant="select" />`,
    demos: [
      {
        title: { zh: '自定义主题', en: 'Custom theme' },
        since: '0.0.12',
        desc: {
          zh: '预设之后追加「自定义」入口：点击展开浮层面板，可调主色、底色、卡片与文字四个变量，改动即时生效并按 storageKey 持久化到 localStorage；重置会清空自定义值并回到经典主题。',
          en: 'A custom entry follows the presets: click to open its panel, then edit the accent, base, card and text variables. Changes apply instantly and persist to localStorage under the storageKey; reset clears them and returns to the classic theme.',
        },
        demo: () => (
          <div class="doc-col">
            <ThemeSwitcher />
            <ThemeSwitcher custom={false} />
          </div>
        ),
        code: `<ThemeSwitcher />
<ThemeSwitcher custom={false} />`,
      },
      {
        title: { zh: '标签页与下拉形态', en: 'Tabs and select variants' },
        since: '0.0.12',
        desc: {
          zh: 'variant="tabs" 复用 Tabs 的方向键与 roving tabindex，variant="select" 复用 Select 的下拉与键盘操作。',
          en: 'variant="tabs" reuses Tabs arrow keys and roving tabindex; variant="select" reuses Select dropdown and keyboard behavior.',
        },
        demo: () => (
          <div class="doc-col">
            <ThemeSwitcher variant="tabs" />
            <ThemeSwitcher variant="select" />
          </div>
        ),
        code: `<ThemeSwitcher variant="tabs" />
<ThemeSwitcher variant="select" />`,
      },
      {
        title: { zh: '自定义主题名', en: 'Custom labels' },
        since: '0.0.12',
        desc: {
          zh: 'labels 覆盖显示名，默认用主题自带的 name；aria-label 决定整组的可访问名称。',
          en: 'labels overrides the display names, which default to each theme name; aria-label names the whole group.',
        },
        demo: () => (
          <ThemeSwitcher
            labels={{
              classic: 'Classic',
              ink: 'Ink',
              mint: 'Mint',
              sakura: 'Sakura',
              sky: 'Sky',
              glass: 'Glass',
            }}
            aria-label="Theme"
          />
        ),
        code: `<ThemeSwitcher
  labels={{ classic: 'Classic', ink: 'Ink', mint: 'Mint' }}
  aria-label="Theme"
/>`,
      },
      {
        title: { zh: 'vendor 主题适配（useThemeSwitcher）', en: 'Vendor theme adapter (useThemeSwitcher)' },
        since: '0.0.12',
        desc: {
          zh: '复用 @ew-color-picker/theme 的模式管理：light / dark / system、系统偏好与持久化，再挂载 vendor 的 tabs / select / panel 形态。它驱动的是 --ewcp-* 令牌，本库 --ew-* 主题仍由 ThemeProvider 负责。想要 vendor 原样 API 时也可以直接从 `ew-solid-ui/theme/vendor` 取 `createThemePanel` / `createThemeTabs` / `createThemeSelect`。',
          en: 'Reuses @ew-color-picker/theme for light / dark / system mode, system preference and persistence, then mounts the vendor tabs / select / panel UI. It drives --ewcp-* tokens; the library --ew-* themes stay in ThemeProvider. For the vendor API verbatim, import createThemePanel / createThemeTabs / createThemeSelect from `ew-solid-ui/theme/vendor`.',
        },
        demo: () => <VendorThemeDemo />,
        code: `import { useThemeSwitcher } from 'ew-solid-ui'
import 'ew-solid-ui/styles/vendor/ew-color-picker-theme.css' // 按需方案单独引入 / standalone setup

function VendorTheme() {
  let host: HTMLDivElement | undefined
  const sw = useThemeSwitcher({
    variant: 'tabs',
    modes: ['light', 'dark', 'system'],
    storageKey: 'ew-vendor-theme',
    target: () => host,
  })
  return (
    <div
      ref={node => {
        host = node
        sw.el(node)
      }}
    />
  )
}

// 也可以用 vendor 原样 API：三种形态各带 UI 依赖，所以放在独立子路径
// Or use the vendor API verbatim: each variant ships its own UI deps, hence the sub-path
import { createThemePanel } from 'ew-solid-ui/theme/vendor'

const panel = createThemePanel({ el: '#theme', locale: 'zh' })
panel.setMode('dark')
panel.destroy()`,
      },
    ],
    props: [
      {
        name: 'variant',
        type: "'dots' | 'tabs' | 'select'",
        default: "'dots'",
        desc: { zh: '形态：圆点、标签页、下拉', en: 'Variant: dots, tabs or select' },
      },
      {
        name: 'labels',
        type: 'Record<string, string>',
        desc: { zh: '覆盖主题显示名，默认取主题的 name', en: 'Override theme labels; defaults to the theme name' },
      },
      {
        name: 'custom',
        type: 'boolean',
        default: 'true',
        desc: { zh: '是否在预设之后显示自定义主题入口', en: 'Show the custom theme entry after the presets' },
      },
      {
        name: 'aria-label',
        type: 'string',
        desc: { zh: '整组主题切换器的可访问名称，默认取 locale 的「主题」', en: 'Accessible name for the group, defaults to the locale "Theme" copy' },
      },
      {
        name: 'onChange',
        type: '(id: string) => void',
        desc: { zh: '切换后的回调，主题已由 ThemeProvider 持久化', en: 'Fires after switching; persistence stays in ThemeProvider' },
      },
      {
        name: 'class',
        type: 'string',
        desc: { zh: '追加到根节点的类名', en: 'Extra class names for the root' },
      },
    ],
  },

]
