# 更新日志

本项目的所有重要变更都记录在这里，版本号遵循 [语义化版本](https://semver.org/lang/zh-CN/)，
格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)。

## [0.0.14-beta.20] - 2027-01-02

### 新增

- `TreeSelect`、`Cascader`、`Mentions`、`AutoComplete` 新增 `appendTo`：面板默认挂到 `document.body`，
  不再被 `Card`、`Table` 这类 `overflow: hidden` 的祖先裁掉；传 `false` 回到就地定位，用于需要面板
  跟随滚动容器的场景，或嵌在 `Popover` / `Dropdown` 里避免被父浮层当成外部点击

### 修复

- `TreeSelect` 的面板最小宽度、`Mentions` / `AutoComplete` 的面板宽度改为取触发器的可见宽度，
  不再按视口解析（`Cascader` 的面板宽度仍由列内容决定）；数值已换算到挂载容器坐标系，
  `transform: scale()` 祖先里不会偏大
- 面板内容变高后不再停在旧坐标：Cascader 多展开一列、候选被过滤后条目变少时，`useDropUp` 用
  `ResizeObserver` 观察面板尺寸并重新测量，面板不会盖到触发器上或溢出视口
- 面板挂到 body 后键盘用户按 Tab 进不到面板：`Cascader` / `TreeSelect` 用键盘展开时把焦点移入面板
  首个选项，Esc / 选中 / 外部点击收起后焦点还给触发器（Mentions / AutoComplete 保持焦点在输入框）
- 面板脱离组件根节点后不再丢样式：面板与候选项用到的组件变量补上全局兜底，挂到 body 时不会变成
  透明底、无描边；层级与坐标沿用 `useDropUp` 的传送规则（取所属弹层的 `z-index` 加一、按包含块换算坐标）；
  Mentions / AutoComplete 的传送条件与渲染条件一致，`disabled` 抖动重建面板后会重新登记层级

## [0.0.14-beta.19] - 2026-12-31

### 修复

- `Modal` / `Drawer` 里的 `DatePicker` / `TimePicker` 面板挂到 `document.body` 后不再被遮罩盖住：
  面板层级取所在弹层的 `z-index` 加一，不再回落到 popover 级
- 同一块面板重新并入弹层的焦点环：`useModal` 把传送出去的面板接在弹窗控件之后，Tab 能走到日历，
  面板里的 Shift+Tab 也不会再被当成焦点跑到弹窗外面
- 挂到带 `transform`、`filter`、`perspective` 或 `contain` 的容器时，面板不再整体偏移一个容器原点：
  `useDropUp` 先把视口几何换算到该包含块的坐标系，再写 `top` / `left`

## [0.0.14-beta.18] - 2026-12-31

### 新增

- `DatePicker`、`TimePicker`、`DateRangePicker`、`TimeRangePicker`、`DateTimePicker`、
  `DateTimeRangePicker` 新增 `appendTo`：面板默认挂到 `document.body`，不再被 `Card`、`Table`
  这类 `overflow: hidden` 祖先裁掉；传 `false` 回到就地定位，用于需要面板跟随滚动容器的场景，
  或嵌在 `Popover` / `Dropdown` 里避免被父浮层当成外部点击

### 变更

- `useDropUp` 支持 portal：新增 `appendTo` / `panel` / `anchor` 选项，返回 `teleported` 与
  `panelStyle`；挂到外部容器后改用 `fixed` 定位跟随触发器，滚动与窗口尺寸变化时重新贴合

## [0.0.14-beta.17] - 2026-12-31

### 修复

- 浮层翻转与高度只看视口，放进 `overflow: hidden` 的祖先里会翻错方向、底部被裁：`useDropUp`
  的可用区域改为视口与硬裁剪祖先（`hidden` / `clip`）的交集；`auto` / `scroll` 不参与，
  裁剪后不足 160px 时退回视口，避免把面板压成不可操作的高度。`DatePicker`、`TimePicker`、`DateRangePicker`、
  `TimeRangePicker`、`TreeSelect`、`Cascader`、`Mentions`、`AutoComplete` 一并生效

### 新增

- `useDropUp` 从 `ew-solid-ui/headless` 导出，业务自定义浮层可以复用同一套翻转与高度上限，不必自己重算

## [0.0.14-beta.16] - 2026-12-31

### 变更

- `@ew-color-picker/*` 依赖从 `2.0.31`（部分包为 `2.0.30`）统一升到 `2.0.32`，其中 `select`
  修复了 `setDisabled(false)` 写出 `disabled="false"`、`attrs` 撤掉后禁用态残留、`appendTo`
  场景滚动与视口变化不重定位、触发器纯文本把节点文本里的尖括号当标签删掉等问题
- `Select` 顺势精简：移除 `setDisabled(false)` 后手动清理 `disabled` 属性的补丁，以及手动调用
  私有 `repositionDropdown()` 的收窄封装，改由 2.0.32 的 vendor 实现负责；主题变量桥接、
  `maxHeight` 上限与就地定位的 dropup 判断仍保留
- 新增 `Select` 单测：`disabled` 由 `true` 切回 `false` 后触发器恢复可用

## [0.0.14-beta.15] - 2026-12-31

### 新增

- `Text` / `Title` / `Paragraph` 被截断后可用 `Tooltip` 展示完整内容：`ellipsis={{ tooltip: true }}`，
  或传 `{ content, placement, showAfter }`。单行用 `@ew-color-picker/utils` 的 `isTextTruncated`
  测量；`-webkit-line-clamp` 不会让 `scrollWidth` 溢出，多行改为比较 `scrollHeight`。文案没被截断时
  不显示提示，且只在开启该选项时才包一层 Tooltip，未开启的既有布局完全不变
- `IconText` 新增 `ellipsis`（语义与 Text 一致，含 `tooltip` 配置），并强化为标签类场景的复合标签部件：
  新增 `trailing`（尾部图标，不收缩）、`description`（副标题，给出后变成「主行 + 说明」两行结构）与
  `dot`（状态点，ok / warn / danger / muted）。截断落在文案上、图标不收缩，与 Text 的 `icon` 行为一致

## [0.0.14-beta.13] - 2026-12-29

### 修复

- `Tooltip`：提示层改为独立令牌 `--ew-z-tooltip`（3100），不再复用 `--ew-z-toast`（1100）。0.0.14-beta.11
  把 Select 浮层默认传送到 body 后，vendor 给它固定了 `z-index: 3000`，导致选项的完整文案提示被下拉面板盖住

## [0.0.14-beta.12] - 2026-12-29

### 修复

- `Form`：`layout="inline"` 下的表单项不再参与收缩。容器变窄时控件曾被压扁（Select 触发器只剩一个字、
  Input 的 placeholder 被切掉），现在整项保持内容宽度并换行，单个过宽的项由 `max-width: 100%` 兜住。
  `labelWidth` 语义不变：只决定标签宽度，表单项宽度 = 标签宽 + 控件宽

### 文档

- `Form` 新增「行内布局」示例（固定 540px 容器，直接看到整项换行）

## [0.0.14-beta.11] - 2026-12-29

### 变更

- `Select`：浮层默认挂到 `document.body`，`Card` / `Table` / `Modal` 内容区这类 `overflow: hidden`
  的祖先不再把它裁掉。挂到 body 后 vendor 只在打开时定位一次，因此滚动与视口变化时会重新贴回触发器

### 新增

- `Select` 新增 `appendTo` 属性（`HTMLElement | string | false`）。传 `false` 回到原来的就地定位，
  用于需要浮层跟着容器一起滚动的场景；`vendorOptions.appendTo` 仍然作为兜底生效。放在 Popover /
  Dropdown 这类点击外部即关闭的浮层里时请传 `false`，挂到 body 的面板会被父级当成外部点击

### 文档

- `Select` 新增「浮层默认挂到 body」示例（Card + `overflow: hidden`，带 `0.0.14-beta.11` 角标）与
  `appendTo` 属性行

## [0.0.14-beta.10] - 2026-12-29

### 新增

- `Text` / `Title` / `Paragraph` 新增 `icon` 属性，用于前置图标。图标按装饰元素渲染（`aria-hidden`），
  与文案垂直居中、间距取 `--ew-icon-text-gap`（默认 6px）；与 `ellipsis` 同时使用时优先截断文案，
  图标不收缩。`Button` / `Tag` / `Tab` 里的标签仍推荐用 `IconText`，它是不带 Typography 字号与颜色、
  只负责对齐的布局原语

### 文档

- Typography 新增「带图标」示例；`IconText` 页面补充了「正文与标题优先用 icon 属性」的说明

## [0.0.14-beta.9] - 2026-12-29

### 修复

- `Select`：表单状态刷新不再重建选项节点。同步 effect 此前无条件调用 `setLoading()`，而它内部会重建
  全部选项节点，放在带 `name` 的 `FormItem` 里时节点正好在 pointerdown 与 pointerup 之间被替换，
  浏览器不再派发 `click`，表现为展开与选中都要点两次；`filterable` 下看起来就是「选完值被清空」。
  现在 placeholder 与 loading 只在真正变化时下发
- `Select`：超长选项改为省略号而不是被硬裁（`.ew-select__label-content` 改为块级 + `text-overflow:
  ellipsis`），并默认开启内置 tooltip，悬停被截断的选项或触发器里的选中值都能看到完整文案
- `Select`：`vendorOptions.clearable` / `vendorOptions.tooltip` 不再被硬写默认值覆盖，调用方可以关闭
  tooltip 或重新启用清空按钮
- `Select`：通过清空按钮清空后，会把空值写回表单并触发 `onSelect` / `onChange`

### 文档

- `Select` 新增「放进 FormItem 自动绑定」与「长选项省略与悬停提示」示例（带 `0.0.14-beta.9` 角标）

## [0.0.14-beta.8] - 2026-12-29

### 修复

- `Modal` / `Drawer`：遮罩关闭改为「按下起点也在遮罩上」才生效。此前在弹窗内按下、拖到遮罩上松开
  （选中文字、拖动输入内容时极易误触）会被浏览器把 `click` 派发到遮罩而误关弹窗；现在在 `pointerdown`
  记录起点、每次 click 后清零，正常点击遮罩仍然一次即关
- `Modal`：弹窗高度改为跟随可视区域（`max-height: 100%` + flex 纵向布局）。字段较多时只有内容区滚动，
  header / footer 常驻；此前移动端断点取消了 body 的 `max-height`，底部按钮会被内容顶出视口
- `Modal`：≤640px 时遮罩边距改为固定 16px 并叠加 `env(safe-area-inset-*)`，不再用固定的 `8vh` 顶部留白，
  小屏可用高度不再被刘海与手势条浪费

### 文档

- `Modal` 新增「遮罩按下判断」与「小屏长弹窗限高」示例（带 `0.0.14-beta.8` 角标），`closeOnMask` 一行补上说明

## [0.0.14-beta.7] - 2026-12-28

### 修复

- `Form`：水平表单的 label 与单行控件垂直居中。label 行改为与中等尺寸控件等高、控件容器内容居中，
  单选组、复选框与单行输入框的 label 不再偏高几个像素；纵向表单仍保持 label 独占一行

## [0.0.14-beta.5] - 2026-12-26

### 新增

- `Checkbox`：新增 `inputProps` 与 `ref`。`inputProps` 把任意属性透传到隐藏 input（`data-*` / `aria-*`
  同时镜像到根节点），`ref` 暴露原生 input，可直接读写 `checked`；两者都可省略，默认行为不变

### 文档

- `Checkbox` 新增「属性透传与原生 ref」示例（带 `0.0.14-beta.5` 角标），props 表补 `inputProps` / `ref`

## [0.0.14-beta.4] - 2026-12-26

### 新增

- `Sender`：新增 `loadingIcon`，可选 `'stop'`（默认，保持可点击用于中断）与 `'spinner'`（只展示转圈并禁用按钮），
  让「随时可打断」和「生成中不可操作」两种交互可以按场景选择

### 文档

- `Sender` 新增「loading 按钮形态」示例（带 `0.0.14-beta.4` 角标），props 表补上 `loadingIcon`

## [0.0.14-beta.3] - 2026-12-26

### 新增

- `Anchor`：新增 `duration` 与 `onEnd`。`duration` 指定跳转动画时长（毫秒，传入后走逐帧缓动），
  `onEnd` 在滚动结束时回调，可用来收起菜单或上报埋点；都不传时仍走原生平滑滚动
- `BackTop`：同样新增 `duration` 与 `onEnd`，回顶动画时长可控并能感知结束时机

### 修复

- `BackTop`：`smooth={false}` 与系统开启「减少动态效果」时改为真正的瞬时定位。此前传的是
  `behavior: 'auto'`，页面一旦设置了 `scroll-behavior: smooth` 仍然会平滑滚动
- `Anchor`：点击锚点跳转同样遵循「减少动态效果」设置，开启时直接定位，不再固定平滑滚动

### 变更

- `Anchor`、`BackTop`、`BubbleList`：滚动定位统一收敛到新的内部工具 `scrollTo`，自定义容器与页面滚动的
  分支判定只保留一份；`duration` / `onEnd` 通过 `Anchor` 与 `BackTop` 的 props 使用，工具本身仍属内部实现

### 文档

- `Anchor`、`BackTop` 新增 4 个示例（均带 `0.0.14-beta.3` 角标）：跳转时长与结束回调、跳转时长可调、
  即时回顶与结束回调；props 表同步补上 `duration` / `onEnd`
- 新增 `scrollTo` 相关的单元测试与 E2E（`e2e/components/scroll-to.spec.ts`）：覆盖点击跳转、时长可调、
  窗口与容器回顶、`onEnd` 回调时机

## [0.0.14-beta.2] - 2026-12-25

### 新增

- `Canvas`：`contextType` 新增 `'none'`，只提供容器与 canvas，上下文由使用方自建，覆盖 three.js
  （`new WebGLRenderer({ canvas })`）、OffscreenCanvas 与 WebGPU 三类需求。该模式默认
  `bufferMode: 'external'`（只测量、触发 `onResize`，尺寸交给使用方），`navigator.gpu` 缺失不算失败，
  `onCreated` 照常触发
- `Canvas`：`contextType` 新增 `'webgpu'`，由组件完成 `requestAdapter` / `requestDevice` /
  `getContext('webgpu')` / `configure`，把 `gpu: { adapter, device, context, format, alphaMode }` 交给
  使用方；新增 `gpuOptions`（`powerPreference` / `requiredFeatures` / `requiredLimits` / `format` /
  `alphaMode`，`format` 默认取 `getPreferredCanvasFormat()`）与 `onGpuError`（`uncapturederror`，
  不覆盖使用方自己的 `device.onuncapturederror`）
- `Canvas`：`fallback` 支持函数形态，入参为 `{ reason }`（`'no-support' | 'no-adapter' | 'no-device' |
  'no-context' | 'lost'`）；新增 `onError` 透出同一份 `reason`，`locale.canvas` 补 `noSupport` /
  `noAdapter` / `noDevice` / `lost` 四条默认文案
- `Canvas`：`onResize` 的参数补上 `canvas`，便于按新尺寸重建纹理；回调改为上下文就绪后才触发，
  WebGPU 会等设备协商完成（WebGL / 2d / none 时机不变）

### 修复

- `Canvas`：`'webgpu'` 的建立过程是异步的，卸载或快速路由往返时可能拿到过期设备。现在用代数计数丢弃
  过期结果并 `device.destroy()`，`onCleanup` 里也会销毁当前设备；`device.lost` 回填到既有的丢失信号
  （`reason === 'destroyed'` 的主动销毁不上报），`requestDevice` 因特性 / 限制不满足而 reject 时按
  `'no-device'` 落到兜底，不再是未捕获的 Promise 拒绝
- `Canvas`：WebGL 的 `webglcontextlost` / `webglcontextrestored` 只在 webgl / 2d 下绑定，`'webgpu'`
  与 `'none'` 不再挂无意义的监听

## [0.0.14-beta.1] - 2026-12-24

### 修复

- `ThemeProvider`：明暗选择现在能在刷新后保留。此前 vendor 管理器固定用 `mode: 'light'` 构造，而
  `ThemeManager` 会把这个值写回持久化状态，导致切到深色的页面刷新后变回浅色；现在只有迁移旧版存储时
  才传 `mode`，其余情况以存储里的选择为准
- `ThemeProvider`：深色只以 `data-ew-dark` 为准。手写 `data-theme`（文档站导航以前的做法）会被
  Provider 的 effect 覆盖，宿主应通过 `setMode()` / `setTheme()` 切换明暗

## [0.0.13] - 2026-12-23

### 新增

- `DataTable`：新增 `showOverflowTooltip`，超出的单元格截断为省略号，悬停时才测量并用 `Tooltip`
  展示完整内容，短文本不会被平白挂上提示；编辑态单元格不参与。整个表格只挂一个提示实例，用虚拟锚点
  定位到当前单元格。开启后表格切到固定布局，列宽由 `width` 或均分决定，列上的
  `TableColumn.showOverflowTooltip` 可以按列覆盖表级开关
- `Button`：新增 `loading`，内置转圈图标、拦住点击并标记 `aria-busy`；它不写 `disabled`，异步提交期间
  按钮仍保留变体配色。新增 `hostClass` 指向非 plain 形态的宿主 span，按钮整体的布局与定位不必再猜
  `class` 落在内层按钮还是宿主上（plain 的 `class` 仍指向原生元素）
- 新增 `Container`：只负责最大宽度、左右内边距与水平居中，等价于 `width: min(1180px, 100% - 32px)`，
  可嵌套复用；`size="none"` 去掉这些约束只保留渲染标签，供卡片内部 `as="section"` / `as="article"` 使用
- 新增 `IconText` 图标 + 文字对齐原语（核心组件 91 个），支持 `icon` / `size` / `gap` / `as`；
  图标带 `aria-hidden`，Text / Title 里不必再逐个写 flex 与 gap
- `InputField`：内置 `clearable` 清空按钮与 `onClear`，清空按输入语义触发 `onInput` / `onChange` /
  `onSelect`；旧的 `options.clearable` 仍然兼容，并从透传选项里剔除，避免同时出现两个按钮
- 受控回调别名：`InputField` / `NumberInput` 新增 `onSelect` 作为 `onChange` 的别名，
  `Select` / `DatePicker` / `TimePicker` / `DateTimePicker` 新增 `onChange` 作为 `onSelect` 的别名；
  两个名字同步触发，暂不设下线时间（0.1.x 留给 solid-js 2.x 适配）
- `Tabs`：`TabItem.icon` 在文案前渲染图标节点，与 `Menu.icon` 一致；新增 `keepAlive`，非激活面板保持挂载
  并用 `hidden` 加内联 `display: none` 隐藏，切换标签后滚动位置、表单输入与内部组件状态不丢失
- `Modal` / `Drawer`：`title` 由 `string` 放宽到 `JSX.Element`，头部可以放图标或富文本，
  `aria-labelledby` 仍指向标题元素
- `Text` / `Paragraph`：新增 `size`（`xs` / `sm` / `md` / `lg`），取值来自 `--ew-font-size-*` 令牌；
  新增 `classList`，与 `Button` / `Switch` / `Segmented` 语义一致；同时透传原生属性，并支持 `as` 切换
  渲染标签与 `inherit`（颜色、字号、字族、行高全部继承父级）
- `Progress`：新增 `strokeWidth`，线性形态控制轨道高度、环形形态控制圆环粗细，优先于 `size` 给出的默认值
- `Flex`：新增 `as`（`div` / `section` / `article` / `header` / `footer` / `aside` / `nav` / `main` /
  `ul` / `ol` / `li` / `form` / `fieldset`）与 `display`（`flex` / `inline-flex` / `grid` /
  `inline-grid`），卡片流与统计栅格可以直接当网格容器用；`direction` / `gap` / `align` / `justify` /
  `wrap` 支持断点映射（`base / sm / md / lg / xl`），走 CSS 变量与媒体查询，SSR 首屏即正确
- `Flex` / `Layout` / `List.Item`：接受原生属性并透传到根节点，`ref` / `onClick` / `tabindex` /
  `aria-*` / `style` 可直接使用，`style` 会与内置布局样式合并
- `Row`：新增 `templateColumns` / `templateGap`，直通 CSS Grid，支持
  `repeat(auto-fit, minmax(230px, 1fr))` 这类卡片流
- `createForm` 泛型化：`createForm<T>(config)` 从 `initialValues` 推断结构，`values()`、`field(name)`、
  `setField(name, value)`、`setValues(patch)` 都带出字段类型，未声明的字段名在编译期报错；动态表单仍可传
  `FormValues`，`Form` / `FormItem` 用新增的 `AnyFormInstance` 接收任意实例
- `FormItem` 支持字段自动绑定：传了 `name` 后，`InputField` / `TextareaField` / `Select` / `Checkbox` /
  `Switch` / `RadioGroup` / `Slider` / `NumberInput` 通过上下文自动读写表单值并在失焦时校验；显式传入
  `value` / `checked` 时由调用方接管、不再写回表单，组合组件内部控件不会覆盖外层字段。`label` 支持
  `JSX.Element`，新增 `labelExtra` 插槽渲染在标签行右侧，同时保留 `for={controlId}` 的可访问性
- `Checkbox` / `Select` / `RadioGroup`：`checked` / `value` / `onChange` 改为可选，便于放在带 `name` 的
  `FormItem` 里省略受控属性
- `Menu` / `Breadcrumb` / `Tabs`：新增 `onNavigate`，传入后左键点击带 `href` 的项会阻止浏览器默认跳转并
  回调，修饰键与中键仍然放行，可直接接 `@solidjs/router`
- `Menu`：新增 `currentPath` 与 `matchPath`，按 `href` 最长前缀自动匹配选中项并写入 `aria-current`
  （`selectedKey` 优先级最高）；新增 `ariaCurrent`（默认 `page`）控制该属性，父级菜单项不写，传 `false`
  可关闭
- `Menu` / `Tabs`：条目支持 `href` / `target` / `rel`，有 `href` 时渲染原生 `<a>` 并保留 menu / tab
  语义，新标签打开、右键复制链接与 SEO 都可用；`Menu` 新增 `ariaLabel`
- `Segmented`：支持字面量泛型 `Segmented<T extends string>`，`onChange` 参数不再需要断言
- `Statistic`：新增 `layout`，`value-first` 让数值在前、标签在后，DOM 顺序与读屏顺序一致
- `List` / `List.Item`：新增 `variant="plain"`，去掉包裹层、内边距与分隔线，还原带项目符号的语义清单
- `ThemeSwitcher`：新增 `size`（预设或数字 px），不再需要改私有变量 `--ew-theme-switcher-size`
- `Rate`：新增 `size`，数字按 px 写入 `--ew-rate-size`，也接受 rem 等 CSS 长度；新增 `ariaLabel` 给评分组
  带可访问名称，星星名称改为带单位的「1 星 / 1 Star」，当前分值（含 4.2 这类小数）通过读屏专用文本暴露
- `Slider`：新增 `formatValue`，右侧读数与 `aria-valuetext` 都走格式化钩子，可直接修掉
  `0.1 + 0.2 = 0.30000000000000004` 这类浮点尾巴或拼百分比后缀，不必再在 `value` 上兜底
- `Icon`：新增 `bulb`、`book`、`graduation-cap`、`puzzle`、`flame`、`trophy`、`music`、`disc`、
  `waveform` 九个业务图标；`name` 传入未知图标名时输出开发期告警（同名只提示一次），不再静默渲染空白
- `AudioPlayer` / `VideoPlayer`：新增 `onTimeUpdate` / `onPlayingChange` / `onDurationChange` 与
  `controllerRef`（`play` / `pause` / `seek` / `instance`），业务不必再直接操作底层 audio / video
- `Upload`：`customRequest` 的第二个参数提供 `onProgress(percent)` 与 `signal`，进度同步到
  `UploadFileItem.percent` 与内置 `Progress`；新增 `showFileList`、`trigger`、`headless` 与 `ref`
  （`open()`），覆盖 headless 与自定义触发区用法
- 浮层翻转兜底：`useDropUp` 在上下都放不下时改选空间更大的一侧，并把可用高度写到
  `--ew-dropup-max-height`；日期/时间选择器、select、auto-complete、cascader、tree-select、mentions
  的面板据此限制高度并内部滚动，不再被视口直接裁切
- 表单控件：`Select`、`DatePicker` / `DateRangePicker` / `TimePicker` / `TimeRangePicker`、`Checkbox`、
  `Radio` 支持 `id`（以及相应的 `name` / `value` / `required`），未传时复用 `FormItemContext` 的
  controlId，点击 `FormItem` 标签即可聚焦或打开对应控件
- `useStorage`：新增 `raw`（`parse: 'auto'` 的简写，用于读取其它子系统写入的裸字符串）与 `silent`
  （创建实例时不输出解析错误日志，错误仍从 `onError` 取得）；`raw` 与 `parse` 在类型上互斥
- `useCopy`：新增 `feedback`，开启后复用 toast 与语言包给出成功提示
- 构建产物新增 `ew-solid-ui/storage` 与 `ew-solid-ui/headless/*` 子路径，只用某个 hook 时不必引入主包

### 变更

- 依赖升级到 `@ew-color-picker/*` 2.0.31
- `Button`：类名同步改用 vendor 的 `setClassName`，只增删组件自己管理的类，宿主后加的类不会被误删；
  `loading` 交给 vendor 处理，由它写入 `aria-busy`、追加 `ewcp-button--loading` 并拦截点击，仍然不写
  `disabled`，库内保留 `ew-btn--loading` 作为样式钩子

### 修复

- `styles/core.css` 补上 vendor 变量桥接（`--ewcp-*` → `--ew-*`）：此前按需引入 `styles/core.css` +
  `components/*.css` 时，`switch` / `tabs` 这类只在按需文件里用到 vendor 类名的组件拿不到桥接，规则在、
  变量空，表现成「样式只生效一半」
- 按需引入入口改为扫描 `src/components` 下带 `index.ts` 的目录，不再手写清单：补上此前漏登记的
  `container`、`markdown`、`scrollbar`、`slider-pro`。这四个组件此前没有 `dist/components/<name>.mjs`，
  `ew-solid-ui/components/container` 这类子路径无法按需引入，只能从主入口取，会把 `dist/index.mjs` 整段
  作用域（图标表、`Markdown`、`Viewer`、locale）一起打进业务包；现在子路径只带自己的 1.6 kB
- `Tabs`：`keepAlive` 的非激活面板在 `hidden` 之外再写内联 `display: none`，业务侧给 `.ew-tabs__panel`
  设置 `display: flex` 时隐藏面板不会再一起显示；受控 `activeKey` 同步到内核时不再回调 `onChange`，
  只有点击 / 键盘等用户交互才触发，路由驱动的标签页不会再把当前页面导航回父级
- `createFullscreen`：目标元素缺失（未挂载、已卸载或选择器未命中）时 `enter()` / `toggle()` 返回带
  `code: 'no-target'` 的 rejected Promise，不再静默通过；只在未传 `target` 时才回退 `documentElement`
- 弹层层级：`Modal` / `Drawer` 共用的 `useModal` 增加层级栈，多层叠加时只有最上层响应 `Esc`，抽屉内再
  打开确认框不会再一起关闭；`Tab` / `Shift+Tab` 在当前层内循环，焦点不再落到 `body`
- `Upload`：取消或卸载后若适配器 reject 则退回 `ready`，若请求已成功返回 URL 则保留完成状态与地址，
  避免重复上传；卸载时未完成的 `beforeUpload` 不再回填列表；`headless` 同样不渲染内置列表；纯文本
  `trigger` 渲染为可聚焦按钮，Enter / Space 可打开选择框
- `Select`：展开时比较上下空间，下方不足时改为向上展开并写入对应的 `--ew-dropup-max-height`，
  页面滚动或视口变化后重新测量
- `FormItem`：内部控件传显式 `id` 时标签的 `for` 跟随它；`RadioGroup` 选项 id 保持唯一，组容器用
  `aria-labelledby` 关联标签；`DateTimePicker` / `DateTimeRangePicker` 新增 `id`，日期与时间触发器
  不再共用同一个 id
- `Checkbox` / `Switch`：实例签名改为逐字段比较，`undefined` 与空字符串不再被视为相同；`Checkbox`
  的 SSR 静态输出保留显式 `value=""`
- 浮层面板统一 `box-sizing: border-box`，`--ew-dropup-max-height` 约束外框，不再被内边距与边框撑出视口

### 文档

- 新增「0.0.13 升级对照」：三处刻意保留的破坏性默认值（`useStorage` 解析、`Typography` 默认颜色、
  `Flex` 内联方向与 gap）逐条给出对应的新 prop
- 新增 `Container`、`Flex` 断点映射、`Menu` 路径匹配与站内跳转、`Typography` 原生属性 / `as` /
  `inherit` 的文档示例（均带 `since: '0.0.13'`），以及「字段自动绑定」示例与 `FormItem.name` 说明更新
- 补充 `Tabs` 面板隐藏机制与 `keepAlive`、`Menu` 的 `ariaCurrent`、`Rate` 的 `ariaLabel` / `size` 与星星
  名称、`Flex` / `Layout` / `List.Item` 原生属性透传、`Layout` 的 `bare` 仍保留 flex 横排（块级布局需
  覆盖 `display`），以及弹层层级与焦点循环行为
- 文档（指南 / llms.txt / AI 最佳实践）统一说明 `styles/core.css` 已自带桥接，不需要再手动引
  `styles/vendor/*`

## [ew-solid-pro@0.0.7-beta.1] - 2026-12-23

### 变更

- `ProTable` 透传 `showOverflowTooltip` 给底层的 `DataTable`，高级表格也能用上单元格截断与悬停提示
  （单包独立发布，主包版本不变）

## [0.0.12] - 2026-12-10

### 新增

- 新增 8 个组件：`Canvas`（WebGL / 2D 画布，带 DPR 上限、`fps` / `maxPixels` / `quality` 限制、`onStats`、上下文丢失恢复、`paused`、`overlay` 与 `onResize`）、`LoadingOverlay`（`overlay | inline | bar` 三种形态、确定/不确定进度，以及带重试的 `error` 状态）、`ControlPanel`（schema 行、`inline | stacked` 布局、popover / drawer 模式、快捷键与 `storageKey` 持久化）、`RichTextEditor` 与 `CodeEditor`（适配器形态，提供 WangEditor / Monaco 工厂和内置 ew-code-editor iframe 桥）、`Kbd`、`Scrollbar`（可拖动滑块、点击轨道、`always` 与 `native` 模式）、`ThemeSwitcher`（`dots | tabs | select`）
- 新增 `glass` 琉璃主题：卡片、浮层、输入框、按钮、Tabs、布局外壳与表头获得背景模糊、内描边、外边框和高光；随 `styles.css` 内置，也可单独引入 `ew-solid-ui/styles/glass.css`，在不支持 `backdrop-filter` 或系统开启“降低透明度”时回退为不透明表面
- `ThemeProvider` / `useTheme`：通过 `mode` / `setMode` 提供 `light` / `dark` / `system` / `custom` 四种模式，持久化、跨标签页同步与系统偏好交给 `@ew-color-picker/theme`；`vars`、`isDark` 暴露当前变量与暗色标记，`custom` / `setCustom` 接收 vendor 语义入参（`baseColor` 以及 `textColor` / `background` / `scheme` / `gradient`），由 `deriveTokens` 推导完整 `--ew-*`
- 新增 `ew-solid-ui/theme/vendor` 子路径：再导出 `createThemeManager`、`createThemeSwitcher`、`createThemePanel` / `createThemeTabs` / `createThemeSelect`、`resolveTheme`、`deriveTokens` 与相关类型，用 vendor 形态的切换器不必另装依赖，同时把面板 / Tabs / Select 的 UI 依赖隔离出主入口；`useThemeSwitcher` 是对应的 Solid 适配器
- 样式按需引入：新增 `dist/styles/core.css`（reset + 令牌 + 主题），`dist/components/*.css` 改为自包含并在顶部 `@import` 它依赖的组件（如 `tabs.css` 带上 `button.css` / `icon.css`），`dist/styles/vendor/*.css` 可单独引入，应用可以只带令牌和实际用到的组件
- 新增 10 个 headless 能力：`createElementSize`、`createAnimationLoop`、`createFullscreen`、`createDeviceOrientation`、`useHotkey`、`createWebGLSupport`、`createReducedMotion`、`createPerformanceMonitor`、`createIdle`、`createPageVisible`
- Canvas 与 three 相关能力：`captureCanvas`、`createAssetProgress`（含 `setExpected`）、`createPointer`、`createDisposeScope`、`bindLoadingManager`，以及可选 Draco / KTX2 / meshopt、统一释放的 `createGLTFLoader`；`three` 与 `highlight.js` 保持可选 peer
- `Button`：新增 `shape="circle"`、`iconOnly`、`classList`、`contentClass`，`ref` 在 plain 下指向原生 `button` / `a`、其它形态指向内层按钮，并声明 pointer / wheel 事件，自定义拖拽控件不再需要整文件 `@ts-nocheck`
- `Switch`：新增 `label`、`aria-label`、`id` 与 `size="lg"`，`name` / `value` / `required` 会渲染隐藏 checkbox，原生表单与 `Form` 能提交与开关一致的状态
- `Dropdown`：新增 `virtualRef` 与受控 `open` / `onOpenChange`，任何提供 `getBoundingClientRect` 的锚点（例如右键指针位置）都能打开菜单且不绑定默认触发事件；`children` 变为可选
- `Statistic`：新增 `as="output"`、`for`、`live`，实时读数可用原生 `<output>` 语义，静态统计仍为 `div`；`Slider` 新增 `ariaLabel`、读数的 `for` 与外部 `id`
- `Icon`：新增 `paths` 内联自定义图形、`registerIcon` / `unregisterIcon` 运行时注册、`IconShapeStyle` 的 `fillRule` / `clipRule`、5 个工具类图标与 `bullet` 标记
- 字段与布局出口：`InputField` / `TextareaField` 新增 `variant="plain"`，`Typography.Link` 新增 `bare`，`Empty` 新增 `align`，`List` 支持 `grid.column="auto-fit"`，`Card` 新增 `bare` / `bodyStyle`，`Layout` 新增 `bare` 且各区域支持 `ref`，`Tooltip` / `Popover` 新增 `hostClass` / `hostStyle` / `kbd`，`Affix` / `Anchor` / `BackTop` / `Tour` / `ThemeProvider` 的 `target` 接受选择器字符串
- `Spin`：`dots` 形态新增 `size`（数字按 1/4 映射为圆点直径）与 `paused`（保留圆点但冻结动画），并暴露 `--ew-spin-dot-color-1/2/3` 与 `--ew-spin-dot-size`
- `EWImage` 的 `previewMode="minimal"` 会把 viewer 的极简模式透传，点击即打开无工具条、缩略图、标题与关闭按钮的遮罩预览；`ColorPicker` 新增 `colorMode` / `defaultColorMode` / `copyable` / `eyedropper` / `onChangeComplete`，`presets` 支持带标签的颜色与分组色板
- `Segmented` 新增 `minItemWidth`；`ThemeSwitcher` 的自定义面板改为按需加载取色器，`custom={false}` 或面板未展开时不会把取色器打进首屏包

### 变更

- `Switch` 与 `Tabs` 改为基于 `@ew-color-picker/switch` 与 `@ew-color-picker/tabs/core`：开关控件、原生 checkbox、`role=switch`、禁用态与尺寸来自 vendor，加载动画、`checkedText` / `uncheckedText` 和富文本标签由本库渲染进 vendor 插槽；对外 props 不变（`size` 仍为 `sm | md`，新增 `lg`，`--ew-switch-*` 变量全部保留），但内部类名迁到 `.ewcp-switch*`，消费者对 `.ew-switch__track` / `__thumb` / `--checked` / `--disabled` / `--sm` 的覆盖不再生效；Tab 状态、roving tabindex 与 `aria-*` 由无 DOM 的内核提供，id 会对 key 做规范化，`activeKey` 缺失或禁用时回退到第一个可用项，重复点击已激活项不再触发 `onChange`
- 主题定制改为语义化：`ThemeSwitcher` 的自定义面板提供四种模式加强调色 / 文字色 / 底色三个取色器，不再暴露四个原始 `--ew-*` 变量；使用渐变背景时 `ThemeProvider` 会从 vendor 基线预设推导阴影、玻璃层与语义令牌
- 升级 `@ew-color-picker/*` 至 `2.0.30` 并重新生成 vendor 样式（取色器新增对比行与对比度徽标）；`useStorage` / `ThemeProvider` 改用 `@ew-color-picker/utils/solid`，`ew-responsive-store` 不再是直接依赖
- `CodeBlock` 内置轻量同步高亮器（`id: 'ew'`），覆盖 ts / tsx / js / jsx / css / html / json / bash / md 与自动识别，主入口不再依赖 highlight.js；`highlighter` prop 与 `CodeHighlighter` 契约不变，`highlightJsHighlighter` / `registerCodeLanguages` 迁到 `ew-solid-ui/components/code-block/hljs`
- `Canvas`、`LoadingOverlay`、`ControlPanel` 与取色器面板的默认文案改为来自 `useLocale`，仍可被 props 覆盖；`Masonry`、`Mentions`、`BubbleList` 复用 headless 的尺寸 / 帧调度能力，`canUseDOM` 复用 `@ew-color-picker/utils` 的调用时判断
- `TextareaField` 通过 `--ew-field-textarea-control-min-height`、`--ew-field-textarea-padding` 与 `--ew-field-textarea-min-height` 暴露外壳最小高度、内边距与输入最小高度，外壳规则改用 `:where()`，单个消费者类即可覆盖
- beta 期间单独发布的生态包保持各自的预发布号：`ew-solid-bits@0.0.6-beta.3` 与 `create-ew-solid-ui@0.0.8-beta.1`；`ew-solid-press` 及其主题包的更新日志维护在文档站的独立更新日志里，不再写入本文件
- 随本次一起发布：`ew-viewer@0.0.4`（极简预览模式）与 `ew-auto-image@0.0.3`（模板工具改用 `@ew-color-picker/utils`），主包因此依赖它们的稳定版本；`ew-solid-bits` 与 `create-ew-solid-ui` 继续停留在各自的预发布版本线上，待单独验证后再提升为稳定版

### 修复

- `Popover`：`padding: 0` 的重置被同权重的 tooltip 规则压过，卡片被内缩、箭头浮在上方；现在重置规则胜出，箭头改用 `--ew-card` / `--ew-line`（带琉璃层覆盖）而不是继承 tooltip 的透明填充；`Button` 的 `plain` 现在会转发 `style`
- 选择器、区间与下拉面板（`DatePicker` / `TimePicker`、`AutoComplete` / `Mentions` / `Cascader` / `TreeSelect`）在打开时测量下方空间、不够就翻到触发器上方，不再被视口底部截断；`Tour` 使用同一套几何逻辑并做交叉轴收敛，不再依赖 `translate(-50%)` 居中
- `Tooltip`：去掉为旧版 vendor 保留的 `requestHide` 覆盖，点击触发的浮层重新支持外部点击、Esc 与 `autoClose` 关闭
- `Scrollbar` 的样式未进入 `styles.css` 与 `components/scrollbar.css`；构建脚本改为从源码自动发现组件样式并按引用关系排序，不再依赖手工清单，新增组件不会再被漏掉
- `NumberInput` 通过 `aria-label` / `placeholder` / 内置文案为输入框提供可访问名称，步进与清空按钮在挂载后补上 `aria-label`，`ControlPanel` 数字行使用行标签作为名称，消除了 axe 的 `label` / `button-name` 报错
- `FormItem` 通过 `for` / `id` 关联内部字段与标签，`Upload` 的隐藏文件输入框具备可访问名称
- `EWImage` 的 plain 模式支持 `class`，`ProLayout` 侧栏折叠时隐藏品牌标题并居中 logo，`DataTable` 表头全选框与数据行对齐，`PasswordField` 不再在眼睛按钮前出现多余分隔线
- `Canvas`：只有在上下文可用且未暂停时才运行渲染循环，`overlay` 插槽不再吞掉指针事件，`ref` 暴露根容器
- `--ewcp-*` 桥接覆盖 `.ewcp-select`、`.ewcp-select__dropdown` 与 `.ew-control-panel`，作用域化的 vendor 主题切换器样式随 `styles.css` 与 `styles/vendor/ew-color-picker-theme.css` 一并发布
- `Dropdown`：浮层箭头重新显示，并复用卡片填充与外描边，贴边收敛时箭头底部重新贴合菜单直边
- `Tabs`：没有 `children` 的项不再渲染空的 `role="tabpanel"` 或指向不存在面板的 `aria-controls`

### 文档

- 新增「AI 最佳实践」页、包含 18 条 antd 与 22 条 Element Plus 映射的《从 Ant Design / Element Plus 迁移》章节、`ThemeSwitcher` / `Kbd` / `Scrollbar` / `Canvas` / `LoadingOverlay` / `ControlPanel` / `RichTextEditor` / `CodeEditor` 文档页、琉璃主题与按需 CSS 指南，以及 Shadow DOM 挂载章节；主题文档覆盖 6 个主题与四种模式，`llms.txt` 升到 0.0.12 并补全包列表，README 与 Bits 页说明 `ew-solid-bits` 属可选包（`ew-solid-ui/bits` 只是再导出，仍需自行安装）

## [ew-solid-bits@0.0.6] - 2026-12-10

### 变更

- Typewriter 受控模式（`value` / `setValue` / `skip(text)` / `render` / `cursor`）转正，单独发版，
  宿主可直接退出 beta 区间

## [0.0.11] - 2026-12-05

### 新增

- 字段组件新增 `controlClass`（`InputField` / `PasswordField` / `TextareaField`）：直接定制描边与背景所在的
  容器，不必再依赖 `.ew-field__control` 这类内部类名
- `TextareaField` 新增 `ref`，交回原生 `textarea` 元素，便于聚焦、测量或接入第三方库，不必再用
  `querySelector('textarea')` 兜底
- `Sender` 新增 `status` 与 `footer` 插槽：`status` 位于输入区下方、工具条上方（附件列表、字数统计、
  模型提示），`footer` 位于工具条之后，真实聊天输入区的状态行与扩展区有了固定位置
- headless 新增 `useFileView`：把 `File` 或业务标识（如 IndexedDB 主键）解析成可直接用于 `img.src` /
  `a.href` 的 object URL，按扩展名判断图片与 PDF，默认给出新标签打开或下载链接；object URL 在来源切换
  与卸载时自动回收，SVG 走 `data:` 地址与页面隔离。原件读取交给 `resolver` 适配器，类型判断与链接策略
  可用 `resolveType` / `openInTab` / `toLink` 覆盖
- headless 新增 `useVoiceInput`：一次性语音输入的状态机（idle / recording / transcribing），默认用
  `MediaRecorder` 录音并计时，转写交给 `transcribe` 适配器；权限被拒、无设备、非安全上下文、未录到声音
  （`no-audio`）、空结果与转写失败按 `reason` 统一回调，到达 `maxDuration` 自动结束，`recorder` 可替换为
  自定义编码（如 16kHz WAV），`getAnalyser` 供波形绘制使用
- headless 新增 `useThrottleMarkdownRender`：流式过程中按上次渲染耗时自适应节流 Markdown 内容，
  突发增量合并为最新值；关闭节流时直接返回最新内容，重新开启后立即同步到最新文本，不会闪回旧文本
- 新增 `readServerSentEvents` / `ServerSentEventDecoder`（从 `ew-solid-ui` 引入）：按 WHATWG 规范增量解析
  `text/event-stream`，处理多行 `data`、注释行、CRLF 跨分片与多字节字符，中止时取消读取以释放连接
- headless 新增 `useFileDrop`：页面级拖拽上传，默认监听 document，用深度计数判断是否真正离开，
  只接受带 `Files` 的拖拽，松手回调文件列表；`enabled` 可关闭、`target` 可换成容器、`setHandler`
  可替换回调，卸载时自动移除监听

### 修复

- `--ewcp-*` 主题变量桥接从 `:root` 下沉到 vendor 挂载点（`.ew-btn-host` / `.ew-checkbox-host` /
  `.ew-field` / `.ewcp-scope`）：自定义属性在声明它的元素上求值，写在 `:root` 会快照根值，
  业务方在局部容器覆盖 `--ew-accent` 等令牌时底层按钮、复选框不再保持默认棕色

### 变更

- `ew-message` 升级到 `0.1.13`：toast 的类型图标改为 CSS mask 渲染，颜色跟随文案，消息结构与
  选项保持不变；同步重新生成 `src/styles/vendor/ew-message.css`
- `@ew-color-picker/*` 升级到 `2.0.25`（Button / Checkbox / Field / ColorPicker / Select / Tooltip
  等底层组件），`useCopy` 的剪贴板实现改为复用 `@ew-color-picker/utils` 的 `copyText`，
  删除库内重复实现，降级行为与上游保持一致
- 随本次发布：`create-ew-solid-ui@0.0.7`（脚手架安装 `ew-solid-ui@^0.0.11`）

## [0.0.10] - 2026-12-03

### 新增

- `CodeBlock` 支持可插拔高亮引擎：新增 `CodeHighlighter` 契约，可通过 `highlighter` 属性或
  `setDefaultCodeHighlighter` 切换；默认仍为 highlight.js，省略 `language` 时自动检测；
  `registerCodeLanguages` / `registerCodeLanguageAlias` 可扩充语法，`createPrismHighlighter(Prism)`
  无需新增依赖即可接入 Prism
- 发布产物新增 SSR 构建（`dist/ssr`）与 `"ssr"` 导出条件：Solid JSX 的输出与渲染模式相关，
  `ew-solid-press` 等 SSG 场景可以直接打包服务端产物
- `ew-solid-press` 新增 `plugins` 配置与 `DocsPlugin` 契约：可挂载 `configResolved`、`markdownIt`、
  `transformHtml`、`extendRoutes`、`buildStart`、`buildEnd`，按 `enforce` 排序执行
  （`pre` → 默认 → `post`，同级保持声明顺序）
- 新增 `themeConfig.footer.links`：在文档页脚追加友情链接，两个主题都会把它渲染在版权与社交图标之间

### 变更

- 文档排版更宽松：页面标题与正文、小节标题与正文之间的间距加大，正文行高提升到 1.85；
  Markdown 各块保留自身外边距，段落之间不再贴在一起

### 修复

- `Spin` 在无 `children` 的独立指示器模式下把 `class` 合并到根 `.ew-spin`，`variant="dots"` 可以通过
  自身类名调整尺寸与颜色，不再需要全局覆盖
- 支持语言级主题配置：`locales.<key>.themeConfig` 可覆盖导航、侧栏与页脚；`nav`、`sidebar` 与首页
  按钮里的站内链接会按当前语言补全前缀，中文页面保持中文文案、链接留在 `/zh/` 下，侧栏选中态与
  自动分组也会跟随语言前缀
- 修复双向语言切换丢失当前页面：从根语言切换时不再清空路径，`/zh/guide/x` 切回英文会得到
  `/guide/x`，而不是被拼成 `//guide/x` 后回退到首页
- 文档页的上一页/下一页改为按侧栏顺序计算，不再按路由路径字母序：快速开始没有上一页，下一页是
  配置参考，与侧栏展示顺序一致
- 修复 canonical 与 `sitemap.xml` 丢失 `base` 的问题：站点挂在子路径时不再生成域名根下的地址；
  `ew-solid-press` 演示站支持 `EW_SOLID_PRESS_BASE` / `EW_SOLID_PRESS_SITE_URL` 覆盖挂载路径

### 文档

- `CodeBlock` 文档新增自动检测、`highlighter` 属性、Prism 接入与语言注册说明，并提供默认与自定义
  高亮器的并排示例
- `ew-solid-press` 与 `ew-solid-press-theme-ew-solid-ui` 作为独立包发布：稳定版在主包之后发布，
  文档流水线把框架演示站部署到 `/ew-solid-ui/ew-solid-press/`
- 修复无侧栏/大纲页面的布局：正文网格按实际列数收缩，首页与移动端正文不再被挤在 264px 的窄列里
- 文档框架由 `ew-solid-docs` 更名为 `ew-solid-press`（CLI 命令 `ew-solid-press`、配置文件
  `ew-solid-press.config.ts`、包目录 `packages/ew-solid-press`），主题包同步更名为
  `ew-solid-press-theme-ew-solid-ui`
- 修复预渲染页面的语言切换：SPA 导航后运行时上下文恢复响应式，语言切换链接统一处理 locale base
  （`/zh` 与 `/zh/`），`<html lang>` 跟随当前语言更新
- 演示站改为介绍框架自身（快速开始、配置、内容编写、组件文档页、主题），中英文各 5 篇指南，
  不再复用 ew-solid-ui 的内容
- 新增插件指南：逐个说明钩子用途，并提供自定义 markdown-it 语法与 `extendRoutes` 示例，
  同时说明文档插件与 Vite 插件的分工
- 配置参考补充语言级 `themeConfig` 与站内链接按语言解析的说明
- 配置参考补充 `themeConfig.footer.links` 用法；框架演示站页脚增加 ew-solid-ui 与相关生态库的
  友情链接，ew-solid-ui 文档站页脚增加 ew-solid-press 入口
- 组件文档站新增 ew-solid-press 介绍页与侧栏入口，包含快速创建、配置示例、能力表以及官方文档入口

## [0.0.9] - 2026-12-03

### 新增

- `Icon` 支持多色插画：`IconPart` 的 `path` / `rect` / `line` / `circle` / `polyline` / `g` 节点均可选声明
  `fill` / `stroke` / `strokeWidth` / `transform` / `opacity` / `strokeLinecap` / `strokeLinejoin`
  （`IconShapeStyle`，全部可选，现有图标零改动）
- 新增 `picturePaths` 注册表与 `PictureEntry`（`viewBox` / `defaultSize` / `parts`），首个条目
  `upload-picture`：115×84 拖拽上传插画，默认高 84px、宽度按视口比例输出 115px，包含三张旋转卡片、
  白色箭头与波浪线；`PictureName` 并入 `IconName`。`upload` 线性图标保留，避免同名冲突
- `Icon` 渲染 picture 时取注册表的 `viewBox` 与 `defaultSize`，根节点不再强制 `stroke` /
  `stroke-width`，配色完全由节点自己声明，换主题不会被 `currentColor` 污染
- `Markdown` 新增 `mathInline` / `mathBlock` / `citation` 渲染钩子，其余属性透传到根节点
- headless 新增 `createMemoryStore`：跨模块共享的内存状态，`state` 只读代理按顶层字段追踪，
  `setState` 浅合并且空更新不通知，`replaceState` 整体替换，`subscribe` 默认立即回调并随 owner 自动清理；
  `getState()` 返回普通对象快照，可直接交给 IndexedDB / `JSON.stringify`
- CLI（`0.0.6`）新增 `mini` 极简模板：一个 `Hello, World` 加一个按钮，开箱即可运行

### 变更

- `Markdown` 的类型判断改用 `@ew-color-picker/utils` 的 `isString` / `isNumber`
- `CodeBlock` 的 `bash` 语法补一条行首命令规则：`pnpm` / `npm` 等第三方命令、`$ cmd` 终端提示符与
  目录树首行也会按内置命令着色，不再只有注释和 `cd` 有颜色
- `create-ew-solid-ui@0.0.6` 的版本注入同步到 `ew-solid-ui@0.0.9`，生成项目不会再锁在旧版本

### 文档

- 组件示例与指南章节新增版本角标（`DocDemo.since`）：新增能力在标题旁标注所属版本，
  并回填 0.0.1 ～ 0.0.9 的历史新增项；Headless 的 hooks 表新增「新增版本」列，同时补上
  `createVirtualizer`（0.0.6）
- Icon 文档补「多色插画」示例（标题带 0.0.9 角标），并在 API 中说明 `picturePaths` 与多色插画的
  `defaultSize` / `viewBox` 取值规则；README 图标表补「多色插画」分组
- CLI 指南补 `mini` 模板说明（章节带 CLI 0.0.6 角标）
- Headless 指南补 `createMemoryStore` 示例与返回值表（带 0.0.9 角标），README 的 headless 章节同步

## [0.0.8] - 2026-12-02

### 新增

- `ReadAloud` 组件与 headless `useReadAloud`：默认使用 Web Speech API，传入 adapter 即可播放
  后端 TTS 音频（URL / Blob / ArrayBuffer），支持暂停、继续、停止、字符或播放进度、长文本分句，
  并可通过 `children` 完全替换 UI
- headless 新增 `useImageCompress` / `compressImage`：长边限制、WebP 编码（不支持时回落 JPEG）、
  体积回落、EXIF 方向，并维护 `compressing` / `error` / `result` 状态

### 修复

- 根包补齐 `pro.dutyRoster*` 语言包键。`0.0.7` 的发布产物缺少这组文案，与
  `ew-solid-pro@0.0.5` 组合时 `ProDutyRoster` 的按钮、搜索占位与提示会渲染为 `undefined`

### 变更

- `ew-solid-pro` 的 `ew-solid-ui` peer 下限由 `>=0.0.4` 提升到 `>=0.0.8`，随
  `ew-solid-pro@0.0.6` 发布，避免安装出缺少文案的组合；admin 的 peer 区间同步对齐

## [0.0.7] - 2026-12-02

### 新增

- `Masonry` 对齐 antd：`items` / `itemRender`、响应式 `columns` 与 `gutter`（含 `[水平, 垂直]`）、
  `fresh` 持续测量子项尺寸、`onLayoutChange` 回写列号、`classNames` / `styles` 语义插槽
- `Tag` 对齐 antd v6：预设色 / 状态色 / 自定义色的 `color`、`variant`（filled / solid / outlined）、
  `icon`、`href`、`disabled`、对象式 `closable`，以及 `Tag.CheckableTagGroup`
- `Button` 新增 `plain` 变体：直出原生 `button` / `a`，不引入 vendor 实例与包裹层，
  外观完全交给业务类，适合日历格、标签、触发器
- `Anchor` 新增 `linkAs="button"`：复用 `Button` 的 link 变体，跳转逻辑不变
- `Icon` 支持多图形节点（`rect` / `line` / `circle` / `polyline` / `g`）与 `viewBox`，
  并注册 `console-illustration` 插画
- `EWImage` 新增 `plain` 极简形态与 `onError` 回调；`Avatar` 的图片改用极简模式 + 失败兜底
- `ColorPicker` 新增 `options`，透传 `ew-color-picker` 的其余构造选项（`panelMode` / `panelPlacement` /
  `hueDirection` / `appendTo` / `boundary` 等），底层支持的选项都可直接用
- `Select` 新增 `vendorOptions`，`NumberInput` 与 `InputField` 新增 `options`，把
  `@ew-color-picker/select` / `input-number` / `input` 的其余构造选项原样透传
  （`clearable` / `tooltip` / `appendTo` / `name` / `formatter` / `parser` / `stringMode` /
  `onEnter` 等）；受控项与回调仍由组件接管
- `toast.success / error / info / warning` 与 `pushToast` 新增 `options` 参数，透传 `ew-message`
  选项（`duration` / `position` / `offset` / `gap` / `maxCount` / `zIndex` / `showClose` /
  `showTypeIcon` / `html` 等）；`<Toasts options>` 可设置全局默认值，第三参数仍兼容旧的
  `duration` 数字写法
- `VideoPlayer` 补 `blobVideoType`（`fetchAsBlob` 时的 MIME 类型），
  `ew-video-player-pro` 的构造选项至此全部暴露；`AudioPlayer` 的底层选项本来已全覆盖
- `Tooltip` 新增 `options`，透传 `@ew-color-picker/tooltip` 的其余选项（`popperStyle` / `appendTo` /
  `teleported` / `triggerKeys` / `arrowOffset` / `autoClose` / `fallbackPlacements` / `ariaLabel` /
  `onShow` / `onHide` 等），变化时同步到实例
- headless 新增 `useStorage`（基于 `ew-responsive-store`），从 `ew-solid-ui/headless` 直接引入
- 新增设计令牌：`--ew-font-size-2xs` / `-md`、`--ew-radius-2xs` / `-xs`、
  `--ew-duration-fast/base/slow`、`--ew-ease`、`--ew-hover-bg` / `-active-bg` / `-selected-bg` /
  `-disabled-bg` / `-disabled-color`、语义别名 `--ew-text-color*` / `--ew-surface` /
  `--ew-border-color`，以及深色媒体面 `--ew-on-dark`
- 83 个组件的 CSS 在根选择器声明 `--ew-<组件>-<属性>` 局部变量（共 454 个），
  支持单组件级别的主题覆写
- `CodeBlock` 新增受控 `open` / `onOpenChange`，可以用一个按钮批量展开或收起多个代码块
- `ew-solid-pro` 新增 `ProDutyRoster` 值班表（随 `ew-solid-pro@0.0.5` 发布，主包版本不变）：按日期列
  展开的排班网格，支持搜索过滤、单元格编辑（班次预设 + 自动时段）、变更角标与计数、
  按日期聚合的发布与恢复基线；默认三班名称走语言包

### 变更

- 组件 CSS 的字号 / 圆角 / 颜色字面量全部改为引用令牌，视觉结果保持不变；第三方变量
  （`--btn-*`、`--select-*`、`--checkbox-*` 等）保留原名，仅把值指回令牌
- `Bubble` 的加载态改用 `Spin variant="dots"`，删除自定义点动画
- `Tag` 彩色 solid 文案色改为 `--ew-tag-on-color`；`Drawer` / `Tour` 遮罩统一到 `--ew-mask`
- 组件注释全部补齐英文并保持中英并存（85 个 CSS + 89 个 TSX）
- `CodeBlock` 折叠改为 `max-height` 过渡 + 渐变遮罩淡出，展开 / 收起不再瞬间跳变，
  并遵循 `prefers-reduced-motion`
- `Collapse` 面板改用 `grid-template-rows` 0fr → 1fr 过渡并配合透明度渐显，箭头旋转同步走时长令牌；
  面板改为常驻 DOM 以播放收起动画，收起时加 `inert` + `aria-hidden`

### 修复

- `ColorPicker` 拖拽点投影、`Progress` 条纹、`Spin` 遮罩等硬编码颜色改为令牌，
  深色主题下不再出现割裂的高亮
- `Icon` 传自定义 `viewBox` 时按原始宽高比输出尺寸，宽幅插画不再被当成正方形，
  首页插画高度恢复到改造前
- `ColorPicker` 输入区样式误作用在 `.ewcp-select` 外层容器（多出一圈描边背景），
  改为作用在 `.ewcp-select__trigger`；插值下拉补不透明纸面并在展开时抬高层级，
  选项悬浮 / 选中态改用状态令牌
- `Bubble` / `BubbleList` 的 JSX 内容（`content={<Text>…</Text>}`）被当成空字符串丢弃，
  只渲染出一个空描边气泡，修正为非字符串内容原样渲染
- `Tooltip` 的 `trigger="focus"` 失效：厂商把 focus / blur 绑在宿主 `span` 上而焦点事件不冒泡，
  子元素（输入框、按钮）获得焦点时收不到通知；改为用 `focusin` / `focusout` 代理成宿主上的
  focus / blur，示例也改成输入框演示

### 文档

- `Tooltip` 受控示例拆成「展开提示 / 收起提示」两个独立动作：点击浮层外部时厂商会先回调
  `onVisibleChange(false)`，原先用取反会让两次写入互相抵消，看起来像按钮点不动
- `Field` / `Select` / `NumberInput` / `Tooltip` / `Toast` 各补一个「透传底层选项」示例与 `options`
  （`Select` 为 `vendorOptions`）API 行，并在标题右侧加上「更多 API」跳转到
  ew-color-picker / ew-message 文档站
- `Headless` 指南的 `useStorage` 与 `AudioPlayer` / `VideoPlayer` 补「更多 API」跳转
  （ew-responsive-store / ew-audio-player / ew-video-player-pro）；`useStorage` 的 options
  已完整转发，无需额外透传
- 新增「设计变量」页：自动从 CSS 注释块提取 77 个全局令牌与 83 个组件的变量表（454 个），
  支持按变量名、组件、选择器与说明搜索
- 组件页标题右侧新增两个按钮：「隐藏 / 显示代码」整体卸载示例代码；「全部展开 / 全部收起」
  一次控制当前组件所有代码块的展开状态
- `CodeBlock` 新增「批量展开与收起」示例：每个代码块按 index 独立控制，批量按钮一次性写入所有
- `CodeBlock` 新增「隐藏 / 显示代码」示例，演示用 `Show` 整体卸载代码块、不留空白占位
- 新增 `docs/public/llms.txt`：面向 AI 编码助手的索引，包含安装、Solid 写法约定、
  三层主题覆写、headless、SSR 与全部组件 id 及文档链接
- 新增 `scripts/build-variables.mjs`，`docs:dev` / `docs:build` 前置生成
  `docs/data/variables.generated.ts`，避免文档与 CSS 漂移
- 主题页补充「设计令牌与组件变量」三层覆写示例（全局 / 单组件 / 作用域）
- `EWImage` 补 `plain` / `onError` 的用法与 API；`Icon` 补 `viewBox` / `strokeWidth` / `spin`
  与插画用法
- `Masonry`、`Tag`、`Anchor`、`Button`、`SliderPro` 的示例与 props 同步更新
- 新增「ProDutyRoster 值班表」文档页：示例、API 表与行 / 班次数据结构说明
- `Tag` 补齐 antd 对应示例：动态添加和删除（数组 + 输入框回车）、不可移除标签（`onClose`
  里 `preventDefault`）、添加与删除动画（Web Animations API，零依赖，尊重减少动效）

### 验证提示

- 需要人工验证（有可见或行为变化）：
  - 组件变量化：抽查 `Card` / `Field` / `Tag` / `Table` / `Modal` / `DatePicker` 的间距、字号、
    圆角与改造前是否一致（设计上应像素级不变）
  - `Masonry`：响应式列数、`gutter` 双值写法、动态增删与 `onLayoutChange` 回写
  - `Tag`：filled / solid / outlined × 预设色 / 状态色 / 自定义色，以及 `disabled`、`href`、`closable`
  - `Button` `plain`、`Anchor` `linkAs`、`SliderPro` 的交互与键盘行为
  - `Icon` 插画 `viewBox`、`EWImage` `plain` / `onError`、`Avatar` 加载失败兜底
  - 文档站「设计变量」页的搜索与表格，以及 `docs:dev` / `docs:build` 的生成流程
- 无需验证（无行为变化）：
  - 组件注释补齐英文（仅注释改动）
  - `docs/data/variables.generated.ts`（构建产物，由脚本重新生成）
  - 本更新日志文件

## [0.0.6] - 2026-12-02

### 新增

- `List` 虚拟滚动：`virtual={{ height, itemHeight, overscan }}` 只渲染可视窗口，`ul` 用 `padding`
  撑起总高度；与 `children`、`grid`、`pagination` 冲突时只在开发环境告警一次并忽略
- 新增 headless `createVirtualizer`（`ew-solid-ui/headless`）：`count` / `itemHeight` / `container` /
  `overscan` → `range()`、`offset()`、`totalSize()`、`scrollToIndex()`。固定行高走 O(1)，
  `itemHeight` 传函数时切换为前缀和 + 二分，支持变高
- `DataTable` 排序：`columns[].sorter`（传 `true` 按 `field` 比较，或传比较函数）+ 受控的
  `sortKey` / `sortOrder` / `onSortChange`，点击表头循环「升序 → 降序 → 取消」，`ProTable` 自动继承
- `DataTable` 树形展示：`childrenField` 渲染缩进与展开列，支持 `defaultExpandedKeys` /
  `expandedKeys` / `onExpand`，排序只重排同层节点
- `DataTable` 行编辑：`editable` + `columns[].renderEditor(draft, { setValue, setDraft, save, cancel })`，
  `onSave` 回传合并后的整行
- `DataTable` 虚拟滚动：`virtual={{ height, rowHeight }}`，与 `List` 共用同一内核
- `Select` 搜索与状态文案：`filterable`、`remote`、`onSearch`、`searchDelay`、`searchPosition`、
  `emptyText`、`noMatchText`、`loading`、`loadingText`；新增 locale `select.empty` /
  `select.noMatch` / `select.loading`
- `Button`、`Checkbox`、`Select`、`InputField`、`NumberInput` 支持服务端渲染：调用上游
  `renderStatic` 并传 `prefix: 'ewcp-'`，首屏 HTML 里就有按钮文字、选项与输入框；
  `DatePicker`、`Sender`、`Conversations`、`Pagination` 通过组合这些控件自动受益
- 新增 `src/utils/prefix.ts`：`UI_PREFIX`（`'ewcp-'`）与 `withStaticPrefix(options)`，
  保证运行时与静态标记使用同一套 class 前缀
- 新增 SSR 冒烟测试：`vitest.ssr.config.ts` + `src/ssr/smoke.spec.tsx`（`pnpm test:ssr`），
  并接入发布工作流
- 新增 `scripts/check-peers.mjs`（`pnpm check:peers`）：扩展包仍写 `workspace:` 或 peer 区间
  不包含当前核心版本时，发布直接失败

### 变更

- `cn`、`clamp` 与内部日志改为复用 `@ew-color-picker/utils`（`classnames`、`clamp`、
  `createConsoleLogger`），删除本地实现；`devWarn` 依赖上游 `isDev()` 判断，生产构建自动静默
- 扩展包的 `ew-solid-ui` / `ew-solid-pro` peer 由 `workspace:*` 改为 `>=0.0.4 <0.1.0`
- 文档站首页头部不再折行：导航项 `nowrap`，搜索框吸收剩余空间，CTA / 版本号 / 搜索分别在
  1100px / 960px 断点收起

### 修复

- 客户端挂载前先清空宿主节点里的 SSR 静态标记，静态按钮、复选框、下拉与输入框不会在
  水合后重复出现

### 依赖升级

- `ew-color-picker` 与 `@ew-color-picker/*` 全量升级到 `2.0.24`：`renderStatic` 支持服务端渲染、
  `createConsoleLogger` 的 `dev` 参数生效、`classnames` 与 `clamp` 正常导出

### 文档

- 新增 `List` 与 `DataTable` 的虚拟滚动示例
- `DataTable` 页补充排序、树形、行编辑三节及对应 props
- `Select` 页补充搜索、空态与加载态示例
- 重写 SSR 章节：哪些组件已支持服务端降级、为什么 `ColorPicker` / `SliderCaptcha` / 播放器
  不做适配、以及水合时如何避免重复渲染

## [0.0.5] - 2026-12-01

### 新增

- 新增 43 个内置图标，图标总数达到 123（120 个 24×24 描边图标 + 3 个品牌图标）：
  - 数据报表：`dashboard`、`chart-pie`、`trending-up`、`trending-down`、`activity`、`table`
  - 组织账号：`users`、`user-plus`、`building`、`briefcase`、`log-in`、`log-out`、`key`
  - 交易电商：`credit-card`、`wallet`、`money`、`shopping-cart`、`package`、`truck`、`receipt`、`gift`
  - 设备网络：`phone`、`mobile`、`printer`、`wifi`、`server`
  - 文件编辑：`save`、`share`、`undo`、`redo`、`history`、`archive`、`inbox`、`clipboard`、`qr-code`
  - 媒体与其它：`play`、`pause`、`volume-x`、`help`、`dots-vertical`
  - 品牌图标（实心）：`github`、`gitee`、`gitcode`
- 文档站图标墙为 0.0.5 新增图标加 `0.0.5` 版本角标
- 新增 `Markdown` 渲染组件：`marked` 只做词法解析、节点交给 Solid 渲染，`components` 可替换任意节点渲染
  （图片换成 `EWImage` 接入大图预览、代码块换成 `CodeBlock` 做高亮）
- 新增更新日志：`CHANGELOG.md`、`CHANGELOG.zh-CN.md` 与文档站「更新日志」页

### 变更

- `Collapse`、`Menu`、`Dropdown`、`Tabs`、`Tree`、`Carousel` 的整行条目与图标按钮统一复用 `Button`，
  不再手写原生 `<button>`；原有 hover / focus-visible / disabled 表现保持不变
- `Button` 新增 `id`、`tabindex`、`aria-controls`、`onKeyDown` 透传，支持标签页的 roving tabindex 与方向键导航

### 修复

- 升级 `ew-auto-image`、`ew-viewer` 到 `0.0.2`：`AutoImage` 悬停时不再有暗色遮罩挡住原图，改为在裁剪框内
  平移查看，底部进度条保留；组件随上游去掉临时的 `direction` / `zoom` 参数

### 依赖升级

- `ew-auto-image`、`ew-viewer` 升级到 `0.0.2`
- `ew-color-picker` 与 `@ew-color-picker/*` 全量升级到 `2.0.23`

### 文档

- 组件数量统一为唯一口径：84 个核心组件（= `src/components` 目录数 = 中英文 README 组件表行数）；
  组件总览页单独标注 97 个组件页面，因为它还包含 pro / bits / charts 扩展包与日期区间等变体页面
- 中英文 README 重构：新增目录、扩展包表、环境要求，图标章节按用途分组并标注新增版本
- 中文 README 补齐 ProComponents / JSON Schema Form / 图标章节，修正过期信息
- 补齐 MIT `LICENSE`

## [0.0.4] - 2026-11-30

### 新增

- `SliderCaptcha` 滑块验证码组件
- `SharePoster` 分享海报组件

### 文档

- 组件总览页按分类重新整理（数量口径已在 0.0.5 统一为 84 个核心组件）
- 文档站新增 admin 在线演示入口

## [0.0.3] - 2026-11-30

### 新增

- 新增 `ew-solid-ui-admin` 一站式后台方案包：`AdminLayout`、登录态 `createAuth`、CRUD / 表单 / 详情 / 异常页、路由适配
- 文档站 Playground 内嵌在线编辑器（`ew-iframe-editor`），切换示例时注入对应的 Solid TypeScript 代码

### 文档

- 线上示例页发布地址更新
- 文档站新增后台方案与 CLI 指南入口

## [0.0.2] - 2026-11-30

### 变更

- `@ew-color-picker/*` 依赖统一到 `2.0.18`
- 在线编辑器资源改为从 npm 加载，默认 CDN 指向 GitHub Pages

## [0.0.1] - 2026-11-30

### 新增

- 首个版本：完整 Solid.js 组件库，包含组件、5 套主题、中英文案、headless hooks 与纯函数工具

[0.0.5]: https://github.com/ew-solid-ui/ew-solid-ui/compare/v0.0.4...v0.0.5
[0.0.4]: https://github.com/ew-solid-ui/ew-solid-ui/compare/v0.0.3...v0.0.4
[0.0.3]: https://github.com/ew-solid-ui/ew-solid-ui/compare/v0.0.2...v0.0.3
[0.0.2]: https://github.com/ew-solid-ui/ew-solid-ui/compare/v0.0.1...v0.0.2
[0.0.1]: https://github.com/ew-solid-ui/ew-solid-ui/releases
