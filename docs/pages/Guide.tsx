import { For, Show } from 'solid-js'
import {
  Button,
  CodeBlock,
  Icon,
  enUS,
  useLocale,
  useTheme,
  zhCN,
  type LocaleMessages,
  type TableColumn,
} from 'ew-solid-ui'
import type { Lang, Localized } from '../types'
import { COMPONENT_COUNT } from '../version'
import { GuideTable } from '../components/GuideTable'

const HERO = {
  zh: {
    title: '一套完整的 Solid.js 组件库',
    sub: `${COMPONENT_COUNT} 个组件，外加 ProComponents（ProTable / ProForm / ProLayout / JsonSchemaForm）、bits 动效与 charts 图表；6 套主题、内置中英文文案、零 CSS-in-JS 运行时。`,
    install: '安装',
    quick: '快速开始',
    utilities: '工具函数',
    features: '特性',
  },
  en: {
    title: 'A complete component library for Solid.js',
    sub: `${COMPONENT_COUNT} components plus ProComponents (ProTable / ProForm / ProLayout / JsonSchemaForm), bits effects and ECharts charts — 6 themes, built-in zh/en copy, no CSS-in-JS runtime.`,
    install: 'Install',
    quick: 'Quick start',
    utilities: 'Utilities',
    features: 'Features',
  },
}

const FEATURES = [
  {
    icon: 'sun' as const,
    zh: { title: '6 套主题', desc: '纸韵 / 墨夜 / 薄荷 / 樱粉 / 晴空 / 琉璃，只切换 CSS 变量。' },
    en: { title: '6 themes', desc: 'Classic / Ink / Mint / Sakura / Sky / Glass, switched purely by CSS variables.' },
  },
  {
    icon: 'menu' as const,
    zh: { title: 'Headless Hooks', desc: 'useSelect / useModal / useDatePicker 只给行为与 a11y。' },
    en: { title: 'Headless hooks', desc: 'useSelect / useModal / useDatePicker expose behavior and a11y only.' },
  },
  {
    icon: 'info' as const,
    zh: { title: '组件内建 i18n', desc: 'zhCN / enUS 内置，LocaleProvider 一行切换。' },
    en: { title: 'Built-in i18n', desc: 'zhCN / enUS bundled, switch with a single LocaleProvider.' },
  },
  {
    icon: 'image' as const,
    zh: { title: '零运行时样式', desc: '纯 CSS + 设计令牌，可按需引入单组件样式。' },
    en: { title: 'No style runtime', desc: 'Plain CSS plus tokens; import per-component styles on demand.' },
  },
]

const QUICK_CODE = `// main.tsx
import { render } from 'solid-js/web'
import {
  ConfirmHost,
  LocaleProvider,
  ThemeProvider,
  Toasts,
  enUS,
} from 'ew-solid-ui'
import 'ew-solid-ui/styles.css'

render(
  () => (
    <ThemeProvider defaultTheme="classic">
      <LocaleProvider locale={enUS}>
        <App />
        <Toasts />
        <ConfirmHost />
      </LocaleProvider>
    </ThemeProvider>
  ),
  document.getElementById('root')!,
)`

const UTILS_CODE = `// 纯函数工具，无 DOM、无 Solid 依赖
import { cn, parseDate, formatDate, hexToHsl, readableTextColor } from 'ew-solid-ui'

// 更多基础原语来自厂商包，请把它写进你自己的 package.json
// pnpm add @ew-color-picker/utils
import { isString, clamp, debounce, on, off } from '@ew-color-picker/utils'`

/** 迁移对照表中的一行：源框架写法 → 本库写法 / One migration row: source framework to this library */
interface MigrationRow {
  legacy: string
  ew: string
  desc: Localized
}

const ANTD_ROWS: MigrationRow[] = [
  {
    legacy: 'Button type="primary"',
    ew: 'variant="primary"',
    desc: {
      zh: 'danger / ghost / link / text 也统一走 variant，type 只保留原生语义',
      en: 'danger / ghost / link / text also move to variant; type keeps the native meaning only',
    },
  },
  {
    legacy: 'Modal open / onCancel',
    ew: 'open / onClose',
    desc: { zh: '受控写法，关闭原因由使用方判断', en: 'Controlled; the consumer decides what a close means' },
  },
  {
    legacy: 'maskClosable / keyboard',
    ew: 'closeOnMask / closeOnEsc',
    desc: { zh: '遮罩与 Esc 的关闭开关', en: 'Toggles for closing on mask click and Escape' },
  },
  {
    legacy: 'Select showSearch / notFoundContent',
    ew: 'filterable / emptyText',
    desc: { zh: '搜索与空态文案', en: 'Search toggle and empty-state text' },
  },
  {
    legacy: 'Select onChange(value, option)',
    ew: 'onSelect(value)',
    desc: { zh: '只回传 value，需要 option 时用 renderLabel 或外部映射', en: 'Only the value comes back; use renderLabel or your own map for the option' },
  },
  {
    legacy: 'Tabs items / activeKey / tabPosition',
    ew: 'items / activeKey / position',
    desc: { zh: 'items 数组化，不再用子组件声明页签', en: 'Panels come as an items array instead of child components' },
  },
  {
    legacy: 'Table dataSource / columns',
    ew: 'data / columns',
    desc: { zh: 'columns 支持 render、field、sorter，与 antd 的列模型一致', en: 'Columns support render, field and sorter, matching the antd column model' },
  },
  {
    legacy: 'Pagination current',
    ew: 'page',
    desc: { zh: '页码字段改为 page，pageSize / total / onChange 同名', en: 'The page field is page; pageSize / total / onChange keep their names' },
  },
  {
    legacy: 'Tooltip open（v5）/ visible（v4）',
    ew: 'visible',
    desc: { zh: 'Tooltip 这一处保留 visible，Popover 才是 open', en: 'Tooltip keeps visible; Popover is the one using open' },
  },
  {
    legacy: 'Popover open / onOpenChange',
    ew: 'open / onOpenChange',
    desc: { zh: '展开状态完全受控，同时支持 trigger="click" | "hover"', en: 'Fully controlled, with trigger="click" | "hover"' },
  },
  {
    legacy: 'Dropdown menu={{ items }}',
    ew: 'items',
    desc: { zh: 'items 直接挂在 Dropdown 上，onSelect 回传 key', en: 'Items sit directly on Dropdown and onSelect returns the key' },
  },
  {
    legacy: 'Menu selectedKeys',
    ew: 'selectedKey / defaultSelectedKey',
    desc: { zh: '当前实现是单选字符串，多选需要外层自己维护', en: 'Selection is a single key; multi-select needs to be tracked outside' },
  },
  {
    legacy: 'Upload fileList',
    ew: 'files / defaultFiles',
    desc: { zh: '同样是受控数组，customRequest / beforeUpload 语义一致', en: 'Still a controlled array; customRequest / beforeUpload behave the same' },
  },
  {
    legacy: 'Switch checkedChildren',
    ew: 'checkedText / uncheckedText',
    desc: { zh: '开关两侧文案拆成两个属性', en: 'The two side labels are split into two props' },
  },
  {
    legacy: 'Form labelCol',
    ew: 'labelWidth',
    desc: { zh: '没有栅格列配置，标签宽度直接用长度值', en: 'No grid column config; the label width is a plain length' },
  },
  {
    legacy: 'Input',
    ew: 'InputField',
    desc: { zh: '输入框叫 InputField，避免和原生 Input 混淆', en: 'The text input is InputField, named apart from the native Input' },
  },
  {
    legacy: 'DatePicker.RangePicker',
    ew: 'DateRangePicker',
    desc: { zh: '日期 / 时间 / 日期时间三种范围各有独立组件', en: 'Date, time and datetime ranges each have their own component' },
  },
  {
    legacy: 'message.success(...)',
    ew: 'toast.success(...)',
    desc: { zh: '命令式调用，需要在根节点挂一次 <Toasts />', en: 'Imperative call; mount <Toasts /> once at the root' },
  },
]

const EP_ROWS: MigrationRow[] = [
  {
    legacy: 'v-model 双向绑定',
    ew: 'value + onInput / onSelect / onOpenChange',
    desc: { zh: '全部受控，没有 v-model；状态留在使用方的 signal 里', en: 'Everything is controlled; there is no v-model, state lives in your signal' },
  },
  {
    legacy: 'el-button type="primary" / plain',
    ew: 'variant="primary" / variant="plain"',
    desc: { zh: 'plain 直出原生元素，只保留交互底座', en: 'plain renders the native element with only the interaction base' },
  },
  {
    legacy: 'el-dialog v-model / @close',
    ew: 'Modal open / onClose',
    desc: { zh: '打开状态受控，关闭由 onClose 回写', en: 'Open state is controlled and onClose writes back' },
  },
  {
    legacy: 'close-on-click-modal / close-on-press-escape',
    ew: 'closeOnMask / closeOnEsc',
    desc: { zh: '遮罩与 Esc 的关闭开关', en: 'Toggles for closing on mask click and Escape' },
  },
  {
    legacy: 'el-select v-model + el-option',
    ew: 'Select value + options',
    desc: { zh: '选项用 options 数组，不再用子组件声明', en: 'Options come as an array instead of child components' },
  },
  {
    legacy: 'filterable / no-data-text / @change',
    ew: 'filterable / emptyText / onSelect',
    desc: { zh: 'filterable 同名，空态与变更回调改名', en: 'filterable keeps its name; the empty state and change callback are renamed' },
  },
  {
    legacy: 'el-input v-model',
    ew: 'InputField value + onInput(value, event)',
    desc: { zh: '输入回调同时给值和原生事件', en: 'The input callback hands back both the value and the native event' },
  },
  {
    legacy: 'el-form :model :rules + formRef.validate()',
    ew: 'createForm({ rules }) + form.validate()',
    desc: { zh: '校验规则挂在 createForm 上，validate / validateField 返回 Promise<boolean>', en: 'Rules live on createForm; validate / validateField return Promise<boolean>' },
  },
  {
    legacy: 'el-form-item prop',
    ew: 'FormItem name',
    desc: { zh: '字段名用 name，help / status 控制错误展示', en: 'The field is name, with help / status for error display' },
  },
  {
    legacy: 'el-table :data + el-table-column prop / label',
    ew: 'DataTable data + columns field / title',
    desc: { zh: '列定义是数组，不再用子组件', en: 'Columns are an array instead of child components' },
  },
  {
    legacy: 'el-table-column 的 scoped slot',
    ew: 'columns[].render',
    desc: { zh: 'render 返回 JSX，拿得到 row 与 index', en: 'render returns JSX and receives row plus index' },
  },
  {
    legacy: 'el-pagination current-page',
    ew: 'Pagination page',
    desc: { zh: '页码字段改为 page，pageSize / total / onChange 同名', en: 'The page field is page; pageSize / total / onChange keep their names' },
  },
  {
    legacy: 'el-tabs v-model + el-tab-pane',
    ew: 'Tabs activeKey + items',
    desc: { zh: '页签用 items 数组，activeKey 受控', en: 'Panels are an items array with a controlled activeKey' },
  },
  {
    legacy: 'el-tree :data node-key / show-checkbox',
    ew: 'Tree data + selectedKeys / checkable',
    desc: { zh: '选中是 keys 数组，默认展开用 defaultExpandedKeys 而不是 default-expand-all', en: 'Selection is a key array; expansion uses defaultExpandedKeys instead of default-expand-all' },
  },
  {
    legacy: 'el-date-picker type="daterange"',
    ew: 'DateRangePicker',
    desc: { zh: '日期 / 时间 / 日期时间三种范围各有独立组件', en: 'Date, time and datetime ranges each have their own component' },
  },
  {
    legacy: 'el-upload :file-list',
    ew: 'Upload files / defaultFiles',
    desc: { zh: '同样是受控数组，customRequest / beforeUpload 语义一致', en: 'Still a controlled array; customRequest / beforeUpload behave the same' },
  },
  {
    legacy: 'el-switch active-text',
    ew: 'Switch checkedText / uncheckedText',
    desc: { zh: '开关两侧文案拆成两个属性', en: 'The two side labels are split into two props' },
  },
  {
    legacy: 'el-tooltip / el-popover',
    ew: 'Tooltip visible / Popover open + onOpenChange',
    desc: { zh: '两处受控字段不同：Tooltip 是 visible，Popover 是 open', en: 'The controlled fields differ: visible on Tooltip, open on Popover' },
  },
  {
    legacy: 'ElMessage.success(...)',
    ew: 'toast.success(...)',
    desc: { zh: '命令式调用，需要在根节点挂一次 <Toasts />', en: 'Imperative call; mount <Toasts /> once at the root' },
  },
  {
    legacy: 'ElMessageBox.confirm(...)',
    ew: 'confirmDialog(...)',
    desc: { zh: '返回 Promise<boolean>，取消为 false', en: 'Returns Promise<boolean>, resolved false on cancel' },
  },
  {
    legacy: '@element-plus/icons-vue',
    ew: 'Icon name / registerIcon / paths',
    desc: { zh: '内置图标按名字取，业务图标用 registerIcon 或直接传 paths', en: 'Built-in icons come by name; product icons use registerIcon or raw paths' },
  },
  {
    legacy: '--el-color-primary / ElConfigProvider',
    ew: '--ew-accent / ThemeProvider + LocaleProvider',
    desc: { zh: '主题色是 CSS 变量，语言包由 LocaleProvider 注入', en: 'The accent is a CSS variable and the locale comes from LocaleProvider' },
  },
]

/**
 * 0.0.13 升级对照：三处破坏性默认值刻意保留，这里列出「坑 → 开关」。
 * 每行都提供中英双语，避免英文界面出现中文。
 * 0.0.13 upgrade map: three breaking defaults are kept on purpose, so this lists trap → escape hatch.
 * Every row is bilingual so the English UI never shows Chinese.
 */
interface UpgradeRow {
  trap: { zh: string; en: string }
  ew: string
  desc: { zh: string; en: string }
}

const UPGRADE_ROWS: UpgradeRow[] = [
  {
    trap: {
      zh: "useStorage('sso_token', '') 读到初始值",
      en: "useStorage('sso_token', '') reads the initial value",
    },
    ew: '{ raw: true }',
    desc: {
      zh: '默认仍按 JSON 解析；其它子系统写入的裸字符串要显式开启，raw 与 parse 类型互斥，silent 可关掉解析失败日志',
      en: 'Parsing is still JSON by default; raw strings written by other systems need the flag, raw and parse are mutually exclusive, and silent drops the parse-error log',
    },
  },
  {
    trap: {
      zh: 'Menu / Breadcrumb 点击整页刷新',
      en: 'Menu / Breadcrumb trigger a full page reload',
    },
    ew: 'onNavigate={item => item.href && navigate(item.href)}',
    desc: {
      zh: '只在传了 onNavigate 时拦截；修饰键、中键与 target="_blank" 照常新开窗口',
      en: 'Only intercepts when onNavigate is passed; modifier keys, middle clicks and target="_blank" still open a new tab',
    },
  },
  {
    trap: { zh: 'Menu 选中态要自己算', en: 'Menu selection has to be computed by hand' },
    ew: 'currentPath="/docs/api"',
    desc: {
      zh: '按 href 最长前缀匹配并写 aria-current；需要自定义规则时用 matchPath，selectedKey 优先级最高',
      en: 'Matches the longest href prefix and writes aria-current; use matchPath for custom rules, selectedKey still wins',
    },
  },
  {
    trap: {
      zh: 'Flex 的 gap / direction 盖不住媒体查询',
      en: 'Flex gap / direction cannot be overridden by media queries',
    },
    ew: "gap={{ base: 8, md: 16 }} / direction={{ base: 'column', md: 'row' }}",
    desc: {
      zh: '断点映射走 CSS 变量 + 媒体查询，SSR 首屏即正确；标量写法与旧版一样仍是内联样式',
      en: 'Breakpoint maps use CSS variables and media queries, correct on the first SSR paint; scalars stay inline as before',
    },
  },
  {
    trap: {
      zh: '换成 Text / Title 后颜色、字号变了',
      en: 'Colour and font size change after switching to Text / Title',
    },
    ew: 'inherit / as="span"',
    desc: {
      zh: '默认仍写主题色与字号；需要跟随父级时显式传 inherit（颜色、字号、字族、行高一起继承）',
      en: 'Theme colour and font size are still applied by default; pass inherit to follow the parent (colour, size, family and line height together)',
    },
  },
  {
    trap: {
      zh: '每页手写 width: min(1180px, 100% - 32px)',
      en: 'Every page hand-writes width: min(1180px, 100% - 32px)',
    },
    ew: '<Container>',
    desc: {
      zh: 'size / maxWidth / padding 走 CSS 变量，可嵌套复用，页面级 main 仍交给 LayoutContent',
      en: 'size / maxWidth / padding are CSS variables, safe to nest; the page-level main still belongs to LayoutContent',
    },
  },
  {
    trap: {
      zh: 'repeat(auto-fit, minmax(230px, 1fr)) 拼不出来',
      en: 'repeat(auto-fit, minmax(230px, 1fr)) cannot be expressed',
    },
    ew: 'templateColumns + templateGap',
    desc: {
      zh: 'Row 直通 CSS Grid 模板，子元素直接放内容，不再用 Col 的百分比宽度',
      en: 'Row passes the CSS Grid template straight through, children are plain elements and Col widths no longer apply',
    },
  },
  {
    trap: {
      zh: '歌词跟随直接摸 player.audio',
      en: 'Lyric following reaches into player.audio',
    },
    ew: 'onTimeUpdate + controllerRef',
    desc: {
      zh: 'AudioPlayer / VideoPlayer 提供同一组进度与播放态事件，controllerRef 给出 play / pause / seek',
      en: 'AudioPlayer and VideoPlayer expose the same progress and playing events; controllerRef hands out play / pause / seek',
    },
  },
  {
    trap: {
      zh: 'List 想还原带项目符号的清单',
      en: 'List needs to render a bulleted list again',
    },
    ew: 'variant="plain"',
    desc: {
      zh: '去掉包裹层、内边距与分隔线，仍是语义 li；List 与 List.Item 都可传',
      en: 'Drops the wrappers, padding and separators while staying a semantic li; available on List and List.Item',
    },
  },
  {
    trap: {
      zh: '只想用存储却打进整包',
      en: 'Only need storage but pull in the whole bundle',
    },
    ew: "import { useStorage } from 'ew-solid-ui/storage'",
    desc: {
      zh: '另有 ew-solid-ui/headless/* 逐个引入，主包导出保持不变',
      en: 'ew-solid-ui/headless/* imports helpers one by one; the main entry is unchanged',
    },
  },
]

export function Overview(props: { lang: Lang }) {
  const t = () => HERO[props.lang]

  const migrationColumns = (title: string): TableColumn<MigrationRow>[] => [
    { key: 'legacy', title, render: row => <code>{row.legacy}</code> },
    { key: 'ew', title: 'ew-solid-ui', render: row => <code>{row.ew}</code> },
    {
      key: 'desc',
      title: props.lang === 'zh' ? '说明' : 'Note',
      render: row => row.desc[props.lang],
    },
  ]

  const upgradeColumns = (): TableColumn<UpgradeRow>[] => [
    {
      key: 'trap',
      title: props.lang === 'zh' ? '仍然会踩到' : 'Still bites',
      render: row => <code>{row.trap[props.lang]}</code>,
    },
    {
      key: 'ew',
      title: props.lang === 'zh' ? '0.0.13 的开关' : '0.0.13 escape hatch',
      render: row => <code>{row.ew}</code>,
    },
    {
      key: 'desc',
      title: props.lang === 'zh' ? '说明' : 'Note',
      render: row => row.desc[props.lang],
    },
  ]

  return (
    <div class="doc-page">
      <section class="doc-hero">
        <p class="doc-hero__eyebrow">Solid.js · TypeScript · CSS Variables</p>
        <h1>ew-solid-ui</h1>
        <p class="doc-hero__sub">{t().title}</p>
        <p class="doc-hero__desc">{t().sub}</p>
        <div class="doc-row">
          <Button variant="primary" href={`#/${props.lang}/components`}>
            {props.lang === 'zh' ? '浏览组件' : 'Browse components'}
          </Button>
          <Button href={`#/${props.lang}/playground`} variant="ghost">
            Playground
          </Button>
        </div>
      </section>

      <section class="doc-section">
        <h2>{t().install}</h2>
        <CodeBlock language="bash" title="Terminal" code="pnpm add ew-solid-ui solid-js" />
        <p class="doc-note">
          {props.lang === 'zh'
            ? 'peerDependency 只有 solid-js ^1.9；样式有两种接法：全量引入 ew-solid-ui/styles.css（约 490 kB / gzip 100 kB），或按需引入——先引 ew-solid-ui/styles/core.css（reset + 令牌 + 主题 + vendor 变量桥接，约 16 kB），再引用到组件的 ew-solid-ui/components/*.css。core.css 已经把 --ewcp-* 桥接到本库令牌，按需文件顶部又 @import 了它依赖的组件（如 tabs 自动带上 button、icon），所以不需要再手工补 styles/vendor/*；只用到 5~10 个组件时，CSS 通常能压到 10 kB 左右（gzip）。'
            : 'The only peer dependency is solid-js ^1.9. For styles, either import ew-solid-ui/styles.css globally (about 490 kB / 100 kB gzip), or go on demand: import ew-solid-ui/styles/core.css (reset + tokens + themes + the vendor variable bridge, about 16 kB) and then the per-component files under ew-solid-ui/components/*.css. core.css already maps --ewcp-* onto the library tokens, and each on-demand file @imports the components it depends on (tabs brings its own button and icon), so styles/vendor/* needs no manual wiring; with 5~10 components the CSS usually lands around 10 kB gzip.'}
        </p>
      </section>

      <section class="doc-section">
        <h2>{t().quick}</h2>
        <CodeBlock language="tsx" code={QUICK_CODE} />
      </section>

      <section class="doc-section">
        <h2>{t().utilities}</h2>
        <CodeBlock language="ts" code={UTILS_CODE} />
        <p class="doc-note">
          {props.lang === 'zh'
            ? 'cn / 日期 / SSE / 颜色工具都无 DOM、无 Solid 依赖，可在 Node 里独立单测；颜色实现来自 @ew-color-picker/utils（HSL 的 s/l 为 0-100）。需要更多基础原语（isString / isNumber / clamp / debounce / throttle / on / off / isHTMLElement 等）时直接装 @ew-color-picker/utils，别手写 typeof / instanceof：它本来就在本库的 dependencies 里，安装体积几乎不变，sideEffects 为 false、只打进用到的函数。但请把它写进你自己项目的 package.json —— 不要依赖包管理器的提升，pnpm 的默认（isolated）布局下根本解析不到，npm 下拿到的版本也不受你控制；isHTMLElement 走 instanceof HTMLElement，只能在 onMount 或事件回调里调用。'
            : 'The cn / date / SSE / color helpers have no DOM and no Solid dependency, so they run and unit-test in plain Node; color helpers are implemented by @ew-color-picker/utils (HSL uses s / l in 0-100). For more primitives (isString / isNumber / clamp / debounce / throttle / on / off / isHTMLElement and so on) install @ew-color-picker/utils instead of hand-written typeof / instanceof checks: it is already in this library dependencies, installation size barely moves, and sideEffects: false keeps only the functions you use. Declare it in your own package.json all the same — do not rely on hoisting, since the default pnpm (isolated) layout cannot resolve it at all and under npm the resolved version is not yours to control. isHTMLElement uses instanceof HTMLElement, so call it on the client only, inside onMount or event handlers.'}
        </p>
      </section>

      <section class="doc-section">
        <h2>{t().features}</h2>
        <div class="doc-cards">
          <For each={FEATURES}>
            {feature => (
              <div class="doc-card">
                <Icon name={feature.icon} size="lg" color="var(--ew-accent)" />
                <h3>{feature[props.lang].title}</h3>
                <p>{feature[props.lang].desc}</p>
              </div>
            )}
          </For>
        </div>
      </section>

      <section class="doc-section">
        <h2>{props.lang === 'zh' ? '从 Ant Design / Element Plus 迁移' : 'Migrating from Ant Design / Element Plus'}</h2>
        <p class="doc-note">
          {props.lang === 'zh'
            ? '组件结构沿用 antd：Tabs / Menu / Dropdown / Select 用 items 数组，Table 用 columns + render，Modal 用 open / footer；命名又吸收了 Element Plus 的 filterable、labelWidth、colon 等细节。两边的经验都能直接用，真正需要改的是下面两张表里的字段。'
            : 'Structure follows antd: Tabs / Menu / Dropdown / Select take an items array, Table takes columns + render, Modal takes open / footer. Naming also borrows Element Plus details such as filterable, labelWidth and colon, so experience from either side carries over; the two tables below list what actually changes.'}
        </p>
        <h3>Ant Design</h3>
        <GuideTable columns={migrationColumns('Ant Design')} rows={ANTD_ROWS} rowKey={row => row.legacy} />
        <h3>Element Plus</h3>
        <GuideTable columns={migrationColumns('Element Plus')} rows={EP_ROWS} rowKey={row => row.legacy} />
        <p class="doc-note">
          {props.lang === 'zh'
            ? '统一约定：没有 v-model，全部受控——值用 value / checked / open / activeKey，变更用 onChange / onSelect / onOpenChange；列表型组件统一用 items 数组而非子组件声明；插槽用 children 与 render 类属性（renderLabel / render / footer），没有 render props 与 scoped slot。'
            : 'One convention throughout: no v-model, everything is controlled — value / checked / open / activeKey in, onChange / onSelect / onOpenChange out; list-like components take an items array instead of child components; slots are children plus render-style props (renderLabel / render / footer), with no render props or scoped slots.'}
        </p>
        <p class="doc-note">
          {props.lang === 'zh'
            ? '样式体系不同：antd 的 ConfigProvider token、Element Plus 的 --el-* 变量在这里都是 CSS 变量，用 ThemeProvider 切主题、setCssVar 覆写单个令牌，不存在 CSS-in-JS 运行时；国际化统一用 LocaleProvider 配 zhCN / enUS。'
            : 'Styling differs: antd ConfigProvider tokens and Element Plus --el-* variables both become CSS variables here, with ThemeProvider for themes and setCssVar for a single token, and no CSS-in-JS runtime; i18n always goes through LocaleProvider with zhCN / enUS.'}
        </p>
        <p class="doc-note">
          {props.lang === 'zh'
            ? '迁移时最该先适应的是响应式模型：Solid 的 props 是 getter，条件与列表用 Show / For 表达，没有 VDOM 重渲染，因此「组件本身怎么写」比「属性叫什么」更影响上手速度。'
            : 'The reactivity model is the part worth learning first: Solid props are getters, conditions and lists are expressed with Show / For, and there is no VDOM re-render, so how components are written matters more than what the props are called.'}
        </p>
      </section>

      <section class="doc-section">
        <h2>
          {props.lang === 'zh'
            ? '0.0.13 升级对照：默认值没变，开关在这里'
            : '0.0.13 upgrade map: the defaults stay, the escape hatches are here'}
        </h2>
        <p class="doc-note">
          {props.lang === 'zh'
            ? '三处破坏性默认值是有意保留的：useStorage 仍按 JSON 解析、Typography 仍写主题墨色与字号、Flex 仍把方向与 gap 写成内联样式。它们都是生态兼容锚点，升级后同样的坑还会踩到，只是现在有明确的开关。'
            : 'Three breaking defaults are kept on purpose: useStorage still parses JSON, Typography still applies the theme ink and font size, and Flex still writes direction and gap inline. They anchor ecosystem compatibility, so the same traps survive an upgrade — there is simply an explicit switch now.'}
        </p>
        <GuideTable columns={upgradeColumns()} rows={UPGRADE_ROWS} rowKey={row => row.ew} />
      </section>

      <section class="doc-section">
        <h2>{props.lang === 'zh' ? '服务端渲染（SSR）' : 'Server-side rendering (SSR)'}</h2>
        <p class="doc-note">
          {props.lang === 'zh'
            ? '纯展示类组件（Icon、Avatar、Tag、Card、DataTable、List、Descriptions、Timeline、Tabs、Progress、Bubble 等）可以直接 renderToString，渲染过程不访问浏览器全局。'
            : 'Presentational components (Icon, Avatar, Tag, Card, DataTable, List, Descriptions, Timeline, Tabs, Progress, Bubble and friends) render fine through renderToString and never touch browser globals.'}
        </p>
        <p class="doc-note">
          {props.lang === 'zh'
            ? '表单基础控件已经支持服务端降级：Button、Checkbox、Select、InputField、NumberInput 在服务端调用底层 renderStatic 输出静态标记，首屏就有按钮文字、选项与输入框；DatePicker、Sender、Conversations、Pagination 内部复用这些控件，触发器文字也会随之出现。'
            : 'Form controls now degrade on the server: Button, Checkbox, Select, InputField and NumberInput call the underlying renderStatic so the first response already contains button text, options and inputs. DatePicker, Sender, Conversations and Pagination reuse those controls, so their trigger labels come along.'}
        </p>
        <p class="doc-note">
          {props.lang === 'zh'
            ? '重型交互控件不做 SSR 适配：ColorPicker、SliderCaptcha 与播放器不会出现在需要 SEO 的首屏，服务端只保证不访问浏览器全局、不抛错，水合后正常工作。确实要放进公开页时，用 client-only 边界包裹即可，不需要为它们增加静态标记。'
            : 'Heavy interactive widgets are intentionally not SSR-adapted: ColorPicker, SliderCaptcha and the players never sit on a SEO-critical first screen. The server only guarantees they do not touch browser globals or throw; wrap them in a client-only boundary if they must appear on a public page.'}
        </p>
        <p class="doc-note">
          {props.lang === 'zh'
            ? '水合说明：客户端挂载时会先清空宿主节点里的静态标记，再交给底层实例，因此不会出现重复渲染。'
            : 'Hydration note: on mount the host node is cleared before the underlying instance is created, so the static markup never duplicates.'}
        </p>
      </section>
    </div>
  )
}

export function ThemeGuide(props: { lang: Lang }) {
  const { themeId, themes, setTheme } = useTheme()
  const labels = () =>
    props.lang === 'zh'
      ? Object.fromEntries(themes.map(theme => [theme.id, theme.name]))
      : { classic: 'Classic', ink: 'Ink', mint: 'Mint', sakura: 'Sakura', sky: 'Sky', glass: 'Glass' }

  return (
    <div class="doc-page">
      <h1>{props.lang === 'zh' ? '主题' : 'Themes'}</h1>
      <p class="doc-lead">
        {props.lang === 'zh'
          ? '主题就是一组 CSS 变量。ThemeProvider 只负责在 documentElement 上写 data-theme（深色主题额外写 data-ew-dark），组件选择器零改动。'
          : 'A theme is just a set of CSS variables. ThemeProvider only writes data-theme (plus data-ew-dark for dark themes) on documentElement; component selectors never change.'}
      </p>

      <div class="doc-theme-grid">
        <For each={themes}>
          {theme => (
            <Button
              variant="ghost"
              class={`doc-theme-card${themeId() === theme.id ? ' doc-theme-card--active' : ''}`}
              onClick={() => setTheme(theme.id)}
            >
              <span
                class="doc-theme-card__swatch"
                style={{ background: theme.vars['--ew-accent'] }}
              />
              <span class="doc-theme-card__name">{labels()[theme.id]}</span>
              <code>{theme.id}</code>
              <Show when={theme.dark}>
                <span class="doc-tag">dark</span>
              </Show>
            </Button>
          )}
        </For>
      </div>

      <p class="doc-note">
        {props.lang === 'zh'
          ? '琉璃（glass）是玻璃主题：页面底色是一层柔和渐变，卡片、弹层、输入框与按钮由 glass.css 加上背景模糊、内圈高光与斜向镜面。全量 styles.css 已内置；若用 core.css + 按组件 CSS，需要额外引入 ew-solid-ui/styles/glass.css。不支持 backdrop-filter 或系统开启“降低透明度”时会回退为实色表面。'
          : 'Glass is the translucent theme: the page is a soft gradient, while cards, popups, inputs and buttons get backdrop blur, an inner rim and a specular sheen from glass.css. It ships inside the full styles.css; with core.css plus per-component files, also import ew-solid-ui/styles/glass.css. Browsers without backdrop-filter, and users who enable reduced transparency, fall back to an opaque surface.'}
      </p>

      <CodeBlock
        language="tsx"
        code={`import { ThemeProvider, useTheme } from 'ew-solid-ui'

<ThemeProvider defaultTheme="classic" storageKey="my-app-theme">
  <App />
</ThemeProvider>

const { themeId, mode, themes, setTheme, setMode, setCustom, resetTheme, vars, isDark } = useTheme()
setTheme('ink')       // 预设配色 / a preset palette
setMode('system')     // 跟随系统 / follow the system
setCustom({ baseColor: '#2d8f73', background: '#f2faf5' })
document.body.style.background = vars()['--ew-paper'] ?? ''`}
      />

      <p class="doc-note">
        {props.lang === 'zh'
          ? '运行时覆写单个变量用 setCssVar：setCssVar("--ew-accent", "#2d8f73")。所有组件只引用 var(--ew-*)，因此不需要重编译样式。'
          : 'Override a single variable at runtime with setCssVar("--ew-accent", "#2d8f73"). Components only reference var(--ew-*), so no style rebuild is needed.'}
      </p>

      <p class="doc-note">
        {props.lang === 'zh'
          ? '主题模式有 light / dark / system / custom 四种，由 useTheme 的 mode / setMode 控制；system 跟随 prefers-color-scheme，持久化的值会跨标签同步。自定义主题走 setCustom 的语义输入：baseColor（必填）、textColor、background、scheme、gradient 等，颜色推导复用 @ew-color-picker/theme 的 deriveTokens，ThemeProvider 再把 --ewcp-* 映射成 --ew-accent / --ew-paper / --ew-card / --ew-ink / --ew-line 等全套 --ew-*，未推导的 shadow、glass 与语义色沿用明暗基底预设。宿主可直接读 vars()["--ew-paper"] 铺页面背景，用 isDark() 跟随深浅。'
          : 'Themes have four modes — light / dark / system / custom — driven by mode / setMode from useTheme; system follows prefers-color-scheme and persisted values sync across tabs. Custom themes take semantic input through setCustom: baseColor (required), textColor, background, scheme, gradient and more; color derivation reuses deriveTokens from @ew-color-picker/theme, and ThemeProvider maps --ewcp-* onto the full --ew-* set (--ew-accent, --ew-paper, --ew-card, --ew-ink, --ew-line…), while underived shadow, glass and semantic colors come from the light-dark baseline preset. Hosts can paint with vars()["--ew-paper"] and follow isDark().'}
      </p>

      <h2>{props.lang === 'zh' ? '设计令牌与组件变量' : 'Design tokens and component variables'}</h2>
      <p class="doc-note">
        {props.lang === 'zh'
          ? '主题之外还有三层可覆写：全局令牌（--ew-accent、--ew-font-size、--ew-radius-sm…）、语义别名（--ew-text-color、--ew-surface、--ew-border-color…），以及每个组件根节点上的组件变量（--ew-card-bg、--ew-card-radius、--ew-card-padding-x…）。'
          : 'Besides themes there are three override layers: global tokens (--ew-accent, --ew-font-size, --ew-radius-sm…), semantic aliases (--ew-text-color, --ew-surface, --ew-border-color…) and per-component variables declared on each component root (--ew-card-bg, --ew-card-radius, --ew-card-padding-x…).'}
      </p>
      <CodeBlock
        language="css"
        code={`/* 1. Global: replace base tokens and every component follows */
:root {
  --ew-accent: #2e6fb4;
  --ew-font-size: 15px;
  --ew-radius-sm: 6px;
}

/* 2. Scoped: only affects one region */
.dark-zone {
  --ew-surface: #212329;
  --ew-text-color: #e8e4dd;
}

/* 3. Component: override the variables declared on the component root */
.my-panel .ew-card {
  --ew-card-bg: transparent;
  --ew-card-border: transparent;
  --ew-card-radius: 0;
}`}
      />
      <p class="doc-note">
        {props.lang === 'zh'
          ? '组件变量命名统一为 --ew-<组件>-<属性>，每个组件样式都在根选择器里用注释块标出可定制项，可直接在 DevTools 里查看并覆写。'
          : 'Component variables follow the --ew-<component>-<property> naming, and each component stylesheet lists its customizable entries in a comment block at the root selector, so you can inspect and override them in DevTools.'}
      </p>

      <p class="doc-note">
        {props.lang === 'zh'
          ? '完整的全局令牌与 83 个组件的可定制变量清单，见侧栏「设计变量」。'
          : 'See “Design variables” in the sidebar for the full list of global tokens and customizable variables across 83 components.'}
      </p>

      <h2>{props.lang === 'zh' ? 'Shadow DOM 挂载' : 'Mounting inside Shadow DOM'}</h2>
      <p class="doc-note">
        {props.lang === 'zh'
          ? '组件样式不会自动进入 shadow root；不注入时按钮、输入框、下拉浮层会退回浏览器默认外观，--ew-* 变量与浮层样式也一起丢失。用 ?inline 引入样式插入 shadow root，并且必须排在页面样式之前，页面规则才能压过库的基础样式。'
          : 'Component CSS does not cross into a shadow root by itself; without injecting it, buttons, inputs and dropdowns fall back to browser defaults and the --ew-* variables and popup styles are lost. Import the CSS with ?inline, append it to the shadow root and keep it before your page styles so page rules can still override the base.'}
      </p>
      <CodeBlock
        language="ts"
        code={`import baseCss from 'ew-solid-ui/styles.css?inline'
// 只用 core + 按组件样式时逐个引入 / With core plus per-component files, import them one by one
import coreCss from 'ew-solid-ui/styles/core.css?inline'
import buttonCss from 'ew-solid-ui/styles/button.css?inline'

const host = document.createElement('div')
const shadow = host.attachShadow({ mode: 'open' })
const style = document.createElement('style')
style.textContent = baseCss
// 顺序：库样式在前，页面样式在后，后者才能覆盖前者
// Order: library styles first, page styles after, so the page can override the base
shadow.append(style, pageStyle, stage)`}
      />
      <p class="doc-note">
        {props.lang === 'zh'
          ? '浮层类组件（Popover / Tooltip / Select 下拉等）默认挂到 document.body，位于 shadow root 之外：要么在 document 里也保留一份库样式，要么把浮层容器一并放进 shadow 并在 :root 上重设 --ew-* 变量。'
          : 'Overlays (Popover / Tooltip / Select dropdowns and friends) mount on document.body, outside the shadow root: either keep a copy of the library CSS on the document, or bring the overlay container into the shadow and redefine the --ew-* variables on :root.'}
      </p>

      <p class="doc-note">
        {props.lang === 'zh'
          ? '需要按 JSON Schema 生成表单时，使用 ew-solid-pro 的 JsonSchemaForm（真实复用库内控件），见侧栏「JSON Schema 表单」。'
          : 'To render forms from a JSON Schema, use JsonSchemaForm from ew-solid-pro (it reuses the real library controls); see "JSON Schema Form" in the sidebar.'}
      </p>

      <h2>{props.lang === 'zh' ? '组件使用注意点' : 'Component caveats'}</h2>
      <p class="doc-note">
        {props.lang === 'zh'
          ? '下面几条是设计取舍或当前版本的已知限制，按对应写法处理即可，不用再各自加兜底。'
          : 'The notes below are deliberate trade-offs or known limits of the current version; follow them instead of adding per-project fallbacks.'}
      </p>

      <p class="doc-note">
        {props.lang === 'zh'
          ? 'Flex 会把 display: flex 写成内联样式（这是组件语义），优先级高于业务 CSS。想在某个断点收起区块，不要用 .app-tabs { display: none } 这类类选择器，改用媒体查询加 !important 或条件渲染。direction / vertical / gap 支持响应式对象，断点固定为 640 / 768 / 1024 / 1280；项目自己的布局断点建议对齐 768，沿用 700 这类中间值时 701–767 区间会和库错开。'
          : 'Flex writes display: flex as an inline style (that is its contract), so it wins over project CSS. To hide a block at a breakpoint do not rely on a class rule such as .app-tabs { display: none }; use a media query with !important or render conditionally. direction / vertical / gap accept responsive objects with the fixed breakpoints 640 / 768 / 1024 / 1280; align project breakpoints on 768, since an intermediate value like 700 leaves 701–767 out of sync.'}
      </p>
      <CodeBlock
        language="tsx"
        code={`<Flex direction={{ base: 'row', md: 'column' }} gap={12}>
  {/* md 起改竖排 / stacks vertically from md up */}
</Flex>

// 断点：640 / 768 / 1024 / 1280
// breakpoints: 640 / 768 / 1024 / 1280`}
      />

      <p class="doc-note">
        {props.lang === 'zh'
          ? 'Scrollbar 的自绘滑块依赖容器裁剪（overflow: hidden），因此内部就地定位的下拉、日期面板会被裁掉；需要溢出可见时改用 <Scrollbar native>，此时用原生滚动条、不裁剪容器。'
          : 'The custom Scrollbar relies on a clipping container (overflow: hidden), so inline-positioned dropdowns and date panels inside it get clipped; switch to <Scrollbar native> when overflow must stay visible — it uses the native scrollbar and does not clip.'}
      </p>

      <p class="doc-note">
        {props.lang === 'zh'
          ? 'Segmented 不传 minItemWidth 时每项等分宽度，中文长文案会被截断；按最长项实测宽度传入后进入 --sized 模式：固定项宽、容器横向滚动、thumb 跟随项宽。按最长文案自动定宽暂不支持（thumb 需要逐项测量）。'
          : 'Without minItemWidth every Segmented item shares the width equally and long labels get truncated; passing the measured width of the longest item switches on --sized (fixed item width, horizontal scrolling, thumb follows the item). Automatic sizing from the longest label is not supported because the thumb would need per-item measurement.'}
      </p>

      <p class="doc-note">
        {props.lang === 'zh'
          ? 'Select 的宿主 .ew-select-host 是 display: contents，不参与布局，给宿主写 width 不会生效；宽度写到内层 .ewcp-select。底层选项通过 vendorOptions 透传（appendTo、virtual 等），tooltip 与 clearable 也可以从 vendorOptions 覆盖。'
          : 'The Select host .ew-select-host is display: contents and takes no part in layout, so a width on the host has no effect; put it on the inner .ewcp-select. Vendor options are forwarded through vendorOptions (appendTo, virtual and so on), and tooltip / clearable can be overridden there as well.'}
      </p>

      <p class="doc-note">
        {props.lang === 'zh'
          ? '主包导出的组件都能被 tree-shake；对包体敏感时也可以直接走子路径，例如 import { Container } from "ew-solid-ui/components/container"。另外 Card / Modal 的 overflow: hidden 会裁剪就地定位的浮层：Select、DatePicker、TimePicker 及其范围版本、TreeSelect、Cascader、Mentions、AutoComplete 默认把面板挂到 document.body，需要面板跟随滚动容器、或嵌在 Popover / Dropdown 里避免被父浮层当成外部点击时，传 appendTo={false} 回到就地定位；放进 Modal / Drawer 时会自动并入该弹层的层级与焦点环，层级盖过遮罩、Tab 顺序也不会断开。'
          : 'Everything exported from the main entry is tree-shakable; for bundle-sensitive cases import by subpath instead, e.g. import { Container } from "ew-solid-ui/components/container". Also note Card / Modal clip inline-positioned popups through overflow: hidden: Select, DatePicker, TimePicker and their range variants, plus TreeSelect, Cascader, Mentions and AutoComplete, mount the panel on document.body by default; pass appendTo={false} when the panel should follow its scroll container, or when nesting inside a Popover / Dropdown that treats outside clicks as dismissal. Inside a Modal / Drawer the portalled panel joins that layer\'s own stacking level and focus loop, so it stays above the mask and the Tab order stays unbroken.'}
      </p>
    </div>
  )
}

const CUSTOM_LOCALE_CODE = `import { LocaleProvider, zhCN, type LocaleMessages } from 'ew-solid-ui'

const ja: LocaleMessages = {
  ...zhCN,
  pagination: { ...zhCN.pagination, prev: '前へ', next: '次へ' },
  datePicker: { ...zhCN.datePicker, today: '今日', weekdays: ['日', '月', '火', '水', '木', '金', '土'] },
}

<LocaleProvider locale={ja}>
  <App />
</LocaleProvider>`

export function I18nGuide(props: { lang: Lang; onLocale: (lang: Lang) => void }) {
  const t = useLocale()

  return (
    <div class="doc-page">
      <h1>{props.lang === 'zh' ? '国际化' : 'Internationalization'}</h1>
      <p class="doc-lead">
        {props.lang === 'zh'
          ? '组件内置中文与英文文案（表格空态、分页、日期面板、确认框、取色器按钮等）。用 LocaleProvider 切换，或传入自定义语言包。显式传入的 props 永远优先于语言包。'
          : 'Components ship with Chinese and English copy (empty states, pagination, date panels, confirm dialogs, color picker buttons…). Switch via LocaleProvider or pass a custom dictionary. Explicit props always win over the dictionary.'}
      </p>

      <div class="doc-row">
        <Button variant="primary" onClick={() => props.onLocale('en')}>
          English
        </Button>
        <Button onClick={() => props.onLocale('zh')}>中文</Button>
        <span class="doc-note">
          {props.lang === 'zh' ? '当前语言：' : 'Current locale: '}
          {props.lang === 'zh' ? '简体中文' : 'English'}
        </span>
      </div>

      <div class="doc-preview">
        <div class="doc-row">
          <span class="doc-note">{t.pagination.info(186, 2, 19)}</span>
        </div>
      </div>

      <h2>{props.lang === 'zh' ? '自定义语言包' : 'Custom dictionary'}</h2>
      <CodeBlock language="ts" code={CUSTOM_LOCALE_CODE} />

      <p class="doc-note">
        {props.lang === 'zh'
          ? `内置语言包：zhCN（${Object.keys(zhCN).length} 个分组）、enUS（${Object.keys(enUS).length} 个分组），类型为 LocaleMessages。`
          : `Bundled dictionaries: zhCN (${Object.keys(zhCN).length} groups) and enUS (${Object.keys(enUS).length} groups), typed as LocaleMessages.`}
      </p>
    </div>
  )
}
