---
title: 介绍
description: ew-solid-ui 的组成部分、安装方式、快速开始、从 Ant Design / Element Plus 迁移、0.0.13 升级对照与服务端渲染说明
---

**一套完整的 Solid.js 组件库。** 91 个组件，外加 ProComponents（ProTable / ProForm / ProLayout / JsonSchemaForm）、bits 动效与 charts 图表；6 套主题、内置中英文文案、零 CSS-in-JS 运行时。

线上页面顶部是主视觉与两个入口按钮（浏览组件、Playground）。按钮属于交互控件，这里不复现，见线上地址 https://ew-solid-ui.github.io/ew-solid-ui/#/zh/overview。

## 安装

```bash
pnpm add ew-solid-ui solid-js
```

peerDependency 只有 `solid-js ^1.9`；样式有两种接法：全量引入 `ew-solid-ui/styles.css`（约 490 kB / gzip 100 kB），或按需引入——先引 `ew-solid-ui/styles/core.css`（reset + 令牌 + 主题 + vendor 变量桥接，约 16 kB），再引用到组件的 `ew-solid-ui/components/*.css`。`core.css` 已经把 `--ewcp-*` 桥接到本库令牌，按需文件顶部又 `@import` 了它依赖的组件（如 tabs 自动带上 button、icon），所以不需要再手工补 `styles/vendor/*`；只用到 5~10 个组件时，CSS 通常能压到 10 kB 左右（gzip）。

## 快速开始

```tsx
// main.tsx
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
)
```

## 特性

### 6 套主题

纸韵 / 墨夜 / 薄荷 / 樱粉 / 晴空 / 琉璃，只切换 CSS 变量。

### Headless Hooks

useSelect / useModal / useDatePicker 只给行为与 a11y。

### 组件内建 i18n

zhCN / enUS 内置，LocaleProvider 一行切换。

### 零运行时样式

纯 CSS + 设计令牌，可按需引入单组件样式。

## 从 Ant Design / Element Plus 迁移

组件结构沿用 antd：Tabs / Menu / Dropdown / Select 用 items 数组，Table 用 columns + render，Modal 用 open / footer；命名又吸收了 Element Plus 的 filterable、labelWidth、colon 等细节。两边的经验都能直接用，真正需要改的是下面两张表里的字段。

### Ant Design

| Ant Design | `ew-solid-ui` | 说明 |
| --- | --- | --- |
| `Button type="primary"` | `variant="primary"` | danger / ghost / link / text 也统一走 variant，type 只保留原生语义 |
| `Modal open / onCancel` | `open / onClose` | 受控写法，关闭原因由使用方判断 |
| `maskClosable / keyboard` | `closeOnMask / closeOnEsc` | 遮罩与 Esc 的关闭开关 |
| `Select showSearch / notFoundContent` | `filterable / emptyText` | 搜索与空态文案 |
| `Select onChange(value, option)` | `onSelect(value)` | 只回传 value，需要 option 时用 renderLabel 或外部映射 |
| `Tabs items / activeKey / tabPosition` | `items / activeKey / position` | items 数组化，不再用子组件声明页签 |
| `Table dataSource / columns` | `data / columns` | columns 支持 render、field、sorter，与 antd 的列模型一致 |
| `Pagination current` | `page` | 页码字段改为 page，pageSize / total / onChange 同名 |
| `Tooltip open（v5）/ visible（v4）` | `visible` | Tooltip 这一处保留 visible，Popover 才是 open |
| `Popover open / onOpenChange` | `open / onOpenChange` | 展开状态完全受控，同时支持 trigger="click" \| "hover" |
| `Dropdown menu={{ items }}` | `items` | items 直接挂在 Dropdown 上，onSelect 回传 key |
| `Menu selectedKeys` | `selectedKey / defaultSelectedKey` | 当前实现是单选字符串，多选需要外层自己维护 |
| `Upload fileList` | `files / defaultFiles` | 同样是受控数组，customRequest / beforeUpload 语义一致 |
| `Switch checkedChildren` | `checkedText / uncheckedText` | 开关两侧文案拆成两个属性 |
| `Form labelCol` | `labelWidth` | 没有栅格列配置，标签宽度直接用长度值 |
| `Input` | `InputField` | 输入框叫 InputField，避免和原生 Input 混淆 |
| `DatePicker.RangePicker` | `DateRangePicker` | 日期 / 时间 / 日期时间三种范围各有独立组件 |
| `message.success(...)` | `toast.success(...)` | 命令式调用，需要在根节点挂一次 `<Toasts />` |

### Element Plus

| Element Plus | `ew-solid-ui` | 说明 |
| --- | --- | --- |
| `v-model 双向绑定` | `value + onInput / onSelect / onOpenChange` | 全部受控，没有 v-model；状态留在使用方的 signal 里 |
| `el-button type="primary" / plain` | `variant="primary" / variant="plain"` | plain 直出原生元素，只保留交互底座 |
| `el-dialog v-model / @close` | `Modal open / onClose` | 打开状态受控，关闭由 onClose 回写 |
| `close-on-click-modal / close-on-press-escape` | `closeOnMask / closeOnEsc` | 遮罩与 Esc 的关闭开关 |
| `el-select v-model + el-option` | `Select value + options` | 选项用 options 数组，不再用子组件声明 |
| `filterable / no-data-text / @change` | `filterable / emptyText / onSelect` | filterable 同名，空态与变更回调改名 |
| `el-input v-model` | `InputField value + onInput(value, event)` | 输入回调同时给值和原生事件 |
| `el-form :model :rules + formRef.validate()` | `createForm({ rules }) + form.validate()` | 校验规则挂在 createForm 上，validate / validateField 返回 `Promise<boolean>` |
| `el-form-item prop` | `FormItem name` | 字段名用 name，help / status 控制错误展示 |
| `el-table :data + el-table-column prop / label` | `DataTable data + columns field / title` | 列定义是数组，不再用子组件 |
| `el-table-column 的 scoped slot` | `columns[].render` | render 返回 JSX，拿得到 row 与 index |
| `el-pagination current-page` | `Pagination page` | 页码字段改为 page，pageSize / total / onChange 同名 |
| `el-tabs v-model + el-tab-pane` | `Tabs activeKey + items` | 页签用 items 数组，activeKey 受控 |
| `el-tree :data node-key / show-checkbox` | `Tree data + selectedKeys / checkable` | 选中是 keys 数组，默认展开用 defaultExpandedKeys 而不是 default-expand-all |
| `el-date-picker type="daterange"` | `DateRangePicker` | 日期 / 时间 / 日期时间三种范围各有独立组件 |
| `el-upload :file-list` | `Upload files / defaultFiles` | 同样是受控数组，customRequest / beforeUpload 语义一致 |
| `el-switch active-text` | `Switch checkedText / uncheckedText` | 开关两侧文案拆成两个属性 |
| `el-tooltip / el-popover` | `Tooltip visible / Popover open + onOpenChange` | 两处受控字段不同：Tooltip 是 visible，Popover 是 open |
| `ElMessage.success(...)` | `toast.success(...)` | 命令式调用，需要在根节点挂一次 `<Toasts />` |
| `ElMessageBox.confirm(...)` | `confirmDialog(...)` | 返回 `Promise<boolean>`，取消为 false |
| `@element-plus/icons-vue` | `Icon name / registerIcon / paths` | 内置图标按名字取，业务图标用 registerIcon 或直接传 paths |
| `--el-color-primary / ElConfigProvider` | `--ew-accent / ThemeProvider + LocaleProvider` | 主题色是 CSS 变量，语言包由 LocaleProvider 注入 |

统一约定：没有 v-model，全部受控——值用 value / checked / open / activeKey，变更用 onChange / onSelect / onOpenChange；列表型组件统一用 items 数组而非子组件声明；插槽用 children 与 render 类属性（renderLabel / render / footer），没有 render props 与 scoped slot。

样式体系不同：antd 的 ConfigProvider token、Element Plus 的 `--el-*` 变量在这里都是 CSS 变量，用 ThemeProvider 切主题、setCssVar 覆写单个令牌，不存在 CSS-in-JS 运行时；国际化统一用 LocaleProvider 配 zhCN / enUS。

迁移时最该先适应的是响应式模型：Solid 的 props 是 getter，条件与列表用 Show / For 表达，没有 VDOM 重渲染，因此「组件本身怎么写」比「属性叫什么」更影响上手速度。

## 0.0.13 升级对照：默认值没变，开关在这里

三处破坏性默认值是有意保留的：useStorage 仍按 JSON 解析、Typography 仍写主题墨色与字号、Flex 仍把方向与 gap 写成内联样式。它们都是生态兼容锚点，升级后同样的坑还会踩到，只是现在有明确的开关。

| 仍然会踩到 | 0.0.13 的开关 | 说明 |
| --- | --- | --- |
| `useStorage('sso_token', '') 读到初始值` | `{ raw: true }` | 默认仍按 JSON 解析；其它子系统写入的裸字符串要显式开启，raw 与 parse 类型互斥，silent 可关掉解析失败日志 |
| `Menu / Breadcrumb 点击整页刷新` | `onNavigate={item => item.href && navigate(item.href)}` | 只在传了 onNavigate 时拦截；修饰键、中键与 `target="_blank"` 照常新开窗口 |
| `Menu 选中态要自己算` | `currentPath="/docs/api"` | 按 href 最长前缀匹配并写 aria-current；需要自定义规则时用 matchPath，selectedKey 优先级最高 |
| `Flex 的 gap / direction 盖不住媒体查询` | `gap={{ base: 8, md: 16 }} / direction={{ base: 'column', md: 'row' }}` | 断点映射走 CSS 变量 + 媒体查询，SSR 首屏即正确；标量写法与旧版一样仍是内联样式 |
| `换成 Text / Title 后颜色、字号变了` | `inherit / as="span"` | 默认仍写主题色与字号；需要跟随父级时显式传 inherit（颜色、字号、字族、行高一起继承） |
| `每页手写 width: min(1180px, 100% - 32px)` | `<Container>` | size / maxWidth / padding 走 CSS 变量，可嵌套复用，页面级 main 仍交给 LayoutContent |
| `repeat(auto-fit, minmax(230px, 1fr)) 拼不出来` | `templateColumns + templateGap` | Row 直通 CSS Grid 模板，子元素直接放内容，不再用 Col 的百分比宽度 |
| `歌词跟随直接摸 player.audio` | `onTimeUpdate + controllerRef` | AudioPlayer / VideoPlayer 提供同一组进度与播放态事件，controllerRef 给出 play / pause / seek |
| `List 想还原带项目符号的清单` | `variant="plain"` | 去掉包裹层、内边距与分隔线，仍是语义 li；List 与 List.Item 都可传 |
| `只想用存储却打进整包` | `import { useStorage } from 'ew-solid-ui/storage'` | 另有 `ew-solid-ui/headless/*` 逐个引入，主包导出保持不变 |

## 服务端渲染（SSR）

纯展示类组件（Icon、Avatar、Tag、Card、DataTable、List、Descriptions、Timeline、Tabs、Progress、Bubble 等）可以直接 renderToString，渲染过程不访问浏览器全局。

表单基础控件已经支持服务端降级：Button、Checkbox、Select、InputField、NumberInput 在服务端调用底层 renderStatic 输出静态标记，首屏就有按钮文字、选项与输入框；DatePicker、Sender、Conversations、Pagination 内部复用这些控件，触发器文字也会随之出现。

重型交互控件不做 SSR 适配：ColorPicker、SliderCaptcha 与播放器不会出现在需要 SEO 的首屏，服务端只保证不访问浏览器全局、不抛错，水合后正常工作。确实要放进公开页时，用 client-only 边界包裹即可，不需要为它们增加静态标记。

水合说明：客户端挂载时会先清空宿主节点里的静态标记，再交给底层实例，因此不会出现重复渲染。