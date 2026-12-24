---
title: Headless
description: State and event wiring without any DOM or styles, for when you need full control over markup
---

The library has three layers: pure utilities → headless hooks → styled components. Headless provides state
and event wiring only — no DOM, no styles — for when you need full control over markup.

> Everything headless returns is an accessor or a ready-to-spread props object, so you can spread it onto
> native elements; hooks and components can be mixed freely on the same page.

## 01 Import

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

> New in 0.0.3

Shared logic for copy buttons: `copy()` flips the `copied` flag and resets it after a delay. When the
clipboard permission is denied it falls back to a temporary textarea, so it works in non-HTTPS contexts
too. Main return: `copied, copy`.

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

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `duration` | `number` | `1600` | How long the copied state stays on |
| `onCopied` | `(text: string) => void` | — | Called after a successful copy, e.g. to show a toast |

| Return | Type | Description |
| --- | --- | --- |
| `copied` | `() => boolean` | Whether the copied state is active |
| `copy` | `(text: string) => Promise<boolean>` | Copy text; resolves false on failure (permission denied, empty string) |

## 03 useStorage

> New in 0.0.7

Turns localStorage / sessionStorage into a Solid signal: instances sharing a key use one manager and sync
with each other and across tabs. It falls back to memory under SSR or private mode. Main return:
`value, setValue, remove, clear, manager`.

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

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `storage` | `StoreType` | `localStorage` | Storage area; switch to sessionStorage when needed |
| `parse` | `'json' \| 'auto'` | `json` | `auto` only parses JSON when the string starts with `{`, `[` or `"`; keeps legacy bare strings |
| `version / migrate` | `number / (oldValue, oldVersion) => T` | — | Data migration: run migrate when the stored version differs |
| `serializer / deserializer` | `(value: T) => string / (raw: string) => T` | — | Custom (de)serialization for Date, Map, Set and more |
| `equals` | `(a: T, b: T) => boolean` | — | Equality check; skips writes and notifications when equal |
| `memoryFallback` | `boolean` | `true` | Fall back to memory when storage is unavailable (SSR, private mode, quota) |
| `onError` | `(context: StorageErrorContext) => void` | — | Called on read/write/parse errors for logging or reporting |

| Return | Type | Description |
| --- | --- | --- |
| `value` | `() => T` | Accessor for the current value; reads are tracked |
| `setValue` | `(value: T \| ((prev: T) => T)) => void` | Write a new value or compute it from the previous one |
| `remove` | `() => void` | Remove the key and fall back to the initial value |
| `clear` | `() => void` | Clear every key managed by the library |
| `manager` | `IStorageManager<T>` | Low-level manager for snapshots and manual subscriptions |

> Low-level helpers are exported too: `getStorageManager`, `retainStorageManager`,
> `releaseStorageManager`, `clearManagedStorage`, `isStorageEnabled`, `parseStr` and the unwrapped
> `useSolidStorage`.

[More API (ew-responsive-store)](https://eveningwater.github.io/ew-responsive-store/)

## 04 createMemoryStore

> New in 0.0.9

In-memory state shared across modules: the value stays a plain object, safe for IndexedDB,
`JSON.stringify` and structured clone. Reading `store.state.count` tracks only `count`, so other fields do
not re-run it. Merging is shallow — replace nested objects as a whole. Unlike `useStorage`, nothing is
persisted.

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

Define it in a service, then let each component read only what it needs — only the top-level keys it
reads are tracked:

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

Snapshots and subscriptions: `getState()` serializes straight into storage and `replaceState` restores a
whole snapshot. `subscribe` fires on any non-empty update; for field-level reactions read `state.xxx` in
the component.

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

| Return | Type | Description |
| --- | --- | --- |
| `state` | `T` | Read-only proxy: reading a top-level key tracks it. Direct assignment is blocked; use setState / replaceState |
| `getState` | `() => T` | Plain-object snapshot for reads outside reactive scopes; safe to serialize or hand to IndexedDB |
| `setState` | `Partial<T> \| ((state: T) => Partial<T> \| null \| undefined) => void` | Shallow merge only; an updater returning null / undefined / an empty object does not notify subscribers |
| `replaceState` | `(next: T) => void` | Replace the whole state, genuinely dropping keys absent from next |
| `subscribe` | `(listener: (state: T) => void, options?: { immediate?: boolean }) => () => void` | Runs on every non-empty update; immediate defaults to true. Returns an idempotent unsubscriber that also cleans up with its owner |

## 05 Other hooks

They power the interactions of Select, Modal, DatePicker and BubbleList inside the library, and can be
used on their own to build custom UI.

| Hook | Purpose | Main return | Since |
| --- | --- | --- | --- |
| `useCopy` | Copy to clipboard with a copied flag and a fallback for insecure contexts | `copied, copy` | `0.0.3` |
| `useDismiss` | Popup dismissal: outside click and Esc, with setRootRef to register the root | `setRootRef` | `0.0.1` |
| `useModal` | Dialog behavior: Esc / mask close, scroll lock, focus in and restore on close | `getOverlayProps, getDialogProps` | `0.0.1` |
| `useSelect` | Select behavior: open state, single choice, keyboard navigation and a11y props | `open, selected, getTriggerProps, getMenuProps, getItemProps` | `0.0.1` |
| `useDatePicker` | Date picker: calendar grid, view switching, picking and clearing | `weeks, displayValue, pick, prevMonth, nextMonth` | `0.0.1` |
| `createChat` | Chat state machine: send, stream append, abort and reload without any UI | `messages, sending, send, abort, reload` | `0.0.1` |
| `createVirtualizer` | Virtual scrolling core for List and DataTable; pass a function to itemHeight for variable rows | `range, offset, totalSize, scrollToIndex` | `0.0.6` |
| `useReadAloud` | Read aloud: Web Speech by default, backend TTS via an adapter, with pause, resume, stop and progress | `state, progress, speak, pause, resume, stop` | `0.0.8` |
| `useImageCompress` | Pre-upload compression: long-edge limit, WebP encoding, size back-off, with loading / error / result | `compress, compressing, error, result` | `0.0.8` |
| `useFileView` | Attachment preview: resolve a File or a business key into an object URL, classify images / PDFs by extension and return an open-or-download link | `url, type, image, loading, error, link, reload` | `0.0.11` |
| `useVoiceInput` | Voice input: recording, elapsed time and cancellation with a transcription adapter; permission, device, time-limit and empty-result errors are classified | `status, seconds, available, toggle, start, stop, cancel, getAnalyser` | `0.0.11` |
| `useThrottleMarkdownRender` | Streaming throttle: the next update waits for the last render cost, and bursts collapse into the latest value | `rendered` | `0.0.11` |
| `useFileDrop` | Page-level drag and drop: watches a target for drag and drop, counts enter/leave depth and only accepts drags carrying Files | `dragging, setHandler` | `0.0.11` |

### useDismiss

Popup dismissal: outside click and Esc, with `setRootRef` to register the root. Main return: `setRootRef`.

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

### Read aloud and image compression

Read-aloud and image compression stay logic-only too: the former uses Web Speech by default and lets the
caller plug backend TTS through an adapter; the latter wraps canvas compression as `compress` /
`compressing` / `error` / `result`. Main return of `useReadAloud`:
`state, progress, speak, pause, resume, stop`.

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

Main return of `useImageCompress`: `compress, compressing, error, result`.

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

Attachment preview: resolve a `File` or a business key into an object URL, classify images / PDFs by
extension and return an open-or-download link. Main return: `url, type, image, loading, error, link,
reload`.

Attachment preview stays logic-only: hand a `File` or a business key to the resolver and get the original
back, while object URLs are revoked on source changes and unmount. SVG goes through a `data:` URL so
opening it directly is not same-origin with the page. Links open PDFs and bitmaps in a new tab and
download the rest; `toLink` / `openInTab` take over.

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

Voice input: recording, elapsed time and cancellation with a transcription adapter; permission, device,
time-limit and empty-result errors are classified. Main return:
`status, seconds, available, toggle, start, stop, cancel, getAnalyser`.

Voice input only ships the state machine: MediaRecorder records by default, and a recorder adapter
replaces it when a specific encoding is needed (say 16kHz WAV). Transcription goes through the
`transcribe` adapter; denied permission, missing devices, no captured audio (`no-audio`), empty results
and failed transcription all report a reason, and `getAnalyser` drives waveforms.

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

### SSE and throttled Markdown

Streaming chat needs two more building blocks: SSE parsing and Markdown render throttling. The former
turns `text/event-stream` into events per the WHATWG spec, handling multi-line data, comment lines, CRLF
across chunks and cancellation; the latter commits based on the last render cost, collapses bursts into
the latest value and returns the latest content directly when throttling is off. Main return of
`useThrottleMarkdownRender`: `rendered`.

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

Page-level drag and drop: watches a target for drag and drop, counts enter/leave depth and only accepts
drags carrying `Files`. Main return: `dragging, setHandler`.

Drag and drop here is page-level: it listens on `document` by default, counts enter / leave depth so child
elements do not flicker the state, accepts only drags carrying `Files` and hands over the file list on
drop; `enabled` turns it off, `target` points at a container and `setHandler` replaces the callback.

```tsx
import { Show } from 'solid-js'
import { useFileDrop } from 'ew-solid-ui/headless'

const drop = useFileDrop({ onDrop: files => files.forEach(upload) })

<Show when={drop.dragging()}>
  <div class="drop-mask">松手即可上传</div>
</Show>
```

### useVanillaStorage

Storage is not tied to Solid either: `useVanillaStorage` returns
`{ value, setValue, updateValue, reset, remove, clear, subscribe, destroy }`, shares one manager per key
and exposes manual `subscribe`; use it from vanilla scripts, micro-frontends or other render layers that
read and write the same localStorage. It falls back to an in-memory store during SSR, while
`useSolidStorage` stays the reactive option.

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

## 06 3D and immersive

> New in 0.0.12

The primitives behind rendering and immersive scenes live in headless too: container sizing and the frame
loop, fullscreen and device orientation, WebGL and reduced-motion detection, frame-rate quality levels,
hotkeys, idle and page visibility. They render no DOM — the Canvas component is built on them.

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

### All sixteen APIs at a glance

| API | Purpose | Main return | Since |
| --- | --- | --- | --- |
| `createElementSize` | Track container size and pixel ratio with ResizeObserver, falling back to window resize | `width, height, dpr, ref` | `0.0.12` |
| `createAnimationLoop` | A single requestAnimationFrame loop handing over delta / elapsed / fps; pauses while the page is hidden | `start, stop, running` | `0.0.12` |
| `createFullscreen` | Fullscreen with webkit prefixes and an iOS video fallback, targeting documentElement by default and syncing via fullscreenchange; an onChange option also covers Esc and system gestures | `isSupported, isFullscreen, enter, exit, toggle`; Option `onChange` | `0.0.12` |
| `createDeviceOrientation` | Device orientation: iOS 13+ needs a permission request, samples are exponentially smoothed by damping | `supported, status, value, request, stop` | `0.0.12` |
| `useHotkey` | Key combinations where mod maps to ⌘ on macOS and Ctrl elsewhere; events inside editable targets are ignored by default | No return; the callback fires on a match | `0.0.12` |
| `createWebGLSupport` | One-shot synchronous WebGL probe preferring webgl2, then webgl, and reporting why it is unavailable | `supported, version, reason, maxTextureSize, maxRenderbufferSize, maxSamples, maxAnisotropy, floatRenderTarget` | `0.0.12` |
| `createReducedMotion` | prefers-reduced-motion as an accessor backed by matchMedia, returning the default value on SSR | `Accessor<boolean>` | `0.0.12` |
| `createPerformanceMonitor` | Frame rate and quality level: by default it drops to level 2 below 50% of the target, to level 1 below 75% and climbs back above 90%; dropBelow, raiseAbove, hysteresis and degradeOnly are configurable, and onSample reports each window | `fps, level, sample, start, stop, reset`; Options `targetFps, sampleSize, dropBelow, raiseAbove, hysteresis, degradeOnly, onSample, onQualityChange` | `0.0.12` |
| `createIdle` | Idle detection: any activity event restarts the timer and the timeout flips it to idle | `idle, reset` | `0.0.12` |
| `createPageVisible` | Page visibility based on document.visibilityState, always true on SSR | `Accessor<boolean>` | `0.0.12` |
| `createAssetProgress` | Aggregate asset loading progress, converging by count when bytes are unknown, ready for LoadingOverlay.progress | `progress, loaded, total, done, failed, setExpected, track, complete, fail, reset` | `0.0.12` |
| `bindLoadingManager` | Connect three LoadingManager to createAssetProgress by item count, preserving existing callbacks and allowing unbind | `(progress, manager) => unbind` | `0.0.12` |
| `createGLTFLoader` | Dynamically create three GLTFLoader with optional Draco / KTX2 / meshopt and one dispose; three stays an optional peer | `(options) => Promise<{ loader, decoders, load, dispose }>` | `0.0.12` |
| `createPointer` | Track pointer coordinates and NDC by reading events only, without preventing default, for mouse and touch alike | `x, y, ndcX, ndcY, inside, isDown` | `0.0.12` |
| `createDisposeScope` | Disposal scope collecting renderers, geometries, materials and textures, releasing them in reverse order idempotently | `add, dispose, disposed` | `0.0.12` |
| `captureCanvas` | Export a canvas into an image Blob and optionally download it; WebGL canvases need preserveDrawingBuffer or a call right after render | `(canvas, { type, quality, filename }) => Promise<Blob>` | `0.0.12` |

### Sizing and the frame loop

Sizing and the frame loop are the foundation: `createElementSize` binds a container through `ref` and
tracks its box with `ResizeObserver`, exposing `dpr` so you can size the drawing buffer;
`createAnimationLoop` runs a single rAF loop handing over `delta` / `elapsed` / `fps`, with idempotent
`start` / `stop` and automatic pause while the page is hidden.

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

### Environment helpers

Environment helpers all degrade explicitly: `createWebGLSupport` tries `webgl2` then `webgl` and reports
a reason on failure; `createFullscreen` handles webkit prefixes and keeps `isFullscreen` in sync with
`fullscreenchange`; `createDeviceOrientation` requests permission on iOS 13+ and smooths samples by
damping; `createReducedMotion` reads the system preference so an intro animation can become a static
first frame.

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

### Interaction

Interaction helpers only expose state as well: `createPerformanceMonitor` aggregates sample windows into
`fps` plus a 0-2 quality level you can map to pixel ratio; `useHotkey` accepts combinations such as
`mod+k`, `shift+r` or `Escape` and ignores editable targets; `createIdle` flips to `idle` after the
timeout; `createPageVisible` follows `document.visibilityState` and is always true on SSR.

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

### Asset progress

Assets only need one progress table: `createAssetProgress` aggregates byte progress across resources and
converges by count when sizes are unknown; `track` / `complete` / `fail` cover loading, done and failed,
and `progress` feeds `LoadingOverlay` directly.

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

### Pointer and cleanup

Interaction and cleanup need no boilerplate either: `createPointer` converts the pointer into local
coordinates and NDC without stealing events from controllers, while `createDisposeScope` collects GPU
resources and releases them in reverse order on unmount.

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

### Canvas capture

Sharing needs no hand-written `toBlob`: `captureCanvas` returns a `Blob` and downloads it when `filename`
is set; WebGL canvases need `preserveDrawingBuffer: true`, or a call right after each render, otherwise
the image may come back blank.

```ts
import { captureCanvas } from 'ew-solid-ui/headless'

// 只要图片数据：返回 Blob，可继续上传或存进 IndexedDB
const blob = await captureCanvas(canvasEl)

// 分享图：传 filename 直接触发下载
await captureCanvas(canvasEl, { filename: 'scene.png', type: 'image/png' })

// WebGL 画布需 preserveDrawingBuffer: true，或在上一次 render 之后立刻调用
```

### Immersive mode

Immersive mode needs no new API: `createFullscreen` exposes `isFullscreen` / `enter` / `exit` and
`createIdle` exposes `idle`; sharing one container ref is enough for fullscreen chrome hiding, idle fade
and native Esc exit.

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

### A minimal three recipe

A minimal three recipe: `Canvas` shares the context via `bufferMode="external"`, `onResize` syncs camera
and renderer, and `createPointer` / `createAssetProgress` / `bindLoadingManager` / `LoadingOverlay` /
`createDisposeScope` each take their place, with `quality` wired to `monitor.level()`; with
`EffectComposer`, sync `setPixelRatio` / `setSize` in that same `onResize`; GLTF byte progress feeds
`assets.track`, and a failed load switches the mask to an error state with a retry button.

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

## 07 Try it

Four demos run on this page: pick a file for preview and link policy, drag files anywhere, press the
button for throttled streaming Markdown, or record a clip to walk the recording-to-transcription state
machine (transcription is mocked).

The demos on the original page are interactive and cannot be reproduced in Markdown; open the
[online demo](https://ew-solid-ui.github.io/ew-solid-ui/#/en/headless) to try them.

## 08 When to use

Reach for headless when the markup, styling or design system is yours; otherwise use the styled
components and skip writing keyboard navigation, focus management and a11y attributes yourself.