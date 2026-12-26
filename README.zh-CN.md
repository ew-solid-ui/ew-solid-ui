# ew-solid-ui

**[English](./README.md) | 中文**

**Solid.js + TypeScript 组件库：91 个开箱即用组件 + ProTable / ProForm + ECharts 图表 + 完整后台脚手架，纯 CSS 令牌驱动，无 CSS-in-JS 运行时。**

```bash
pnpm add ew-solid-ui solid-js
```

- 91 个基础组件，覆盖表单、数据展示、导航、反馈、AI 对话与媒体
- 配套扩展包：`ew-solid-pro`（ProTable / ProForm / ProLayout / JsonSchemaForm 等）、`ew-solid-bits`（动效与动态背景）、`ew-solid-charts`（ECharts 图表）、`ew-solid-ui-admin`（一站式后台方案）
- 零业务依赖，可独立发布到 npm
- 统一设计令牌、统一 `ew-` 类命名空间
- 明暗主题 + 6 套主题（纸韵 / 墨夜 / 薄荷 / 樱粉 / 晴空 + 琉璃），切换只改一个 `data-theme` 属性
- 三层架构：纯函数 utils → 无头 hooks → 有样式组件
- 支持按需引入与 tree-shaking
- 内置 142 个图标（`Icon`）：139 个 24×24 描边图标 + GitHub / Gitee / GitCode 品牌图标，零运行时依赖
- 组件文案内置中文 / 英文，`LocaleProvider` 一行切换

**文档**（`pnpm docs:dev` 启动的本地文档站） · **[国内访问地址](https://ew-solid-ui.eveningwater.com/#/)** · **[Playground](https://ew-solid-ui.eveningwater.com/#/zh/playground)** · **[示例页](https://ew-solid-ui.eveningwater.com/examples/)** · **[完整后台演示](https://ew-solid-ui.eveningwater.com/full/)** · **[个人网站](https://www.eveningwater.com)**

- 仓库：https://github.com/ew-solid-ui/ew-solid-ui
- 文档站：`docs/` — `pnpm docs:dev` → http://localhost:5181
- 国内访问地址：https://ew-solid-ui.eveningwater.com/#/
- Playground（在线示例 + 内嵌在线编辑器）：https://ew-solid-ui.eveningwater.com/#/zh/playground
- 示例页：https://ew-solid-ui.eveningwater.com/examples/（本地：`pnpm dev` → http://localhost:5180）
- 完整后台演示：https://ew-solid-ui.eveningwater.com/full/（账号：`admin / admin123`、`viewer / viewer123`）
- 个人网站：https://www.eveningwater.com

![ew-solid-ui 演示：切换主题并浏览组件示例](https://raw.githubusercontent.com/ew-solid-ui/ew-solid-ui/main/docs/public/demo.gif)

## 目录

- [与其他方案的对比](#与其他方案的对比)
- [扩展包](#扩展包)
- [环境要求](#环境要求)
- [安装](#安装)
- [快速接入](#快速接入)
- [服务端渲染（SSR）](#服务端渲染ssr)
- [Solid 2.x 适配计划](#solid-2x-适配计划)
- [主题](#主题)
- [国际化](#国际化)
- [组件](#组件)
- [图标](#图标)
- [AutoImage 长图裁剪](#autoimage-长图裁剪)
- [代码高亮](#代码高亮)
- [无头组件（headless）](#无头组件headless)
- [ProComponents（可选包）](#procomponents可选包)
- [图表（可选包）](#图表可选包)
- [动效小品（可选包）](#动效小品可选包)
- [后台管理方案（可选包）](#后台管理方案可选包)
- [纯函数工具](#纯函数工具)
- [按需引入](#按需引入)
- [样式约定](#样式约定)
- [目录结构](#目录结构)
- [本地开发](#本地开发)
- [更新日志](#更新日志)
- [发布](#发布)
- [从 ew-article-system 迁移](#从-ew-article-system-迁移)
- [已知待办](#已知待办)

## 与其他方案的对比

ew-solid-ui 是刻意做成"有主张"的库：交付的是**带样式的、由令牌驱动的组件**，而不是无样式基元，所以表格、表单和主题在第一天就能用。这也是它和 Solid 生态里其他方案最主要的区别。

| | ew-solid-ui | Kobalte / Ark UI | Suid | Tailwind 系（Solid Bootstrap / Flowbite SolidJS / Mystic UI） |
| --- | --- | --- | --- | --- |
| 定位 | 91 个成品组件，外加 ProComponents、图表、动效与后台方案 | 无样式的可访问基元 | Material-UI（MUI）的 Solid 移植 | 用 Tailwind / Bootstrap 类名上样式 |
| 样式来源 | CSS 变量即设计令牌；6 套主题 + 亮 / 暗 / 跟随系统 / 自定义四种模式 | 自己配，通常是 Tailwind | MUI 主题体系 | Tailwind 或 Bootstrap 令牌 |
| 交付形态 | 主包 + `ew-solid-pro` / `ew-solid-charts` / `ew-solid-bits` / `ew-solid-ui-admin` | 单一包 | 单一包 | 单一包 |
| 起项目 | `pnpm create ew-solid-ui my-app --template full` | 自行搭建 | 自行搭建 | 自行搭建 |
| 文案 | 内置 zh-CN / en-US，`LocaleProvider` 一行切换 | 应用侧自行处理 | 应用侧自行处理 | 应用侧自行处理 |

### 什么情况下不要选 ew-solid-ui

- 你想要完全无样式的基元，自己往上搭设计体系 —— 选 Kobalte 或 Ark UI；
- 整个应用必须共用一套 Tailwind 令牌管线 —— Tailwind 系方案更合适；
- 你只需要一两个组件，不想引入一套设计体系。

> 表格只反映各项目在自己文档里声明的定位（[Kobalte](https://kobalte.dev/)、[Ark UI](https://ark-ui.com/)、[Suid](https://github.com/swordev/suid)、[Solid Bootstrap](https://solid-libs.github.io/solid-bootstrap/)、[Flowbite SolidJS](https://flowbite.com/docs/getting-started/solid-js/)、[Mystic UI](https://mystic-ui.vercel.app/)），时间点为 2026 年 12 月。它不是性能基准，这些项目也在持续演进，具体能力请以各自文档为准。

## 扩展包

| 包名 | 内容 | peerDependencies |
| --- | --- | --- |
| `ew-solid-ui` | 91 个有样式组件、6 套主题、中英文案、无头 hooks、纯函数工具、图标集 | `solid-js` ^1.9 |
| `ew-solid-pro` | `ProCard` / `ProDescriptions` / `ProTable` / `ProForm` / `ProList` / `ProLayout` / `JsonSchemaForm` | `ew-solid-ui`、`solid-js` |
| `ew-solid-bits` | 文字特效、Lottie 播放、边框光束与四种动态背景 | `solid-js`（`lottie-web` 可选） |
| `ew-solid-charts` | ECharts 封装：line / area / bar / pie / donut / scatter | `solid-js`（`echarts` 可选） |
| `ew-solid-ui-admin` | 后台布局、登录态、CRUD 页面与路由适配 | `ew-solid-ui`、`ew-solid-pro`、`ew-solid-bits`、`ew-solid-charts`、`solid-js`（`@solidjs/router` 可选） |
| `create-ew-solid-ui` | 一条命令生成工程骨架：`pnpm create ew-solid-ui`（后台模板），加 `--template full` 生成带 RBAC 的完整后台，`--template chat` 生成在线对话模板，`--template mini` 生成 Hello World 极简模板 | — |

`echarts`、`lottie-web`、`@solidjs/router` 都是可选 peer：不装也能用组件库的其它部分，只是对应能力不可用。

## 环境要求

- **Solid.js** `^1.9`（peerDependency，由宿主工程提供）
- **现代浏览器**：ES2020、CSS 自定义属性、`:focus-visible`；不支持 IE
- **Node.js 18+**：仅本地开发、文档站与构建需要

## 安装

```bash
pnpm add ew-solid-ui
# 想用 beta
pnpm add ew-solid-ui@beta
```

`solid-js` 是 peerDependency（`^1.9`），需由使用方提供。

## 快速接入

**1. 安装** —— 组件库本体 + `solid-js` peer：

```bash
pnpm add ew-solid-ui solid-js
```

**2. 引入一次样式** —— 全量，或只引需要的部分：

```ts
import 'ew-solid-ui/styles.css'            // 令牌 + 主题 + 全部组件
import 'ew-solid-ui/styles/core.css'       // 只有令牌与主题（按需方案）
import 'ew-solid-ui/components/button.css' // 单个组件，依赖的样式会自动带上
```

**3. 挂载全局容器** —— 主题、国际化、Toast 与确认框放在应用根部：

```tsx
import { render } from 'solid-js/web'
import { Button, ThemeProvider, LocaleProvider, Toasts, ConfirmHost, zhCN } from 'ew-solid-ui'
import 'ew-solid-ui/styles.css'

render(
  () => (
    <ThemeProvider defaultTheme="classic">
      <LocaleProvider locale={zhCN}>
        <Button variant="primary">开始使用</Button>
        <Toasts />
        <ConfirmHost />
      </LocaleProvider>
    </ThemeProvider>
  ),
  document.getElementById('root')!,
)
```

**4. 直接用组件** —— 全部有类型，受控与事件都走原生 props：

```tsx
import { createSignal } from 'solid-js'
import { Button, InputField, Modal } from 'ew-solid-ui'

const [open, setOpen] = createSignal(false)

<InputField label="名称" placeholder="请输入名称" />
<Button variant="primary" onClick={() => setOpen(true)}>
  保存
</Button>
<Modal open={open()} title="已保存" onClose={() => setOpen(false)}>
  数据已写入本地。
</Modal>
```

**5. 还需要更多？** ProComponents、图表、动效与后台方案都是独立包，见[扩展包](#扩展包)；
`pnpm create ew-solid-ui my-app --template full` 可以直接生成带路由、登录与 CRUD 页面的完整后台。

## 服务端渲染（SSR）

组件库以 CSR 为主，但组件在服务端渲染时不会访问 `window` / `document`，`renderToString` 不会抛错；`pnpm test:ssr` 会跑这份基线（`src/ssr/smoke.spec.tsx`）：

- **完整渲染**：纯展示组件，如 `Icon`、`Avatar`、`Tag`、`Card`、`Table`、`DataTable`、`List`、`Descriptions`、`Timeline`、`Tabs`、`Progress`、`Bubble`、`BubbleList`、`Welcome`
- **静态标记 + 挂载接管**：基于 `@ew-color-picker/*` 的交互控件，如 `Button`、`Checkbox`、`Switch`、`Select`、`InputField`、`NumberInput`、`Dropdown`、`DatePicker`、`ColorPicker`、`Conversations` 条目、`Sender` 按钮。服务端会在宿主节点里输出 vendor 的静态标记 —— 真实的 `ewcp-*` 类名、按钮文字与输入框初始值，而不是空占位；客户端挂载后由命令式实例接管，展开、输入、选择这类交互要等 hydration 之后才可用。

因此首屏 HTML 里已经有文案和输入值，SEO 与禁用 JS 的阅读场景没问题，缺的只是交互。SolidStart 里正常 hydration 即可，浏览器相关的派生状态放进 `onMount` / `createEffect`。

## Solid 2.x 适配计划

当前 ew-solid-ui 面向 Solid 1.x。对 Solid 2.x 的支持计划放在 **0.1.x**，并已预留 `solid-2` 分支，但**暂不进入开发**：Solid 2.x 本身和它的配套工具（`vite-plugin-solid`、SolidStart，以及本库依赖的各个生态包）都还在变动中，现在迁移等于一直追一个移动的目标。

- `0.0.x` 线继续为 Solid 1.x 迭代功能与修复；
- 等上游工具链稳定后，在 `solid-2` 分支上完成迁移，并以 `0.1.x` 发布；
- 上游进展以 [Solid 仓库](https://github.com/solidjs/solid) 的 2.0 说明为准。

## 主题

组件 CSS 只引用 `var(--ew-*)`，**主题 = 一组变量值**，切换主题不涉及任何组件选择器改动。

```tsx
import { ThemeSwitcher } from 'ew-solid-ui'

<ThemeSwitcher variant="dots" />
<ThemeSwitcher variant="tabs" />
```

| 主题 id | 名称 | 类型 |
|---|---|---|
| `classic` | 纸韵 | 浅色（默认） |
| `ink` | 墨夜 | 深色 |
| `mint` | 薄荷 | 浅色 |
| `sakura` | 樱粉 | 浅色 |
| `sky` | 晴空 | 浅色 |
| `glass` | 琉璃 | 浅色（玻璃质感，`styles/glass.css`） |

- 主题持久化 key 默认 `ew-ui-theme`，可通过 `<ThemeProvider storageKey="xxx">` 隔离多应用
- 深色主题会同时写入 `data-ew-dark` 属性，便于宿主工程写 `[data-ew-dark] .my-xxx`
- 运行时覆写单个变量：

```ts
import { setCssVar, removeCssVar } from 'ew-solid-ui'

setCssVar('--ew-accent', '#7c5cff')  // 立即生效
removeCssVar('--ew-accent')          // 回落到主题值
```

**防闪烁**：在 `index.html` 的 `<head>` 里同步读取 localStorage 并写 `data-theme`：

```html
<script>
  try {
    document.documentElement.setAttribute(
      'data-theme',
      localStorage.getItem('ew-ui-theme') || 'classic',
    )
  } catch (e) {}
</script>
```

## 国际化

组件内置中文与英文文案（表格空态、分页、日期面板、确认框、取色器按钮、密码强度等）。
默认中文，包一层 `LocaleProvider` 即可切换；显式传入的 props 永远优先于语言包。

```tsx
import { LocaleProvider, enUS, zhCN, type LocaleMessages } from 'ew-solid-ui'

<LocaleProvider locale={enUS}>
  <App />
</LocaleProvider>

// 自定义语言包：以 zhCN 为底，覆盖需要的分组
const ja: LocaleMessages = {
  ...zhCN,
  pagination: { ...zhCN.pagination, prev: '前へ', next: '次へ' },
}
```

也可以从 `ew-solid-ui/locale` 单独引入 `LocaleProvider / useLocale / zhCN / enUS / LocaleMessages`。

## 组件

| 组件 | 说明 |
|---|---|
| `Button` | 基于 `@ew-color-picker/button`：变体/尺寸/block，有 `href` 时渲染 `<a>` |
| `Typography` | `Text` / `Title` / `Paragraph` / `Link` 原子组件：语义色、强调、行内代码、省略与复制 |
| `IconText` | 图标 + 文字对齐原语：一行内居中、固定间距，图标对读屏隐藏 |
| `Space` | flex + gap 间距排列，支持方向、换行、对齐与 `split` |
| `Divider` | 横向 / 纵向分割线，支持虚线与带文案 |
| `Flex` | `display: flex` 薄封装：方向、换行、gap、对齐 |
| `Grid` | `Row` / `Col` 12 栅格，gutter 与 xs–xl 断点 |
| `Layout` | `Layout` / `Header` / `Sider` / `Content` / `Footer` 骨架，侧栏可折叠 |
| `Alert` | info / success / warning / error 提示条，支持描述、关闭与操作区 |
| `Tag` | 语义色、可关闭、可选中标签 |
| `Avatar` | 图片头像，失败回退文字/图标，圆形或方形 |
| `Empty` | 空状态，内置线性插图与操作区 |
| `Spin` | 独立加载指示器，或包裹内容时的遮罩 |
| `Skeleton` | 标题 / 头像 / 段落占位与微光动画 |
| `Form` | `createForm` + `Form` / `FormItem`：值、规则、校验与布局 |
| `Radio` | `Radio` / `RadioGroup`，支持选项数组或子元素、横向/纵向 |
| `Switch` | `role=switch` 开关，支持尺寸、加载态与文案 |
| `ThemeSwitcher` | 主题切换器，圆点 / 标签页 / 下拉三种形态，读取 `ThemeProvider` |
| `Slider` | 原生 range 滑块，渐变轨道与步长 |
| `SliderPro` | antd 风格自定义滑块：双滑块、刻度、Tooltip、垂直与键盘 |
| `Rate` | 星级评分，支持半星、再次点击清零与键盘操作 |
| `Tabs` | line / card 标签页，四向位置与方向键切换 |
| `Menu` | vertical / inline / horizontal 菜单，支持子菜单 |
| `Dropdown` | 基于 Tooltip 定位层的下拉菜单，点击/悬停触发与危险项 |
| `Drawer` | 四向滑入抽屉，Esc / 遮罩关闭 |
| `Popover` | 基于 Tooltip 的气泡卡片，标题与可移入内容 |
| `Descriptions` | 网格描述列表，支持跨列与边框形态 |
| `List` | antd 风格列表：`dataSource` / `renderItem`、`List.Item` + `List.Item.Meta`、头尾、栅格、分页、加载与空态 |
| `ListItem` | 条目容器，支持 `actions` / `extra`；`ListItem.Meta` 渲染头像、标题与描述 |
| `Statistic` | 数值统计，精度、千分位与前后缀 |
| `Progress` | 线性 / 环形进度条，状态与尺寸 |
| `Timeline` | 时间轴，语义色、图标与交替布局 |
| `Collapse` | 折叠面板，手风琴模式与禁用项 |
| `Upload` | 点击 / 拖拽上传，自定义请求、数量限制与进度 |
| `Tree` | 可展开树，选中、复选联动与半选态 |
| `Cascader` | 多列级联选择，支持清空与禁用项 |
| `TreeSelect` | 触发器 + 下拉树，单选或复选多选 |
| `Transfer` | 穿梭框，搜索、全选与半选 |
| `AutoComplete` | 输入过滤候选，键盘上下选择 |
| `Bubble` / `BubbleList` | 对话气泡与列表：角色对齐、四种外观、逐字输出、生成中动画、自动滚动 |
| `Sender` | 消息输入框：自动增高、Enter 发送、输入法安全、loading 切停止、可选语音输入 |
| `Conversations` | 会话列表：分组、选中态、更多操作复用 Dropdown |
| `Welcome` / `Prompts` | 对话首页欢迎区与提示词卡片组 |
| `Suggestion` | 快捷回复胶囊组，超出部分收进 Popover |
| `VideoPlayer` | 封装 `ew-video-player-pro`：进度 / 音量 / 倍速 / 清晰度 / 全屏、自定义按钮，HLS 按需加载 |
| `AudioPlayer` | 封装 `ew-audio-player`：播放列表、歌词、循环 / 单曲 / 随机模式 |
| `Segmented` | 分段控制器，radiogroup 语义 + 等宽滑块指示器 |
| `Carousel` | 轮播：滑动 / 渐隐 / 百叶窗 / 3D 四种效果，`loop` 无缝循环，自动播放、拖拽与四向指示点 |
| `Result` | 结果页：语义状态或 HTTP 状态码 + 标题 / 描述 / 操作区 |
| `FloatButton` | 视口悬浮操作按钮，可带 Tooltip，复用 Button |
| `BackTop` | 滚动超过阈值后出现的回到顶部按钮，复用 FloatButton |
| `Notification` | 右上角通知卡片堆叠：类型、操作区、key 覆盖、悬停暂停 |
| `Splitter` | 两栏拖动分栏，separator 支持方向键微调 |
| `Scrollbar` | 自定义滚动条：隐藏原生滚动条，按内容比例绘制滑块，支持拖动、轨道跳转、常显与原生模式 |
| `Affix` | 固钉：超过 offsetTop 转 fixed 并保留占位 |
| `Calendar` | 月历视图，可切月份网格，支持全屏与单元格自定义内容 |
| `InputOTP` | 分格验证码输入：自动前进、退格回退、粘贴分发、密文 |
| `Mentions` | 文本域 @ 提及：触发字符过滤、键盘选择、Shift+Enter 换行 |
| `Anchor` | 锚点导航：滚动高亮、嵌套子项、自定义滚动容器 |
| `Breadcrumb` | 面包屑：层级路径，支持链接、点击回调与自定义分隔符 |
| `Watermark` | Canvas 平铺水印：多行文字 / 图片、角度、间距、全屏 |
| `Masonry` | JS 测量列高的瀑布流：最短列优先、固定列 / 高度、响应式列数与间距、itemRender 与 onLayoutChange |
| `Canvas` | WebGL / 2D 容器：DPR 上限、尺寸自适应、后台暂停、上下文丢失恢复、SSR 占位与加载插槽 |
| `QRCode` | 二维码：qrcode 动态加载，纠错级别、配色、静区、失败降级 |
| `Tour` | 分步引导：聚光灯高亮、placement 定位、受控步数 |
| `LoadingOverlay` | 绝对定位加载遮罩：确定 / 不确定进度、百分比与淡出 |
| `ControlPanel` | schema 驱动的调参面板：heading / toggle / range / select / action 行、kbd 徽标、重置与持久化 |
| `InputField` / `PasswordField` / `TextareaField` | 单行输入基于 `@ew-color-picker/input`，多行保留原生 textarea 以支持自动增高；共用字段外壳、前后缀、错误与提示 |
| `Checkbox` | 基于 `@ew-color-picker/checkbox`：三态（`indeterminate`）、JSX label、表单属性 |
| `ChipGroup` | 受控 Chip / Tab 组，支持角标与 `allowEmpty` |
| `StatusBadge` | 通用语义徽章（`default` / `muted` / `primary` / `success` / `warning` / `danger`） |
| `Icon` | 内置 130 个 24×24 描边图标 + 3 个品牌图标 + 1 个多色插画，`name` / `size` / `color` / `spin` / `ariaLabel` |
| `CodeBlock` | 内置轻量高亮器的代码高亮块（tsx/css/html/json/bash/md），可选 highlight.js 入口，内置复制按钮，令牌主题 |
| `RichTextEditor` | adapter 模式富文本容器：contenteditable 兜底、wangEditor 适配器工厂、受控值、readOnly / disabled、loading 与错误插槽 |
| `CodeEditor` | adapter 模式代码编辑器：默认嵌入 ew-code-editor（postMessage 双向同步）、Monaco 适配器工厂、语言 / 主题切换、自动布局与受控值 |
| `Markdown` | 基于 marked 的 Markdown 渲染，每种节点的渲染都可替换（图片换 `EWImage` 预览、代码换 `CodeBlock` 高亮） |
| `Select` | 基于 `@ew-color-picker/select`：ARIA listbox、键盘导航、可 teleport 的下拉浮层 |
| `Tooltip` | 基于 `@ew-color-picker/tooltip` 的文字提示：自动定位、四种触发、主题化浮层 |
| `Modal` | Portal 挂载、Esc/遮罩关闭、滚动锁定、焦点还原 |
| `ConfirmHost` + `confirmDialog` | 命令式确认框，返回 `Promise<boolean>` |
| `Toasts` + `toast` | 基于 ew-message 的命令式提示：`success / error / info / warning`，点击关闭、自动消失 |
| `Card` | 通用卡片容器：标题区 / 封面 / 内容 / 操作区，PcMobData 移动端卡片基于它 |
| `DataTable` | 纯 PC 泛型表格：行选择、加载态与空态 |
| `PcMobData` | 组合组件：宽屏渲染 DataTable，窄屏渲染 Card 列表（支持 `hideOnMobile`） |
| `Pagination` | 省略号分页，支持每页条数切换、快速跳页、自定义统计与 `itemRender` |
| `DatePicker` / `TimePicker` / `DateTimePicker` | 自绘日历与时分面板 |
| `DateRangePicker` | 日期区间：两次点击选起止、区间高亮、悬停预览、年份跳转与可选范围 |
| `TimeRangePicker` | 时间区间：单面板同时选起止时分，倒序自动交换 |
| `DateTimeRangePicker` | 日期区间 + 时间区间组合，可只选日期或补全时间 |
| `ColorPicker` | 基于 [ew-color-picker](https://github.com/eveningwater/ew-color-picker) 封装：色相条 + 饱和度面板 + 预置色板 + HEX 编辑，`gradient` 可切换为渐变面板（色标增删、线性/径向、角度、插值） |
| `NumberInput` | 基于 `@ew-color-picker/input-number` 的数字输入：步进、精度、边界、变体与状态 |
| `EWImage` | 懒加载、骨架、失败兜底、点击大图预览（预览由 `ew-viewer` 提供缩放/旋转/翻转/全屏） |
| `AutoImage` | 长图按比例裁剪 + 悬停平移查看（`ew-auto-image`，支持 `scale`） |

```tsx
<PcMobData
  columns={[
    { key: 'title', title: '标题', field: 'title' },
    { key: 'status', title: '状态', render: row => <StatusBadge label={row.status} tone="success" /> },
    { key: 'updated', title: '更新时间', field: 'updated', hideOnMobile: true },
    { key: 'action', title: '操作', align: 'right', render: row => <Button variant="link">编辑</Button> },
  ]}
  data={rows}
  rowKey={row => row.id}
  selectable
  selectedKeys={selected()}
  onSelect={(key, checked) => toggle(key, checked)}
/>
```

`PcMobData` = `DataTable`（宽屏表格）+ `Card`（窄屏卡片）的组合：`hideOnMobile` 的列在卡片中不展示，
`actionKey`（默认 `action`）列单独渲染到卡片底部，最多展示 `mobileColumnCount`（默认 3）列。
只想要 PC 表格时直接用 `DataTable`。

## 图标

```tsx
import { Icon, iconPaths, brandIconPaths } from 'ew-solid-ui'

<Icon name="close" />
<Icon name="search" size="lg" />
<Icon name="warning" color="var(--ew-warn)" />
<Icon name="loading" spin />
<Icon name="success" ariaLabel="已完成" />
<Icon name="github" size="lg" color="#181717" />

// 多色插画：自带 viewBox、默认尺寸与逐节点配色
<Icon name="upload-picture" ariaLabel="拖拽上传" />

// 需要原始路径做自定义渲染时
const paths = iconPaths['chevron-down']
```

描边图标统一 24×24、1.75 线宽、`currentColor`；品牌图标是单路径实心标志。
多色插画（0.0.9 新增）放在 `picturePaths` 里：每个节点自带 `fill` / `stroke` / `transform`，
条目登记独立 `viewBox` 与默认尺寸，根节点不参与着色。
完整图标总览在文档站（`#/zh/basic` → 图标），`iconPaths` 的 key 始终是唯一来源：

```ts
Object.keys(iconPaths)      // 130 个描边图标
Object.keys(brandIconPaths) // github、gitee、gitcode
Object.keys(picturePaths)   // upload-picture
```

| 分类 | 图标名 |
| --- | --- |
| 导航 | `chevron-up/down/left/right`、`arrow-up/down/left/right`、`sort`、`menu` |
| 操作 | `close`、`check`、`plus`、`minus`、`edit`、`trash`、`copy`、`save`*、`share`*、`undo`*、`redo`*、`refresh`、`upload`、`download`、`search`、`filter`、`pin`、`more`、`dots-vertical`* |
| 状态反馈 | `loading`、`success`、`warning`、`error`、`info`、`help`*、`bell`、`message`、`volume`、`volume-x`* |
| 数据报表 | `chart`、`chart-pie`*、`dashboard`*、`activity`*、`trending-up`*、`trending-down`*、`table`*、`grid`、`list`、`layers`、`database` |
| 用户组织 | `user`、`user-plus`*、`users`*、`building`*、`briefcase`*、`key`*、`log-in`*、`log-out`*、`shield`、`lock`、`settings` |
| 交易电商 | `credit-card`*、`wallet`*、`money`*、`shopping-cart`*、`package`*、`truck`*、`receipt`*、`gift`*、`tag` |
| 设备网络 | `phone`*、`mobile`*、`printer`*、`wifi`*、`server`* |
| 媒体文件 | `play`*、`pause`*、`image`、`empty`、`file`、`folder`、`inbox`*、`archive`*、`clipboard`*、`qr-code`*、`cloud`、`history`* |
| 主题配色 | `sun`、`moon`、`palette`、`droplet`、`contrast`、`eyedropper`、`swap` |
| 沉浸式与 3D | `fullscreen`、`fullscreen-exit`、`gyroscope`、`camera-reset` |
| 工具与打击 | `bullet`、`shot`、`sledge`、`tape`、`glass-pane` |
| 业务语义 | `bulb`、`book`、`graduation-cap`、`puzzle`、`flame`、`trophy` |
| 品牌（实心） | `github`*、`gitee`*、`gitcode`* |
| 多色插画 | `upload-picture` |

> `*` 标记的是 **0.0.5** 新增的 43 个图标（40 个描边图标 + 3 个品牌图标），其余图标在 0.0.4 及更早版本已提供。四个沉浸式图标（`fullscreen`、`fullscreen-exit`、`gyroscope`、`camera-reset`）与五个工具图标（`bullet`、`shot`、`sledge`、`tape`、`glass-pane`）在 **0.0.12** 新增；三个音频图标（`music`、`disc`、`waveform`）与六个业务语义图标（`bulb`、`book`、`graduation-cap`、`puzzle`、`flame`、`trophy`）在 **0.0.13** 新增。

不传 `ariaLabel` 时 SVG 对读屏隐藏；单独承载语义的图标请补上可访问名称。

## AutoImage 长图裁剪

把长图（聊天截图、漫画、信息长图）按固定比例裁剪，鼠标悬停时在裁剪框内平移查看，底部进度条提示当前所在位置。封装 [`ew-auto-image`](https://eveningwater.github.io/ew-viewer/packages/auto-image.html)，厂商类名统一改用组件库令牌配色。

```tsx
import { AutoImage } from 'ew-solid-ui'

// 默认 16:9 裁剪
<AutoImage src="/long.png" alt="长图" />

// 更高的裁剪比例，悬停时在框内平移
<AutoImage src="/long.png" scale={2} />
```

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `src` | `string` | — | 长图地址（必填） |
| `scale` | `number` | `16 / 9` | 裁剪宽高比（不是缩放倍数），预览高度 = 宽度 / `scale` |
| `alt` | `string` | 厂商默认值 | 图片描述 |
| `class` | `string` | — | 挂到宿主元素上的额外类名 |

说明：

- 悬停交互由 `ew-auto-image@0.0.2` 提供（平移查看 + 底部进度条），组件库只补圆角、底色与进度条配色，见 `src/components/auto-image/auto-image.css`。
- `src` / `scale` 变化会重建厂商实例；包裹的 `div` 就是挂载容器，同一容器可放多个实例。
- 按需引入时用 `ew-solid-ui/components/auto-image.css`，已包含厂商样式。

## 代码高亮

```tsx
import { CodeBlock } from 'ew-solid-ui'

<CodeBlock language="tsx" title="TSX" code={source} />
<CodeBlock language="bash" code="pnpm add ew-solid-ui" />
<CodeBlock language="json" copyable={false} wrap code={json} />

// 代码过长时折叠，点击头部下方按钮展开 / 收起
<CodeBlock language="tsx" collapsible code={longSource} />
<CodeBlock language="tsx" collapsible defaultExpanded maxHeight={320} code={longSource} />
```

支持 `ts/tsx`、`js/jsx`、`css`、`html/vue/svg`、`json`、`bash`、`markdown`；未注册语言按转义后的纯文本展示。
颜色全部来自 `--ew-*` 令牌，6 套主题（含墨夜深色）自动适配。
`collapsible` 折叠态默认高度由 `maxHeight` 控制（默认 200px），底部开关文案随 `LocaleProvider` 切换中英文。

## 无头组件（headless）

```tsx
import { useSelect, useModal, useDatePicker, useDismiss } from 'ew-solid-ui/headless'

const select = useSelect({
  options: () => options,
  value,
  onChange: setValue,
})

<div ref={select.setRootRef}>
  <button {...select.getTriggerProps()}>{select.selected()?.label}</button>
  <Show when={select.open()}>
    <ul {...select.getMenuProps()}>
      <For each={options}>{(option, i) => <li {...select.getItemProps(option, i())}>{option.label}</li>}</For>
    </ul>
  </Show>
</div>
```

`Modal` / `DatePicker` 等有样式组件本身就是这些 hooks 的封装；`Select` 的交互改由 `@ew-color-picker/select` 提供，
`useSelect` 仍保留给需要完全自绘下拉的场景。

需要跨刷新保留的状态用 `useStorage`，它封装了 `ew-responsive-store` 并一并导出其低层 API：

```tsx
import { useStorage, StoreType } from 'ew-solid-ui/headless'

const { value, setValue, remove } = useStorage('demo-theme', 'light', { storage: StoreType.LOCAL })

setValue(prev => (prev === 'light' ? 'dark' : 'light'))
```

同 key 的实例共享一个管理器，组件之间与多标签页都会自动同步；SSR 与隐私模式下自动降级到内存。

不需要落盘的跨模块状态用 `createMemoryStore`：

```tsx
import { createEffect } from 'solid-js'
import { createMemoryStore } from 'ew-solid-ui/headless'

export const appStore = createMemoryStore({ count: 0, theme: 'light' as 'light' | 'dark' })

appStore.setState({ theme: 'dark' })               // 组件外也能写
appStore.setState(state => ({ count: state.count + 1 }))
appStore.getState()                                // 普通对象快照，可交给 IndexedDB / JSON
createEffect(() => console.log(appStore.state.count)) // 只订阅 count
```

`state` 是只读代理；`subscribe(listener, { immediate })` 在任何非空更新时回调，返回可重复调用的取消函数。
只做第一层合并，嵌套对象需要整体替换。

对话场景的状态机同样在 headless 层：

```tsx
import { createChat } from 'ew-solid-ui/headless'

const chat = createChat({
  request: ({ messages, signal }) =>
    fetch('/api/chat', { method: 'POST', body: JSON.stringify({ messages }), signal })
      .then(res => res.body!.pipeThrough(new TextDecoderStream())),
})

await chat.send('你好') // 流式追加到最后一条 assistant 消息
chat.abort()            // 中止，消息状态置为 done
```

需要更接近真实业务的后台，用 `pnpm create ew-solid-ui my-console --template full`：
RBAC 角色与权限、登录拦截、keep-alive 路由缓存、可切真实接口的 Mock 服务层，
以及用户 / 订单 / 商品完整业务闭环都已接好。

完整对话应用可以直接生成：`pnpm create ew-solid-ui my-chat --template chat`，
生成的工程与文档站 [AI 在线对话](https://ew-solid-ui.github.io/ew-solid-ui/#/zh/chat) 共用同一份源码，
会话列表、流式回答、Markdown 渲染、停止与重新生成、导出、主题切换都已接好。
没有 API Key 时是本地演示模式，填 Key 后直连真实模型。

如果只想要一个最小可运行工程，用 `pnpm create ew-solid-ui my-app --template mini`：
只生成 `src/App.tsx`（Hello, World + 一个按钮）、主题与 toast 宿主，没有路由、登录和额外依赖。

## ProComponents（可选包）

Schema 驱动、偏重业务的重型组件独立成包，内部全部复用基础组件：

```bash
pnpm add ew-solid-pro
```

```tsx
import { ProCard, ProForm, ProTable } from 'ew-solid-pro'
import 'ew-solid-pro/styles.css'

<ProTable
  title="成员列表"
  columns={columns}
  data={rows}
  rowKey={row => row.id}
  query={[{ name: 'name', label: '姓名' }]}
  onSearch={setQuery}
  pagination={{ page, pageSize: 10, total, onChange: setPage }}
/>
```

包含 `ProCard`（头像 / Tabs / 折叠 / 操作区）、`ProDescriptions`（schema + 自定义渲染）、
`ProForm`（字段 schema、栅格、显隐、内置操作）、`ProTable`（查询区、密度、分页）、
`ProList`（卡片列表 + 关键字筛选）与 `ProLayout`（侧栏导航 + 面包屑头部）。
它们组合的是 `ew-solid-ui` 的基础组件（`Button`、`InputField`、`Select`、`DataTable`、`Pagination`、
`List`、`Layout`、`Menu`、`Breadcrumb`）；安装 `ew-solid-pro` 后也可从 `ew-solid-ui/pro` 引入同一套 API。

### JSON Schema Form

`JsonSchemaForm` 把 JSON Schema 直接变成 ew-solid-ui 表单：控件是库内的 `InputField`、`TextareaField`、
`NumberInput`、`Select`、`Checkbox`、`Switch`，模板复用 `Button` 与 `Alert`，不引入 rjsf / React 运行时。

```tsx
import { JsonSchemaForm } from 'ew-solid-pro'

<JsonSchemaForm
  schema={{
    type: 'object',
    required: ['name'],
    properties: {
      name: { type: 'string', title: '名称' },
      role: { type: 'string', title: '角色', enum: ['开发', '设计'] },
      tags: { type: 'array', title: '标签', items: { type: 'string' } },
    },
  }}
  onSubmit={data => save(data)}
/>
```

支持：标量类型 + `enum`、嵌套 `object`（fieldset）、`array`（增删/排序）、`required`、
`minLength` / `maxLength` / `pattern`、`minimum` / `maximum`、`minItems` / `maxItems`、
`format: email / date / textarea`、`ui:order`、`ui:widget`、`ui:placeholder`、`ui:help`、
`ui:options`（`addable` / `removable` / `orderable`）、错误汇总与实时校验。

## 图表（可选包）

图表放在独立包里，ECharts 保持可选：

```bash
pnpm add ew-solid-charts echarts
```

```tsx
import { Chart } from 'ew-solid-charts'
import 'ew-solid-charts/styles.css'

<Chart
  type="line"
  categories={['一月', '二月', '三月']}
  series={[{ name: '访问量', data: [820, 932, 901] }]}
  height={280}
/>
```

支持六种类型（`line` / `area` / `bar` / `pie` / `donut` / `scatter`），配色与文字自动取自 `--ew-*` 令牌，
内置 `loading` / `empty` 状态，并提供 `options` 逃生口。安装 `ew-solid-charts` 后，
`ew-solid-ui/charts` 会转发同一套 API。

## 动效小品（可选包）

小而精的动效组件放在独立包里，零第三方依赖，**不随 `ew-solid-ui` 一起安装**——需要时再装：

```bash
pnpm add ew-solid-bits
```

```tsx
import { CountUp, Marquee, ShinyText } from 'ew-solid-bits'
import 'ew-solid-bits/styles.css'

<ShinyText>ew-solid-ui</ShinyText>
<CountUp value={1280} prefix="$" />
<Marquee content={() => <div>...</div>} />
```

包含 `ShinyText`、`GradientText`、`Marquee`、`SpotlightCard`、`CountUp`、`Typewriter`，
`Lottie` 动画播放、`BorderBeam` 边框流光，以及四种动态背景：`AuroraBackground`、`DotGridBackground`、`GridBeamsBackground`、`ParticleField`。Lottie 依赖可选的 `lottie-web`。
全部由令牌驱动并尊重 `prefers-reduced-motion`。`ew-solid-ui/bits` 会转发同一套 API，但同样需要先安装 `ew-solid-bits` 并引入它的样式。

## 后台管理方案（可选包）

`ew-solid-ui-admin` 在 `ew-solid-ui` + `ew-solid-pro` 之上提供可直接使用的后台骨架：

```bash
pnpm add ew-solid-ui-admin ew-solid-pro ew-solid-bits
```

本仓库内可直接启动本地示例（登录 / 布局 / 权限 / CRUD 全流程）：

```bash
pnpm dev:admin   # http://localhost:5186
```

```tsx
import { AdminProvider, AdminLayout, createAuth } from 'ew-solid-ui-admin'
import 'ew-solid-bits/styles.css'
import 'ew-solid-ui-admin/styles.css'

const auth = createAuth({ onSignIn: values => login(values) })

<AdminProvider>
  <AdminLayout
    title="运营后台"
    navItems={[{ key: '/dashboard', label: '仪表盘' }]}
    selectedKey="/dashboard"
    user={auth.user()}
  >
    {/* 页面内容 */}
  </AdminLayout>
</AdminProvider>
```

- `AdminLayout`：侧栏导航 + 面包屑 + 多页签 + 主题切换 + 用户下拉，移动端自动切为抽屉菜单
- `createAuth`：登录态、角色 / 权限判断与 localStorage 持久化；`AuthButton` 按角色 / 权限显隐按钮
- `LoginPage` / `PageContainer` / `DashboardPage` / `CrudTable` / `FormPage` / `DetailPage` / `ExceptionPage` 覆盖常见后台页面
- `CrudTable` 内置新建、编辑、删除与二次确认；`AdminProvider` 挂载确认弹窗与 toast 宿主

需要路由联动时使用 `ew-solid-ui-admin/router`（可选依赖 `@solidjs/router`），内置登录拦截、权限校验，
并按当前路由自动生成菜单、面包屑与页签：

```tsx
import { AdminRouter, type AdminRoute } from 'ew-solid-ui-admin/router'

const routes: AdminRoute[] = [
  { path: '/dashboard', meta: { title: '仪表盘' }, component: Dashboard },
  { path: '/users', meta: { title: '用户管理', roles: ['admin'] }, component: UserList },
]

<AdminRouter routes={routes} auth={auth} layout={{ title: '运营后台' }} />
```

## 纯函数工具

```ts
import { cn, parseDate, formatDate, buildCalendar, hexToHsl, readableTextColor } from 'ew-solid-ui'
```

全部无 DOM、无 Solid 依赖，可在 Node 环境独立单测。颜色工具（`hexToHsl`、`readableTextColor`、
`getColorBrightness` 等）的实现来自 `@ew-color-picker/utils`，HSL 的 `s / l` 为 0-100。

需要更多基础原语时（`isString` / `isNumber` / `clamp` / `debounce` / `throttle` / `on` / `off` /
`isHTMLElement` 等），直接使用 [`@ew-color-picker/utils`](https://www.npmjs.com/package/@ew-color-picker/utils)，
不要自己手写 `typeof` / `instanceof`：

```bash
pnpm add @ew-color-picker/utils
```

它本来就在本库的 `dependencies` 里，安装体积几乎不增加，且 `sideEffects: false`、只打进用到的函数。
但请把它写进你自己项目的 `package.json` —— 不要依赖包管理器的依赖提升：pnpm 的默认（isolated）布局下
根本解析不到，npm 下拿到的版本也不受你控制。`isHTMLElement` 走 `instanceof HTMLElement`，只能在客户端
（`onMount`、事件回调）调用。

## 按需引入

```ts
import { Button } from 'ew-solid-ui'
// 或
import { Button } from 'ew-solid-ui/components/button'
```

## 样式约定

- 所有 CSS 变量以 `--ew-` 前缀命名，定义见 `src/styles/tokens.css`
- 类名使用 BEM-like：`.ew-{component}`、`.ew-{component}--{modifier}`、`.ew-{component}__{element}`
- 组件 CSS 中不允许出现硬编码颜色，只能引用 `var(--ew-*)`
- 组件根节点不依赖全局 reset；需要时可额外引入 `ew-solid-ui/styles/reset.css`
- 组合组件复用基础组件（`Button`、`Checkbox`、`InputField`、`Icon`、`Modal` 等），不重写原生控件；
  现有 `Button` 变体接近时优先用它并用 CSS 收敛样式，而不是直接写 `<button>`

> 关于旧类名别名：首版**不内置** `.btn`、`.modal` 等旧类名。迁移期由宿主工程保留自有 CSS
> （配合下文的过渡层），避免组件库往全局注入可能冲突的选择器。

## 目录结构

```
src/
├── index.ts                # 统一出口
├── theme/                  # 令牌、预设主题、ThemeProvider、useTheme
├── locale/                 # LocaleProvider / useLocale / zhCN / enUS
├── headless/               # useSelect / useModal / useDatePicker / useDismiss / createChat / useFileView / useFileDrop / useVoiceInput
├── components/             # 有样式组件（每个目录含 xxx.tsx + xxx.css + index.ts）
├── utils/                  # cn / color / date 纯函数
└── styles/                 # tokens.css / themes.css / reset.css
    └── vendor/             # ew-color-picker 样式（.ewcp- 前缀，pnpm vendor:css 生成）
packages/
├── pro-components/         # ew-solid-pro：ProTable / ProForm / ProLayout 等
├── admin/                  # ew-solid-ui-admin：后台布局、登录、CRUD 页面与路由适配
├── ew-solid-bits/          # ew-solid-bits：动效与动态背景
├── ew-solid-charts/        # ew-solid-charts：ECharts 图表
└── cli/                    # create-ew-solid-ui：工程脚手架
examples/                   # 本地示例页（pnpm dev）
docs/                       # 官方文档站 + 在线 Playground（pnpm docs:dev）
scripts/                    # build-css.mjs / vendor-color-picker-css.mjs / release.mjs / verify-release.mjs / plan-release-tags.mjs
```

## 本地开发

```bash
pnpm install
pnpm dev            # examples 示例页（默认 http://localhost:5180）
pnpm docs:dev       # 文档站 + Playground（默认 http://localhost:5181）
pnpm dev:admin      # 后台示例（默认 http://localhost:5186）
pnpm typecheck      # tsc --noEmit
pnpm test           # vitest：组件、hooks、纯函数与后台工具
pnpm build          # tsup 产出 dist + 合并样式
pnpm docs:build     # 构建静态文档站到 docs-dist/
```

提交前的质量门槛：`pnpm typecheck` + `pnpm test`，当前覆盖 117 个测试文件 / 562 条用例，
包含组件层、无头 hooks、纯函数工具与后台工具。

文档站：https://ew-solid-ui.github.io/ew-solid-ui/ —— 每次 push 到 `main` 由 `Deploy Docs`
GitHub Actions 工作流自动构建部署。站点支持中 / 英切换、6 套主题实时预览、每个组件的示例与 API 表；
Playground 提供可交互示例，并通过 `ew-iframe-editor` 内嵌在线编辑器，切换示例时会把对应代码以 Solid TypeScript 注入编辑器。

在线编辑器的 Solid 模板通过 import map 从 npm（esm.sh）加载 `ew-solid-ui` 与各扩展包，
发版后无需额外部署静态产物。

构建产物：

| 文件 | 说明 |
|---|---|
| `dist/index.mjs` / `dist/index.cjs` | 主入口（ESM / CJS） |
| `dist/headless.mjs` | 无头 hooks 入口 |
| `dist/locale.mjs` | 文案入口（LocaleProvider / zhCN / enUS） |
| `dist/components/*.mjs` | 按组件引入的入口 |
| `dist/index.d.ts` | 类型声明 |
| `dist/styles.css` | 合并后的完整样式（含 ew-color-picker 的 vendor 样式） |
| `dist/styles/*.css` | tokens / themes / reset 单独引入 |
| `dist/styles/vendor/*.css` | ew-color-picker 样式（`.ewcp-` 前缀） |
| `dist/components/*.css` | 单个组件样式（`button` / `field` / `checkbox` / `select` / `color-picker` / `tooltip` / `number-input` 已内联各自 vendor 样式，自包含） |

### 基于 ew-color-picker 的组件

`Button`、`Checkbox`、`Select`、`InputField`、`PasswordField`、`ColorPicker`、`Tooltip`、`NumberInput`、`Toasts` 都不自研交互，
直接复用对应的 `@ew-color-picker/*` 或 `ew-message` 包（`TextareaField` 保留原生 textarea，因为 vendor 没有多行输入组件）：

- 依赖：`ew-color-picker`、`@ew-color-picker/{core,button,checkbox,select,input,input-number,tooltip,style,utils}`；Toast 另用 `ew-message`
- 样式通过 `pnpm vendor:css` 从 `@ew-color-picker/style` 生成到 `src/styles/vendor/`，
  并把 `.ew-` 前缀改写为 `.ewcp-`、`:root` 变量收敛到 `.ewcp-scope`，避免与库内 `.ew-*` 类冲突。
  产物：`ew-color-picker.css`（面板）、`ew-color-picker-{input,button,checkbox,select,tooltip,input-number}.css`、`ew-message.css`
- `src/styles/vendor/ew-color-picker-tokens.css` 把全部 `--ewcp-*` 变量桥接到本库 `--ew-*` 令牌，
  因此 6 套主题（含墨夜深色）无需逐条覆盖即可生效
- 升级 `ew-color-picker` 后需重新执行 `pnpm vendor:css`（`pnpm build` 已内置该步骤）
- 面板主题由 `color-picker.css` 完整接管：容器、色相条、滑块、SL 光标、输入框、模式切换、预置色块、
  清空/确定按钮、禁用与 focus-visible 全部映射到 `--ew-*` 令牌

Solid 包装层只负责生命周期、受控同步，以及把 JSX（`children`、`label`、`renderLabel`）渲染成 DOM 节点；
vendor 样式按需内联进各自的组件 CSS。

## 更新日志

版本变更记录在 [CHANGELOG.zh-CN.md](./CHANGELOG.zh-CN.md)（英文版见 [CHANGELOG.md](./CHANGELOG.md)），文档站也有一份：https://ew-solid-ui.github.io/ew-solid-ui/#/zh/changelog

## 发布

发布由 tag 驱动，进入 npm 之前会先完成整套校验。

1. 在功能 PR 里升目标包的版本号，并同时在 `CHANGELOG.md` 与 `CHANGELOG.zh-CN.md` 写同一版本段。
2. 合并到 `main`。Release Bot 校验版本号、tag 形态与双 CHANGELOG 后，自动创建
   `v0.0.10`（稳定版）或 `v0.0.10-beta.1`（beta）。
3. tag 触发 `Release`：构建、类型检查、测试，按固定顺序发布所有包并生成 npm provenance，
   再在干净目录安装真实产物做冒烟，最后创建 GitHub Release。

`package.json` 里**始终保存稳定版号**，beta 版本由发布流水线临时注入。本地
`pnpm release:beta` / `pnpm release:stable` 只是应急手段：它们会执行同一套
`verify-release.mjs` 校验，但不会生成 provenance。

| 版本类型 | 版本形态 | 安装命令 |
|---|---|---|
| beta | `vX.Y.Z-beta.N` tag | `npm install ew-solid-ui@beta` |
| nightly | `X.Y.Z-nightly.YYYYMMDD` | `npm install ew-solid-ui@nightly` |
| stable | `vX.Y.Z` tag | `npm install ew-solid-ui` |

beta 只发主包，若同时装了 `ew-solid-pro`，peer 区间不接受预发布号，需要
`npm i ew-solid-ui@beta --legacy-peer-deps`。每个 PR 还会生成 pkg.pr.new 预览包，
安装命令会直接评论在 PR 里。

## 从 ew-article-system 迁移

保留业务工程里的组件文件作为过渡层，逐个替换为 re-export，全部验证通过后再删除：

```tsx
// web/ew-article-system/src/components/Button.tsx
export { Button } from 'ew-solid-ui'
export type { ButtonProps } from 'ew-solid-ui'
```

## 已知待办

- 视觉回归：当前靠 `examples/` 与文档站手工验收，后续可接截图对比
- 发布流程无 CI，`npm publish` 依赖本地脚本（文档站已由 `Deploy Docs` 工作流自动部署）
