---
title: Headless 无头逻辑
description: 只提供状态与事件绑定，不渲染任何 DOM、不引入任何样式，适合你要完全自定义结构时使用
---

组件库分三层：纯工具函数 → headless hooks → 样式组件。headless 只提供状态与事件绑定，不渲染任何
DOM、不引入任何样式，适合你要完全自定义结构时使用。

> headless 的返回值都是函数（访问器）或现成的 props 对象，可以直接展开到原生元素上；同一个页面里
> headless 与组件可以混用。

## 01 引入

```ts
// headless 层的入口，零样式、零 DOM 结构
import {
  useCopy,
  useDismiss,
  useModal,
  useSelect,
  useDatePicker,
  useStorage,
  createChat,
  createMemoryStore,
  useReadAloud,
  useImageCompress,
  useFileView,
  useVoiceInput,
  useThrottleMarkdownRender,
  useFileDrop,
} from 'ew-solid-ui/headless'
```

## 02 useCopy

> 0.0.3 新增

复制按钮的通用逻辑：调用 `copy` 后进入 `copied` 状态，到时间自动复位；剪贴板权限被拒时会回退到临时
textarea，因此非 HTTPS 环境同样可用。主要返回：`copied, copy`。

```tsx
import { toast } from 'ew-solid-ui'
import { useCopy } from 'ew-solid-ui/headless'

function CopyButton(props: { text: string }) {
  const { copied, copy } = useCopy({
    duration: 1500,
    onCopied: () => toast.success('Copied'),
  })

  return (
    <button type="button" onClick={() => void copy(props.text)}>
      {copied() ? 'Copied' : 'Copy'}
    </button>
  )
}
```

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `duration` | `number` | `1600` | 「已复制」状态的保持时长（毫秒） |
| `onCopied` | `(text: string) => void` | — | 复制成功后的回调，常用来弹轻提示 |

| 返回值 | 类型 | 说明 |
| --- | --- | --- |
| `copied` | `() => boolean` | 是否处于「已复制」状态 |
| `copy` | `(text: string) => Promise<boolean>` | 复制文本；失败（权限被拒、空字符串）返回 false |

## 03 useStorage

> 0.0.7 新增

把 localStorage / sessionStorage 变成 Solid 信号：同 key 的实例共享一份管理器，`setValue` 后相互
同步，其他标签页写入也会自动同步；SSR 或隐私模式下自动降级到内存。主要返回：
`value, setValue, remove, clear, manager`。

```tsx
import { useStorage, StoreType } from 'ew-solid-ui/headless'

function ThemeSwitch() {
  const { value, setValue, remove } = useStorage('demo-theme', 'light', {
    storage: StoreType.LOCAL,   // 也可以切到 sessionStorage
  })

  return (
    <div>
      <span>{value()}</span>
      <button type="button" onClick={() => setValue(prev => (prev === 'light' ? 'dark' : 'light'))}>
        Toggle
      </button>
      <button type="button" onClick={remove}>Reset</button>
    </div>
  )
}
```

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `storage` | `StoreType` | `localStorage` | 存储区域，可切到 sessionStorage |
| `parse` | `'json' \| 'auto'` | `json` | `auto` 只在字符串以 `{`、`[`、`"` 开头时按 JSON 解析，兼容历史裸字符串 |
| `version / migrate` | `number / (oldValue, oldVersion) => T` | — | 数据结构升级：版本不匹配时走迁移函数 |
| `serializer / deserializer` | `(value: T) => string / (raw: string) => T` | — | 自定义序列化，可支持 Date、Map、Set 等类型 |
| `equals` | `(a: T, b: T) => boolean` | — | 相等判断，相等时跳过写入与通知 |
| `memoryFallback` | `boolean` | `true` | 存储不可用（SSR、隐私模式、配额满）时降级到内存 |
| `onError` | `(context: StorageErrorContext) => void` | — | 读写或解析失败的回调，便于接入日志上报 |

| 返回值 | 类型 | 说明 |
| --- | --- | --- |
| `value` | `() => T` | 当前值的访问器，读取即建立响应式依赖 |
| `setValue` | `(value: T \| ((prev: T) => T)) => void` | 写入新值，或基于旧值计算 |
| `remove` | `() => void` | 删除当前 key，值回落初始值 |
| `clear` | `() => void` | 清空本库管理的所有 key |
| `manager` | `IStorageManager<T>` | 底层管理器，可手动读快照或订阅变化 |

> 底层能力也一并从 headless 导出：`getStorageManager`、`retainStorageManager`、
> `releaseStorageManager`、`clearManagedStorage`、`isStorageEnabled`、`parseStr`，以及未包装的
> `useSolidStorage`。

[更多 API 与配置项（ew-responsive-store）](https://eveningwater.github.io/ew-responsive-store/)

## 04 createMemoryStore

> 0.0.9 新增

跨模块共享的内存状态：状态本身是普通对象，可以交给 IndexedDB、`JSON.stringify` 或结构化克隆；组件里
读 `store.state.count` 只订阅 `count`，改其他字段不会触发。只做第一层合并，嵌套对象需要整体替换；
与 `useStorage` 的区别是不落盘。

```tsx
import { createEffect } from 'solid-js'
import { createMemoryStore } from 'ew-solid-ui/headless'

// 在组件外创建，跨模块共享；状态本身是普通对象
export const appStore = createMemoryStore({
  count: 0,
  theme: 'light' as 'light' | 'dark',
})

// 组件外读写：浅合并，也支持函数式更新
appStore.setState({ theme: 'dark' })
appStore.setState(state => ({ count: state.count + 1 }))
appStore.getState() // 普通对象快照，可直接 JSON.stringify / 交给 IndexedDB

// 组件内读取自动追踪：只订阅 count，改 theme 不会触发
createEffect(() => console.log(appStore.state.count))

// 订阅变化；默认立即回调一次，可关掉并拿返回函数取消
const off = appStore.subscribe(state => save(state), { immediate: false })
off()
```

在 service 里定义，组件各自只读需要的字段 —— 只订阅读取到的顶层 key：

```ts
// services/player.ts —— 在组件外创建，任何模块都能直接 import
import { createMemoryStore } from 'ew-solid-ui/headless'

export const playerStore = createMemoryStore({
  playing: false,
  volume: 0.8,
  track: { id: '', title: '' },
})

export function play(track: { id: string; title: string }) {
  playerStore.setState({ playing: true, track }) // 浅合并，只更新这两个字段
}

export function setVolume(volume: number) {
  playerStore.setState({ volume })
}

export function reset() {
  // 整体替换：旧对象里不存在的 key 会被真正删除
  playerStore.replaceState({ playing: false, volume: 0.8, track: { id: '', title: '' } })
}
```

```tsx
import { playerStore, setVolume } from './services/player'

function VolumeSlider() {
  // 只读 volume：改 playing / track 不会让这里重新执行
  return (
    <input
      type="range"
      value={playerStore.state.volume}
      onInput={event => setVolume(Number(event.currentTarget.value))}
    />
  )
}

function NowPlaying() {
  // 只读 track.title：改音量不会让这里重新执行
  return <span>{playerStore.state.track.title}</span>
}
```

快照与订阅：`getState()` 可直接序列化落库，`replaceState` 用于整体恢复；`subscribe` 对任何非空更新
回调，需要字段级响应时直接在组件里读 `state.xxx`。

```ts
import { playerStore } from './services/player'

// 任何非空更新都会回调；immediate 默认 true，这里只要后续变化
const off = playerStore.subscribe(state => {
  localStorage.setItem('player', JSON.stringify(state))
}, { immediate: false })

// getState() 是普通对象快照，可直接落库；启动时用 replaceState 整体恢复
await db.put('player', playerStore.getState())
const saved = await db.get('player')
if (saved) playerStore.replaceState(saved)

off() // 组件内订阅也可以交给 onCleanup(off)

// state 是只读代理，直接赋值会告警并在严格模式下抛错
// playerStore.state.volume = 1  ❌ 请用 setVolume / setState
```

| 返回值 | 类型 | 说明 |
| --- | --- | --- |
| `state` | `T` | 只读代理，读取顶层属性即建立依赖；直接赋值会被拦下，请用 setState / replaceState |
| `getState` | `() => T` | 组件外读取当前状态的普通对象快照，可直接序列化或交给 IndexedDB |
| `setState` | `Partial<T> \| ((state: T) => Partial<T> \| null \| undefined) => void` | 只做第一层合并；函数式更新返回 null / undefined / 空对象时不通知订阅者 |
| `replaceState` | `(next: T) => void` | 整体替换状态，旧对象里不存在的 key 会被真正删除 |
| `subscribe` | `(listener: (state: T) => void, options?: { immediate?: boolean }) => () => void` | 任何非空更新都会回调；immediate 默认 true；返回可重复调用的取消函数，owner 销毁时自动清理 |

## 05 其他 hooks

它们支撑着库内 Select、Modal、DatePicker、BubbleList 等组件的交互，也可以单独拿出来拼自己的 UI。

| Hook | 用途 | 主要返回 | 新增版本 |
| --- | --- | --- | --- |
| `useCopy` | 复制到剪贴板并维护「已复制」状态，内置非安全上下文的回退方案 | `copied, copy` | `0.0.3` |
| `useDismiss` | 浮层关闭行为：点击外部、按 Esc 时回调，返回 setRootRef 注册根元素 | `setRootRef` | `0.0.1` |
| `useModal` | 弹窗行为：Esc / 点遮罩关闭、锁滚动、打开聚焦与关闭后还原焦点 | `getOverlayProps, getDialogProps` | `0.0.1` |
| `useSelect` | 下拉选择：开关、单选、键盘导航与 a11y 属性 | `open, selected, getTriggerProps, getMenuProps, getItemProps` | `0.0.1` |
| `useDatePicker` | 日期选择：日历网格、视图切换、选中与清空 | `weeks, displayValue, pick, prevMonth, nextMonth` | `0.0.1` |
| `createChat` | 对话状态机：发送、流式追加、中止与重发，不依赖任何 UI | `messages, sending, send, abort, reload` | `0.0.1` |
| `createVirtualizer` | 固定行高虚拟滚动内核，itemHeight 传函数时支持变高；List 与 DataTable 共用 | `range, offset, totalSize, scrollToIndex` | `0.0.6` |
| `useReadAloud` | 语音朗读：默认 Web Speech，传入 adapter 播放后端 TTS；含暂停、继续、停止与进度 | `state, progress, speak, pause, resume, stop` | `0.0.8` |
| `useImageCompress` | 上传前压缩图片：长边限制、WebP 编码、体积回落，并维护 loading / error / result | `compress, compressing, error, result` | `0.0.8` |
| `useFileView` | 附件预览：把 File 或业务标识解析成 object URL，按扩展名判断图片 / PDF，并给出打开或下载链接 | `url, type, image, loading, error, link, reload` | `0.0.11` |
| `useVoiceInput` | 语音输入：录音、计时与取消，转写走适配器；权限、设备、未录到声音、时长上限与空结果统一归因 | `status, seconds, available, toggle, start, stop, cancel, getAnalyser` | `0.0.11` |
| `useThrottleMarkdownRender` | 流式内容节流：按上次渲染耗时决定下一次更新时机，突发增量合并为最新值 | `rendered` | `0.0.11` |
| `useFileDrop` | 页面级拖拽上传：监听目标上的拖入与松手，深度计数判断是否真正离开，只认带 Files 的拖拽 | `dragging, setHandler` | `0.0.11` |

### useDismiss

浮层关闭行为：点击外部、按 Esc 时回调，返回 `setRootRef` 注册根元素。主要返回：`setRootRef`。

```tsx
import { useDismiss } from 'ew-solid-ui/headless'

const { setRootRef } = useDismiss({
  enabled: open,               // 未展开时不监听
  onDismiss: () => setOpen(false),
})

return (
  <div ref={setRootRef}>
    {/* 自己的触发器和浮层 */}
  </div>
)
```

### 语音朗读与图片压缩

语音朗读与图片压缩同样只提供逻辑：前者默认走 Web Speech，adapter 交给调用方接后端 TTS；后者把 canvas
压缩包成 `compress` / `compressing` / `error` / `result`。`useReadAloud` 主要返回：
`state, progress, speak, pause, resume, stop`。

```tsx
import { useReadAloud } from 'ew-solid-ui/headless'

function ReadButton(props: { text: string }) {
  const { state, progress, speak, pause, resume, stop } = useReadAloud({
    text: () => props.text,          // 默认用浏览器 Web Speech
    // adapter: 后端 TTS，返回音频 URL / Blob，请求与鉴权由你实现
    // adapter: async ({ text, signal }) => {
    //   const response = await fetch('/api/tts', { method: 'POST', body: JSON.stringify({ text }), signal })
    //   return response.blob()
    // },
  })

  return (
    <button type="button" onClick={() => (state() === 'playing' ? pause() : void speak())}>
      {state()} {Math.round(progress() * 100)}%
    </button>
  )
}
```

`useImageCompress` 主要返回：`compress, compressing, error, result`。

```tsx
import { useImageCompress } from 'ew-solid-ui/headless'

const { compress, compressing, error, result } = useImageCompress({
  maxEdge: 1920,
  maxBytes: 800 * 1024,
})

async function onChange(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  // 返回 { blob, width, height, mime, filename, originalSize, ... }
  const compressed = await compress(file)
  await upload(new File([compressed.blob], compressed.filename, { type: compressed.mime }))
}
```

### useFileView

附件预览：把 `File` 或业务标识解析成 object URL，按扩展名判断图片 / PDF，并给出打开或下载链接。主要
返回：`url, type, image, loading, error, link, reload`。

附件预览同样只有逻辑：`File` 或业务标识交给 resolver 换回原件，object URL 在来源切换与卸载时自动
回收；SVG 走 `data:` 地址，单独打开时不与页面同源。链接默认让 PDF 与位图新标签打开、其余下载，可用
`toLink` / `openInTab` 接管。

```tsx
import { Show } from 'solid-js'
import { useFileView } from 'ew-solid-ui/headless'

// 已落库的附件传业务标识，由 resolver 取回原件
const view = useFileView(() => attachment.id, {
  name: () => attachment.name,
  resolver: ({ source }) => loadFile(source), // IndexedDB / 远端 / 任意存储
})

// 草稿直接传 File，不需要 resolver
const draft = useFileView(() => props.file)

<Show when={view.image()} fallback={<a {...view.link()}>{attachment.name}</a>}>
  <Show when={view.url()}>{url => <img src={url()} alt={attachment.name} />}</Show>
</Show>
```

### useVoiceInput

语音输入：录音、计时与取消，转写走适配器；权限、设备、未录到声音、时长上限与空结果统一归因。主要
返回：`status, seconds, available, toggle, start, stop, cancel, getAnalyser`。

语音输入只提供状态机：默认用 MediaRecorder 录音，需要指定编码（如 16kHz WAV）时用 recorder 适配器
替换；转写交给 `transcribe` 适配器，权限被拒、无设备、未录到声音（`no-audio`）、空结果与转写失败都会
带 reason 回调，另提供 `getAnalyser` 画波形。

```tsx
import { useVoiceInput } from 'ew-solid-ui/headless'

const voice = useVoiceInput({
  // 转写交给后端 ASR，请求与鉴权由你实现
  transcribe: async (audio, { signal, mimeType }) => {
    const body = new FormData()
    body.append('file', audio, 'voice.webm')
    const response = await fetch('/api/asr', { method: 'POST', body, signal })
    return response.text()
  },
  maxDuration: 120,
  onText: text => setValue(value => value + text),
  onError: ({ reason }) => toast.error(reason),
})

<button type="button" onClick={voice.toggle}>
  {voice.status() === 'recording' ? `${voice.seconds()}s` : 'Voice'}
</button>
```

### SSE 与 Markdown 节流

流式对话还需要两件基础设施：SSE 解析与 Markdown 渲染节流。前者按 WHATWG 规范把 `text/event-stream`
拆成事件，支持多行 data、注释行、CRLF 跨分片与中止取消；后者按上次渲染耗时决定下一次提交时机，连续
增量合并为最新内容，关闭节流时直接返回最新值。`useThrottleMarkdownRender` 主要返回：`rendered`。

```ts
import { readServerSentEvents } from 'ew-solid-ui'

const response = await fetch('/api/chat', { method: 'POST', body, signal })
for await (const event of readServerSentEvents(response.body!, signal)) {
  if (event.event === 'delta') append(event.data)
}

// 只需要解析已有文本时：new ServerSentEventDecoder().push(text)
```

```tsx
import { useThrottleMarkdownRender } from 'ew-solid-ui/headless'

const rendered = useThrottleMarkdownRender(content, () => streaming())

<Markdown content={rendered()} />
```

### useFileDrop

页面级拖拽上传：监听目标上的拖入与松手，深度计数判断是否真正离开，只认带 `Files` 的拖拽。主要返回：
`dragging, setHandler`。

拖拽上传是页面级能力：默认监听 `document`，用深度计数避免子元素来回触发 enter / leave，只接受带
`Files` 的拖拽，松手时把文件列表交出；`enabled` 可随时关闭，`target` 可换成某个容器，`setHandler`
用来替换回调。

```tsx
import { Show } from 'solid-js'
import { useFileDrop } from 'ew-solid-ui/headless'

const drop = useFileDrop({ onDrop: files => files.forEach(upload) })

<Show when={drop.dragging()}>
  <div class="drop-mask">松手即可上传</div>
</Show>
```

### useVanillaStorage

存储也不绑定 Solid：`useVanillaStorage` 返回
`{ value, setValue, updateValue, reset, remove, clear, subscribe, destroy }`，同一个 key 共享一个
管理器，`subscribe` 手动订阅变化；适合原生脚本、微前端或其他渲染层读写同一份 localStorage，SSR 下自动
降级为内存实现。需要响应式时仍用 `useSolidStorage`。

```ts
import { useVanillaStorage } from 'ew-solid-ui/headless'

// 同一个 key 的所有调用共享一个管理器
const draft = useVanillaStorage('editor:draft', { title: '', body: '' })

draft.setValue({ title: 'New post', body: '' })
draft.updateValue(current => ({ ...current, body: 'Hello' }))

// 手动订阅：适合原生脚本、微前端或其他渲染层
const off = draft.subscribe(next => console.log('draft changed', next))
console.log(draft.value)

off()
draft.destroy()
```

## 06 3D 与沉浸式能力

> 0.0.12 新增

渲染与沉浸式场景需要的底层能力同样放在 headless：容器尺寸与帧循环、全屏与陀螺仪、WebGL 与「减少动态
效果」探测、帧率档位、快捷键、空闲与页面可见性。它们不渲染任何 DOM，Canvas 组件内部用的就是这几个
API。

```ts
// 3D 与沉浸式场景能力，同样零样式、零 DOM 结构
import {
  createElementSize,
  createAnimationLoop,
  createFullscreen,
  createDeviceOrientation,
  useHotkey,
  createWebGLSupport,
  createReducedMotion,
  createPerformanceMonitor,
  createIdle,
  createPageVisible,
  createAssetProgress,
  bindLoadingManager,
  createGLTFLoader,
  createPointer,
  createDisposeScope,
  captureCanvas,
} from 'ew-solid-ui/headless'
```

### 十六个 API 一览

| API | 用途 | 主要返回 | 新增版本 |
| --- | --- | --- | --- |
| `createElementSize` | 监听容器尺寸与像素比，ResizeObserver 优先，缺失时回退 window resize | `width, height, dpr, ref` | `0.0.12` |
| `createAnimationLoop` | 单个 requestAnimationFrame 循环，回调拿到 delta / elapsed / fps；页面隐藏时暂停 | `start, stop, running` | `0.0.12` |
| `createFullscreen` | 全屏能力（含 webkit 前缀与 iOS video 兜底），默认作用于 documentElement，状态随 fullscreenchange 同步；第二参数 onChange 覆盖 Esc / 系统手势退出 | `isSupported, isFullscreen, enter, exit, toggle`；选项 `onChange` | `0.0.12` |
| `createDeviceOrientation` | 设备朝向：iOS 13+ 需先申请权限，采样值按 damping 指数平滑 | `supported, status, value, request, stop` | `0.0.12` |
| `useHotkey` | 组合键绑定：mod 在 macOS 映射 ⌘、其余平台映射 Ctrl，默认忽略输入控件内的事件 | 无返回，命中即调用回调 | `0.0.12` |
| `createWebGLSupport` | WebGL 能力探测：一次性同步结果，优先 webgl2、其次 webgl，并给出不可用原因 | `supported, version, reason, maxTextureSize, maxRenderbufferSize, maxSamples, maxAnisotropy, floatRenderTarget` | `0.0.12` |
| `createReducedMotion` | 系统「减少动态效果」开关，读取 matchMedia 并监听 change，SSR 下返回默认值 | `Accessor<boolean>` | `0.0.12` |
| `createPerformanceMonitor` | 帧率与画质档位：默认低于目标 50% 降到 2 档、75% 降到 1 档，高于 90% 逐级回升；dropBelow / raiseAbove / hysteresis / degradeOnly 可配，onSample 拿到每个窗口的 fps | `fps, level, sample, start, stop, reset`；选项 `targetFps, sampleSize, dropBelow, raiseAbove, hysteresis, degradeOnly, onSample, onQualityChange` | `0.0.12` |
| `createIdle` | 用户空闲检测：任意活动事件重置计时器，超时后置为 idle | `idle, reset` | `0.0.12` |
| `createPageVisible` | 页面可见性：基于 document.visibilityState，SSR 下恒为 true | `Accessor<boolean>` | `0.0.12` |
| `createAssetProgress` | 聚合多资源加载进度，字节数未知时按完成数量收敛，可直接喂给 LoadingOverlay.progress | `progress, loaded, total, done, failed, setExpected, track, complete, fail, reset` | `0.0.12` |
| `bindLoadingManager` | 把 three 的 LoadingManager 接到 createAssetProgress：按资源条数推进，保留原有回调并可解绑 | `(progress, manager) => unbind` | `0.0.12` |
| `createGLTFLoader` | 按需动态加载 three 的 GLTFLoader，可选 Draco / KTX2 / meshopt，统一 dispose；three 为可选 peer | `(options) => Promise<{ loader, decoders, load, dispose }>` | `0.0.12` |
| `createPointer` | 追踪指针的相对坐标与 NDC，只读事件、不 preventDefault，触摸与鼠标统一处理 | `x, y, ndcX, ndcY, inside, isDown` | `0.0.12` |
| `createDisposeScope` | 资源释放作用域：统一收集 renderer / geometry / material / texture，逆序释放且幂等 | `add, dispose, disposed` | `0.0.12` |
| `captureCanvas` | 把画布导出为图片 Blob，传 filename 时顺带触发下载；WebGL 画布需 preserveDrawingBuffer 或在 render 后立刻调用 | `(canvas, { type, quality, filename }) => Promise<Blob>` | `0.0.12` |

### 尺寸与帧循环

尺寸与帧循环是渲染场景的地基：`createElementSize` 通过 `ref` 绑定容器并用 `ResizeObserver` 追踪
宽高，`dpr` 一并给出，方便按像素比设置绘制缓冲区；`createAnimationLoop` 只跑一个 rAF 循环并把
`delta` / `elapsed` / `fps` 算好，`start` / `stop` 幂等，页面隐藏时自动暂停、恢复可见后继续。

```ts
import { createElementSize, createAnimationLoop } from 'ew-solid-ui/headless'

// 容器尺寸与像素比：ref 绑定元素，宽高随 ResizeObserver 更新
const size = createElementSize(() => containerEl, { dpr: true })

// 单个 rAF 循环：delta / elapsed / fps 由内核算好
const loop = createAnimationLoop(({ delta, elapsed, fps }) => {
  renderer.setSize(size.width(), size.height(), size.dpr())
  renderer.render(scene, camera, delta, fps)
}, { pauseOnHidden: true })

loop.start()
// onCleanup(() => loop.stop())
```

### 环境能力

环境能力各有明确的降级路径：`createWebGLSupport` 先试 `webgl2` 再试 `webgl`，失败时给出 reason；
`createFullscreen` 兼容 webkit 前缀并让 `isFullscreen` 跟随 `fullscreenchange`；
`createDeviceOrientation` 在 iOS 13+ 先 `requestPermission`，采样值按 damping 平滑；
`createReducedMotion` 读取系统偏好，便于把入场动画换成一个静态首帧。

```ts
import {
  createDeviceOrientation,
  createFullscreen,
  createReducedMotion,
  createWebGLSupport,
} from 'ew-solid-ui/headless'

// 能力探测是一次性同步结果，优先 webgl2，同时给出纹理 / MSAA / 浮点 RT 上限
const webgl = createWebGLSupport()   // { supported, version?, reason?, maxTextureSize, ... }

// 全屏：默认 documentElement，也可传入自己的画布容器
const fullscreen = createFullscreen(() => stageEl)
await fullscreen.toggle()

// 陀螺仪：iOS 13+ 先申请权限，采样值按 damping 指数平滑
const orientation = createDeviceOrientation({ damping: 0.2 })
await orientation.request()

// 系统「减少动态效果」：开启时降级成静态首帧
const reduced = createReducedMotion()
if (reduced()) skipIntroAnimation()
```

### 交互侧

交互侧同样只给状态：`createPerformanceMonitor` 按采样窗口算出 `fps` 并给出 0-2 的画质档位，可直接
用来调像素比；`useHotkey` 支持 `mod+k`、`shift+r`、`Escape` 这类组合，输入控件内默认忽略；
`createIdle` 在无活动超时后置为 `idle`；`createPageVisible` 跟随 `document.visibilityState`，SSR 下
恒为 true。

```ts
import {
  createIdle,
  createPageVisible,
  createPerformanceMonitor,
  useHotkey,
} from 'ew-solid-ui/headless'

// 帧率监控：创建即开始采样；也可用 sample(delta) 喂自己的循环数据
const monitor = createPerformanceMonitor({
  targetFps: 60,
  onQualityChange: level => renderer.setPixelRatio(level === 0 ? 2 : 1),
})
monitor.fps()      // 最近一个采样窗口的帧率
monitor.level()    // 0 最高，2 最低

// 快捷键：mod 在 macOS 映射 ⌘、其余平台映射 Ctrl；输入控件内默认忽略
useHotkey(
  {
    'mod+k': () => palette.open(),
    'shift+r': () => camera.reset(),
    Escape: () => selection.clear(),
  },
  { preventDefault: true },
)

// 空闲：3 秒无活动后置为 idle，适合隐藏光标或停掉待机动画
const { idle, reset } = createIdle({ timeout: 3000 })

// 页面可见性：SSR 下恒为 true
const visible = createPageVisible()
```

### 资产进度

资产链路只差一张进度表：`createAssetProgress` 聚合多个资源的字节进度，字节数未知时按完成数量收敛，
`track` / `complete` / `fail` 覆盖加载中、完成与失败三种状态，`progress` 可直接喂给
`LoadingOverlay`。

```ts
import { createAssetProgress, bindLoadingManager } from 'ew-solid-ui/headless'

const assets = createAssetProgress({
  total: 2,
  onComplete: () => overlay.hide(),
})

// three 的 LoadingManager：onStart 注册、onProgress 标记完成、onError 标记失败
bindLoadingManager(assets, manager)

loader.load('scene.glb', gltf => scene.add(gltf.scene))

assets.progress()   // 0-100
assets.done()       // 全部完成
assets.failed()     // 是否出现过失败
```

### 指针与清理

交互与清理同样不需要样板代码：`createPointer` 把指针换算成相对坐标与 NDC，只读事件、不抢控制器；
`createDisposeScope` 收集全部 GPU 资源并在卸载时逆序释放，避免漏掉 WebGL 上下文。

```ts
import { createPointer, createDisposeScope } from 'ew-solid-ui/headless'

const pointer = createPointer(() => canvasEl)
pointer.ndcX()    // -1..1，顶部 y 为 1
pointer.ndcY()
pointer.inside()  // 指针是否在画布内
pointer.isDown()

// 统一收集资源，逆序释放，dispose 幂等
const scope = createDisposeScope()
scope.add(texture, material, geometry, renderer)
scope.dispose()
```

### 画布导出

分享图不需要手写 `toBlob`：`captureCanvas` 直接返回 `Blob`，传 `filename` 时顺带触发下载；WebGL
画布要 `preserveDrawingBuffer: true`，或在每帧 render 之后立刻调用，否则可能拿到空白图。

```ts
import { captureCanvas } from 'ew-solid-ui/headless'

// 只要图片数据：返回 Blob，可继续上传或存进 IndexedDB
const blob = await captureCanvas(canvasEl)

// 分享图：传 filename 直接触发下载
await captureCanvas(canvasEl, { filename: 'scene.png', type: 'image/png' })

// WebGL 画布需 preserveDrawingBuffer: true，或在上一次 render 之后立刻调用
```

### 沉浸模式

沉浸模式不需要新 API：`createFullscreen` 提供 `isFullscreen` / `enter` / `exit`，`createIdle` 提供
`idle`，两者用同一个容器 ref 就能组合出「全屏隐藏 chrome、闲置淡出、Esc 退出」。

```ts
import { Show } from 'solid-js'
import { createFullscreen, createIdle } from 'ew-solid-ui/headless'

const fullscreen = createFullscreen(() => stageEl)
const idle = createIdle({ timeout: 2000 })

// 全屏后隐藏 chrome，闲置 2s 淡出，Esc 退出由浏览器原生处理
<div
  ref={stageEl}
  class="stage"
  classList={{ 'stage--immersive': fullscreen.isFullscreen(), 'stage--idle': idle.idle() }}
>
  <Show when={!fullscreen.isFullscreen()}>
    <button onClick={() => fullscreen.toggle()}>全屏</button>
  </Show>
</div>
```

### 最小 three 接入配方

最小 three 接入配方：`Canvas` 用 `bufferMode="external"` 共享 context，`onResize` 同步相机与渲染器，
`createPointer` / `createAssetProgress` / `bindLoadingManager` / `LoadingOverlay` /
`createDisposeScope` 各就各位，`quality` 直接接 `monitor.level()`；接了 `EffectComposer` 就在同一个
`onResize` 里同步 `setPixelRatio` / `setSize`；GLTF 的字节进度接到 `assets.track`，失败时遮罩切到
错误态并给出重试。

```ts
import { onCleanup } from 'solid-js'
import { Canvas, LoadingOverlay } from 'ew-solid-ui'
import {
  bindLoadingManager,
  createAssetProgress,
  createDisposeScope,
  createGLTFLoader,
  createPerformanceMonitor,
  createPointer,
} from 'ew-solid-ui/headless'
import * as THREE from 'three'

// three 是可选 peer：pnpm add three
let stageEl: HTMLDivElement | undefined
let renderer: THREE.WebGLRenderer
let scene: THREE.Scene
let camera: THREE.PerspectiveCamera

const scope = createDisposeScope()
const assets = createAssetProgress()
const monitor = createPerformanceMonitor()
const pointer = createPointer(() => stageEl)

// 重试入口，由 onCreated 里的 loader 赋值 / Retry hook assigned by the loader inside onCreated
let loadScene = () => {}

<Canvas
  ref={el => (stageEl = el)}
  bufferMode="external"
  dpr={[1, 2]}
  quality={monitor.level()}
  overlay={
    <LoadingOverlay
      visible={!assets.done()}
      error={assets.failed()}
      progress={assets.progress()}
      onRetry={() => loadScene()}
    />
  }
  onCreated={async ({ canvas, gl }) => {
    renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true })
    scene = new THREE.Scene()
    camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
    scope.add(renderer)

    const manager = new THREE.LoadingManager()
    bindLoadingManager(assets, manager)
    const gltf = await createGLTFLoader({
      manager,
      renderer,
      draco: '/draco/',
      ktx2: '/ktx2/',
    })
    scope.add(gltf)

    loadScene = () => {
      assets.reset()
      gltf.load(
        '/scene.glb',
        result => scene.add(result.scene as THREE.Object3D),
        // 进度事件带字节数，单个大模型才不会从 0 直接跳到 100
        // The progress event carries bytes, so a single large model no longer jumps 0 → 100
        event => assets.track('/scene.glb', event.loaded, event.total),
      )
    }
    loadScene()
  }}
  onResize={({ width, height, dpr }) => {
    renderer.setPixelRatio(dpr)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    // 接了 EffectComposer 时在同一处同步，后处理分辨率才不会和画布脱节
    // Sync EffectComposer here as well, otherwise its resolution drifts from the canvas
    // composer.setPixelRatio(dpr)
    // composer.setSize(width, height)
  }}
  onFrame={({ delta }) => {
    monitor.sample(delta)
    // pointer.ndcX() / pointer.ndcY() 直接交给 Raycaster
    renderer.render(scene, camera)
  }}
/>

onCleanup(() => scope.dispose())
```

## 07 在线试试

四个示例直接跑在文档页上：选一个文件看预览与链接策略，把文件拖到页面任意位置看拖拽态，点按钮看流式
Markdown 的节流效果，录一段音走完录音到转写的状态机（转写为模拟结果）。

原页面上的示例是可交互的，Markdown 无法复现，请打开
[在线演示](https://ew-solid-ui.github.io/ew-solid-ui/#/zh/headless) 体验。

## 08 什么时候用

需要改结构、改样式，或者要接自己的设计系统时用 headless；只是常规用法时直接用组件，能少写键盘导航、
焦点管理和 a11y 属性。