import { Show, createSignal, onCleanup } from 'solid-js'
import { Button, CodeBlock, Markdown, Text, type TableColumn } from 'ew-solid-ui'
import { useFileDrop, useFileView, useThrottleMarkdownRender, useVoiceInput } from 'ew-solid-ui/headless'
import { ApiTable, GuideTable } from '../components/GuideTable'
import type { Lang } from '../types'

const IMPORT_CODE = `// headless 层的入口，零样式、零 DOM 结构
import {
  useCopy,
  useDismiss,
  useModal,
  useSelect,
  useDatePicker,
  useDropUp,
  useStorage,
  createChat,
  createMemoryStore,
  useReadAloud,
  useImageCompress,
  useFileView,
  useVoiceInput,
  useThrottleMarkdownRender,
  useFileDrop,
} from 'ew-solid-ui/headless'`

const COPY_CODE = `import { toast } from 'ew-solid-ui'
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
}`

const STORAGE_CODE = `import { useStorage, StoreType } from 'ew-solid-ui/headless'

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
}`

const DISMISS_CODE = `import { useDismiss } from 'ew-solid-ui/headless'

const { setRootRef } = useDismiss({
  enabled: open,               // 未展开时不监听
  onDismiss: () => setOpen(false),
})

return (
  <div ref={setRootRef}>
    {/* 自己的触发器和浮层 */}
  </div>
)`

const READ_ALOUD_CODE = `import { useReadAloud } from 'ew-solid-ui/headless'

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
}`

const IMAGE_COMPRESS_CODE = `import { useImageCompress } from 'ew-solid-ui/headless'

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
}`

const FILE_VIEW_CODE = `import { Show } from 'solid-js'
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
</Show>`

const VOICE_INPUT_CODE = `import { useVoiceInput } from 'ew-solid-ui/headless'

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
  {voice.status() === 'recording' ? \`\${voice.seconds()}s\` : 'Voice'}
</button>`

const SSE_CODE = `import { readServerSentEvents } from 'ew-solid-ui'

const response = await fetch('/api/chat', { method: 'POST', body, signal })
for await (const event of readServerSentEvents(response.body!, signal)) {
  if (event.event === 'delta') append(event.data)
}

// 只需要解析已有文本时：new ServerSentEventDecoder().push(text)`

const THROTTLE_CODE = `import { useThrottleMarkdownRender } from 'ew-solid-ui/headless'

const rendered = useThrottleMarkdownRender(content, () => streaming())

<Markdown content={rendered()} />`

const FILE_DROP_CODE = `import { Show } from 'solid-js'
import { useFileDrop } from 'ew-solid-ui/headless'

const drop = useFileDrop({ onDrop: files => files.forEach(upload) })

<Show when={drop.dragging()}>
  <div class="drop-mask">松手即可上传</div>
</Show>`

const VANILLA_STORAGE_CODE = `import { useVanillaStorage } from 'ew-solid-ui/headless'

// 同一个 key 的所有调用共享一个管理器
const draft = useVanillaStorage('editor:draft', { title: '', body: '' })

draft.setValue({ title: 'New post', body: '' })
draft.updateValue(current => ({ ...current, body: 'Hello' }))

// 手动订阅：适合原生脚本、微前端或其他渲染层
const off = draft.subscribe(next => console.log('draft changed', next))
console.log(draft.value)

off()
draft.destroy()`

const MEMORY_STORE_CODE = `import { createEffect } from 'solid-js'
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
off()`

const MEMORY_STORE_SERVICE_CODE = `// services/player.ts —— 在组件外创建，任何模块都能直接 import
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
}`

const MEMORY_STORE_VIEW_CODE = `import { playerStore, setVolume } from './services/player'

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
}`

const MEMORY_STORE_PERSIST_CODE = `import { playerStore } from './services/player'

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
// playerStore.state.volume = 1  ❌ 请用 setVolume / setState`

type Desc = { zh: string; en: string }

const IMMERSIVE_IMPORT_CODE = `// 3D 与沉浸式场景能力，同样零样式、零 DOM 结构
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
} from 'ew-solid-ui/headless'`

const SCENE_LOOP_CODE = `import { createElementSize, createAnimationLoop } from 'ew-solid-ui/headless'

// 容器尺寸与像素比：ref 绑定元素，宽高随 ResizeObserver 更新
const size = createElementSize(() => containerEl, { dpr: true })

// 单个 rAF 循环：delta / elapsed / fps 由内核算好
const loop = createAnimationLoop(({ delta, elapsed, fps }) => {
  renderer.setSize(size.width(), size.height(), size.dpr())
  renderer.render(scene, camera, delta, fps)
}, { pauseOnHidden: true })

loop.start()
// onCleanup(() => loop.stop())`

const SCENE_ENV_CODE = `import {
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
if (reduced()) skipIntroAnimation()`

const SCENE_FRAME_CODE = `import {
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
const visible = createPageVisible()`

const ASSET_PROGRESS_CODE = `import { createAssetProgress, bindLoadingManager } from 'ew-solid-ui/headless'

const assets = createAssetProgress({
  total: 2,
  onComplete: () => overlay.hide(),
})

// three 的 LoadingManager：onStart 注册、onProgress 标记完成、onError 标记失败
bindLoadingManager(assets, manager)

loader.load('scene.glb', gltf => scene.add(gltf.scene))

assets.progress()   // 0-100
assets.done()       // 全部完成
assets.failed()     // 是否出现过失败`

const POINTER_DISPOSE_CODE = `import { createPointer, createDisposeScope } from 'ew-solid-ui/headless'

const pointer = createPointer(() => canvasEl)
pointer.ndcX()    // -1..1，顶部 y 为 1
pointer.ndcY()
pointer.inside()  // 指针是否在画布内
pointer.isDown()

// 统一收集资源，逆序释放，dispose 幂等
const scope = createDisposeScope()
scope.add(texture, material, geometry, renderer)
scope.dispose()`

const CAPTURE_CODE = `import { captureCanvas } from 'ew-solid-ui/headless'

// 只要图片数据：返回 Blob，可继续上传或存进 IndexedDB
const blob = await captureCanvas(canvasEl)

// 分享图：传 filename 直接触发下载
await captureCanvas(canvasEl, { filename: 'scene.png', type: 'image/png' })

// WebGL 画布需 preserveDrawingBuffer: true，或在上一次 render 之后立刻调用`

const IMMERSIVE_RECIPE_CODE = `import { Show } from 'solid-js'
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
</div>`

const THREE_RECIPE_CODE = `import { onCleanup } from 'solid-js'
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

onCleanup(() => scope.dispose())`

const IMMERSIVE_APIS: Array<{ name: string; use: Desc; api: string; since: string }> = [
  {
    name: 'createElementSize',
    since: '0.0.12',
    use: {
      zh: '监听容器尺寸与像素比，ResizeObserver 优先，缺失时回退 window resize',
      en: 'Track container size and pixel ratio with ResizeObserver, falling back to window resize',
    },
    api: 'width、height、dpr、ref',
  },
  {
    name: 'createAnimationLoop',
    since: '0.0.12',
    use: {
      zh: '单个 requestAnimationFrame 循环，回调拿到 delta / elapsed / fps；页面隐藏时暂停',
      en: 'A single requestAnimationFrame loop handing over delta / elapsed / fps; pauses while the page is hidden',
    },
    api: 'start、stop、running',
  },
  {
    name: 'createFullscreen',
    since: '0.0.12',
    use: {
      zh: '全屏能力（含 webkit 前缀与 iOS video 兜底），默认作用于 documentElement，状态随 fullscreenchange 同步；第二参数 onChange 覆盖 Esc / 系统手势退出',
      en: 'Fullscreen with webkit prefixes and an iOS video fallback, targeting documentElement by default and syncing via fullscreenchange; an onChange option also covers Esc and system gestures',
    },
    api: 'isSupported、isFullscreen、enter、exit、toggle；选项 onChange',
  },
  {
    name: 'createDeviceOrientation',
    since: '0.0.12',
    use: {
      zh: '设备朝向：iOS 13+ 需先申请权限，采样值按 damping 指数平滑',
      en: 'Device orientation: iOS 13+ needs a permission request, samples are exponentially smoothed by damping',
    },
    api: 'supported、status、value、request、stop',
  },
  {
    name: 'useHotkey',
    since: '0.0.12',
    use: {
      zh: '组合键绑定：mod 在 macOS 映射 ⌘、其余平台映射 Ctrl，默认忽略输入控件内的事件',
      en: 'Key combinations where mod maps to ⌘ on macOS and Ctrl elsewhere; events inside editable targets are ignored by default',
    },
    api: '无返回，命中即调用回调',
  },
  {
    name: 'createWebGLSupport',
    since: '0.0.12',
    use: {
      zh: 'WebGL 能力探测：一次性同步结果，优先 webgl2、其次 webgl，并给出不可用原因',
      en: 'One-shot synchronous WebGL probe preferring webgl2, then webgl, and reporting why it is unavailable',
    },
    api: 'supported、version、reason、maxTextureSize、maxRenderbufferSize、maxSamples、maxAnisotropy、floatRenderTarget',
  },
  {
    name: 'createReducedMotion',
    since: '0.0.12',
    use: {
      zh: '系统「减少动态效果」开关，读取 matchMedia 并监听 change，SSR 下返回默认值',
      en: 'prefers-reduced-motion as an accessor backed by matchMedia, returning the default value on SSR',
    },
    api: 'Accessor<boolean>',
  },
  {
    name: 'createPerformanceMonitor',
    since: '0.0.12',
    use: {
      zh: '帧率与画质档位：默认低于目标 50% 降到 2 档、75% 降到 1 档，高于 90% 逐级回升；dropBelow / raiseAbove / hysteresis / degradeOnly 可配，onSample 拿到每个窗口的 fps',
      en: 'Frame rate and quality level: by default it drops to level 2 below 50% of the target, to level 1 below 75% and climbs back above 90%; dropBelow, raiseAbove, hysteresis and degradeOnly are configurable, and onSample reports each window',
    },
    api: 'fps、level、sample、start、stop、reset；选项 targetFps、sampleSize、dropBelow、raiseAbove、hysteresis、degradeOnly、onSample、onQualityChange',
  },
  {
    name: 'createIdle',
    since: '0.0.12',
    use: {
      zh: '用户空闲检测：任意活动事件重置计时器，超时后置为 idle',
      en: 'Idle detection: any activity event restarts the timer and the timeout flips it to idle',
    },
    api: 'idle、reset',
  },
  {
    name: 'createPageVisible',
    since: '0.0.12',
    use: {
      zh: '页面可见性：基于 document.visibilityState，SSR 下恒为 true',
      en: 'Page visibility based on document.visibilityState, always true on SSR',
    },
    api: 'Accessor<boolean>',
  },
  {
    name: 'createAssetProgress',
    since: '0.0.12',
    use: {
      zh: '聚合多资源加载进度，字节数未知时按完成数量收敛，可直接喂给 LoadingOverlay.progress',
      en: 'Aggregate asset loading progress, converging by count when bytes are unknown, ready for LoadingOverlay.progress',
    },
    api: 'progress、loaded、total、done、failed、setExpected、track、complete、fail、reset',
  },
  {
    name: 'bindLoadingManager',
    since: '0.0.12',
    use: {
      zh: '把 three 的 LoadingManager 接到 createAssetProgress：按资源条数推进，保留原有回调并可解绑',
      en: 'Connect three LoadingManager to createAssetProgress by item count, preserving existing callbacks and allowing unbind',
    },
    api: '(progress, manager) => unbind',
  },
  {
    name: 'createGLTFLoader',
    since: '0.0.12',
    use: {
      zh: '按需动态加载 three 的 GLTFLoader，可选 Draco / KTX2 / meshopt，统一 dispose；three 为可选 peer',
      en: 'Dynamically create three GLTFLoader with optional Draco / KTX2 / meshopt and one dispose; three stays an optional peer',
    },
    api: '(options) => Promise<{ loader, decoders, load, dispose }>',
  },
  {
    name: 'createPointer',
    since: '0.0.12',
    use: {
      zh: '追踪指针的相对坐标与 NDC，只读事件、不 preventDefault，触摸与鼠标统一处理',
      en: 'Track pointer coordinates and NDC by reading events only, without preventing default, for mouse and touch alike',
    },
    api: 'x、y、ndcX、ndcY、inside、isDown',
  },
  {
    name: 'createDisposeScope',
    since: '0.0.12',
    use: {
      zh: '资源释放作用域：统一收集 renderer / geometry / material / texture，逆序释放且幂等',
      en: 'Disposal scope collecting renderers, geometries, materials and textures, releasing them in reverse order idempotently',
    },
    api: 'add、dispose、disposed',
  },
  {
    name: 'captureCanvas',
    since: '0.0.12',
    use: {
      zh: '把画布导出为图片 Blob，传 filename 时顺带触发下载；WebGL 画布需 preserveDrawingBuffer 或在 render 后立刻调用',
      en: 'Export a canvas into an image Blob and optionally download it; WebGL canvases need preserveDrawingBuffer or a call right after render',
    },
    api: '(canvas, { type, quality, filename }) => Promise<Blob>',
  },
]

const COPY_OPTIONS: Array<{ name: string; type: string; default?: string; desc: Desc }> = [
  {
    name: 'duration',
    type: 'number',
    default: '1600',
    desc: { zh: '「已复制」状态的保持时长（毫秒）', en: 'How long the copied state stays on' },
  },
  {
    name: 'onCopied',
    type: '(text: string) => void',
    desc: { zh: '复制成功后的回调，常用来弹轻提示', en: 'Called after a successful copy, e.g. to show a toast' },
  },
]

const COPY_RETURN: Array<{ name: string; type: string; desc: Desc }> = [
  {
    name: 'copied',
    type: '() => boolean',
    desc: { zh: '是否处于「已复制」状态', en: 'Whether the copied state is active' },
  },
  {
    name: 'copy',
    type: '(text: string) => Promise<boolean>',
    desc: {
      zh: '复制文本；失败（权限被拒、空字符串）返回 false',
      en: 'Copy text; resolves false on failure (permission denied, empty string)',
    },
  },
]

const STORAGE_OPTIONS: Array<{ name: string; type: string; default?: string; desc: Desc }> = [
  {
    name: 'storage',
    type: 'StoreType',
    default: 'localStorage',
    desc: { zh: '存储区域，可切到 sessionStorage', en: 'Storage area; switch to sessionStorage when needed' },
  },
  {
    name: 'parse',
    type: `'json' | 'auto'`,
    default: 'json',
    desc: {
      zh: 'auto 只在字符串以 {、[、" 开头时按 JSON 解析，兼容历史裸字符串',
      en: 'auto only parses JSON when the string starts with {, [ or "; keeps legacy bare strings',
    },
  },
  {
    name: 'version / migrate',
    type: 'number / (oldValue, oldVersion) => T',
    desc: { zh: '数据结构升级：版本不匹配时走迁移函数', en: 'Data migration: run migrate when the stored version differs' },
  },
  {
    name: 'serializer / deserializer',
    type: '(value: T) => string / (raw: string) => T',
    desc: { zh: '自定义序列化，可支持 Date、Map、Set 等类型', en: 'Custom (de)serialization for Date, Map, Set and more' },
  },
  {
    name: 'equals',
    type: '(a: T, b: T) => boolean',
    desc: { zh: '相等判断，相等时跳过写入与通知', en: 'Equality check; skips writes and notifications when equal' },
  },
  {
    name: 'memoryFallback',
    type: 'boolean',
    default: 'true',
    desc: {
      zh: '存储不可用（SSR、隐私模式、配额满）时降级到内存',
      en: 'Fall back to memory when storage is unavailable (SSR, private mode, quota)',
    },
  },
  {
    name: 'onError',
    type: '(context: StorageErrorContext) => void',
    desc: { zh: '读写或解析失败的回调，便于接入日志上报', en: 'Called on read/write/parse errors for logging or reporting' },
  },
]

const STORAGE_RETURN: Array<{ name: string; type: string; desc: Desc }> = [
  {
    name: 'value',
    type: '() => T',
    desc: { zh: '当前值的访问器，读取即建立响应式依赖', en: 'Accessor for the current value; reads are tracked' },
  },
  {
    name: 'setValue',
    type: '(value: T | ((prev: T) => T)) => void',
    desc: { zh: '写入新值，或基于旧值计算', en: 'Write a new value or compute it from the previous one' },
  },
  {
    name: 'remove',
    type: '() => void',
    desc: { zh: '删除当前 key，值回落初始值', en: 'Remove the key and fall back to the initial value' },
  },
  {
    name: 'clear',
    type: '() => void',
    desc: { zh: '清空本库管理的所有 key', en: 'Clear every key managed by the library' },
  },
  {
    name: 'manager',
    type: 'IStorageManager<T>',
    desc: { zh: '底层管理器，可手动读快照或订阅变化', en: 'Low-level manager for snapshots and manual subscriptions' },
  },
]

const MEMORY_STORE_RETURN: Array<{ name: string; type: string; desc: Desc }> = [
  {
    name: 'state',
    type: 'T',
    desc: {
      zh: '只读代理，读取顶层属性即建立依赖；直接赋值会被拦下，请用 setState / replaceState',
      en: 'Read-only proxy: reading a top-level key tracks it. Direct assignment is blocked; use setState / replaceState',
    },
  },
  {
    name: 'getState',
    type: '() => T',
    desc: {
      zh: '组件外读取当前状态的普通对象快照，可直接序列化或交给 IndexedDB',
      en: 'Plain-object snapshot for reads outside reactive scopes; safe to serialize or hand to IndexedDB',
    },
  },
  {
    name: 'setState',
    type: 'Partial<T> | ((state: T) => Partial<T> | null | undefined) => void',
    desc: {
      zh: '只做第一层合并；函数式更新返回 null / undefined / 空对象时不通知订阅者',
      en: 'Shallow merge only; an updater returning null / undefined / an empty object does not notify subscribers',
    },
  },
  {
    name: 'replaceState',
    type: '(next: T) => void',
    desc: {
      zh: '整体替换状态，旧对象里不存在的 key 会被真正删除',
      en: 'Replace the whole state, genuinely dropping keys absent from next',
    },
  },
  {
    name: 'subscribe',
    type: '(listener: (state: T) => void, options?: { immediate?: boolean }) => () => void',
    desc: {
      zh: '任何非空更新都会回调；immediate 默认 true；返回可重复调用的取消函数，owner 销毁时自动清理',
      en: 'Runs on every non-empty update; immediate defaults to true. Returns an idempotent unsubscriber that also cleans up with its owner',
    },
  },
]

const HOOKS: Array<{ name: string; use: Desc; api: string; since: string }> = [
  {
    name: 'useCopy',
    since: '0.0.3',
    use: {
      zh: '复制到剪贴板并维护「已复制」状态，内置非安全上下文的回退方案',
      en: 'Copy to clipboard with a copied flag and a fallback for insecure contexts',
    },
    api: 'copied、copy',
  },
  {
    name: 'useDismiss',
    since: '0.0.1',
    use: {
      zh: '浮层关闭行为：点击外部、按 Esc 时回调，返回 setRootRef 注册根元素',
      en: 'Popup dismissal: outside click and Esc, with setRootRef to register the root',
    },
    api: 'setRootRef',
  },
  {
    name: 'useModal',
    since: '0.0.1',
    use: {
      zh: '弹窗行为：Esc / 点遮罩关闭、锁滚动、打开聚焦与关闭后还原焦点',
      en: 'Dialog behavior: Esc / mask close, scroll lock, focus in and restore on close',
    },
    api: 'getOverlayProps、getDialogProps',
  },
  {
    name: 'useSelect',
    since: '0.0.1',
    use: {
      zh: '下拉选择：开关、单选、键盘导航与 a11y 属性',
      en: 'Select behavior: open state, single choice, keyboard navigation and a11y props',
    },
    api: 'open、selected、getTriggerProps、getMenuProps、getItemProps',
  },
  {
    name: 'useDatePicker',
    since: '0.0.1',
    use: {
      zh: '日期选择：日历网格、视图切换、选中与清空',
      en: 'Date picker: calendar grid, view switching, picking and clearing',
    },
    api: 'weeks、displayValue、pick、prevMonth、nextMonth',
  },
  {
    name: 'useDropUp',
    since: '0.0.14',
    use: {
      zh: '浮层翻转与高度上限：下方空间不足时向上展开，可用区域取视口与 overflow 为 hidden / clip 的祖先的交集（auto / scroll 可滚动访问，不参与），裁剪后不足 160px 退回视口，结果写成 --ew-dropup-max-height 让面板内部滚动',
      en: 'Popup flip and height cap: opens upward when the space below is short, measures against the viewport intersected with ancestors whose overflow is hidden / clip (auto and scroll stay scrollable and are skipped), falls back to the viewport under 160px, and writes --ew-dropup-max-height so the panel scrolls inside',
    },
    api: 'setRootEl、dropUp、maxHeight',
  },
  {
    name: 'createChat',
    since: '0.0.1',
    use: {
      zh: '对话状态机：发送、流式追加、中止与重发，不依赖任何 UI',
      en: 'Chat state machine: send, stream append, abort and reload without any UI',
    },
    api: 'messages、sending、send、abort、reload',
  },
  {
    name: 'createVirtualizer',
    since: '0.0.6',
    use: {
      zh: '固定行高虚拟滚动内核，itemHeight 传函数时支持变高；List 与 DataTable 共用',
      en: 'Virtual scrolling core for List and DataTable; pass a function to itemHeight for variable rows',
    },
    api: 'range、offset、totalSize、scrollToIndex',
  },
  {
    name: 'useReadAloud',
    since: '0.0.8',
    use: {
      zh: '语音朗读：默认 Web Speech，传入 adapter 播放后端 TTS；含暂停、继续、停止与进度',
      en: 'Read aloud: Web Speech by default, backend TTS via an adapter, with pause, resume, stop and progress',
    },
    api: 'state、progress、speak、pause、resume、stop',
  },
  {
    name: 'useImageCompress',
    since: '0.0.8',
    use: {
      zh: '上传前压缩图片：长边限制、WebP 编码、体积回落，并维护 loading / error / result',
      en: 'Pre-upload compression: long-edge limit, WebP encoding, size back-off, with loading / error / result',
    },
    api: 'compress、compressing、error、result',
  },
  {
    name: 'useFileView',
    since: '0.0.11',
    use: {
      zh: '附件预览：把 File 或业务标识解析成 object URL，按扩展名判断图片 / PDF，并给出打开或下载链接',
      en: 'Attachment preview: resolve a File or a business key into an object URL, classify images / PDFs by extension and return an open-or-download link',
    },
    api: 'url、type、image、loading、error、link、reload',
  },
  {
    name: 'useVoiceInput',
    since: '0.0.11',
    use: {
      zh: '语音输入：录音、计时与取消，转写走适配器；权限、设备、未录到声音、时长上限与空结果统一归因',
      en: 'Voice input: recording, elapsed time and cancellation with a transcription adapter; permission, device, time-limit and empty-result errors are classified',
    },
    api: 'status、seconds、available、toggle、start、stop、cancel、getAnalyser',
  },
  {
    name: 'useThrottleMarkdownRender',
    since: '0.0.11',
    use: {
      zh: '流式内容节流：按上次渲染耗时决定下一次更新时机，突发增量合并为最新值',
      en: 'Streaming throttle: the next update waits for the last render cost, and bursts collapse into the latest value',
    },
    api: 'rendered',
  },
  {
    name: 'useFileDrop',
    since: '0.0.11',
    use: {
      zh: '页面级拖拽上传：监听目标上的拖入与松手，深度计数判断是否真正离开，只认带 Files 的拖拽',
      en: 'Page-level drag and drop: watches a target for drag and drop, counts enter/leave depth and only accepts drags carrying Files',
    },
    api: 'dragging、setHandler',
  },
]

type HookRow = (typeof HOOKS)[number]

/* ---------------- 在线示例 / Live demos ---------------- */

function FileViewDemo() {
  const [file, setFile] = createSignal<File | null>(null)
  const view = useFileView(file)

  return (
    <div class="doc-col">
      <input
        type="file"
        accept="image/*,application/pdf"
        onChange={event => setFile(event.currentTarget.files?.[0] ?? null)}
      />
      <Show when={file()}>
        {current => (
          <div class="doc-row">
            <Text type="secondary">{`${current().name} · ${view.type() || 'unknown'}`}</Text>
            <Show when={view.image() && view.url()}>
              {url => (
                <img
                  src={url()}
                  alt={current().name}
                  style={{ height: '96px', 'object-fit': 'contain', 'border-radius': '8px' }}
                />
              )}
            </Show>
            <Show when={view.link()}>
              {link => (
                <a href={link().href} target={link().target} rel={link().rel} download={link().download}>
                  {link().download ? 'Download' : 'Open'}
                </a>
              )}
            </Show>
          </div>
        )}
      </Show>
    </div>
  )
}

function FileDropDemo() {
  const [names, setNames] = createSignal<string[]>([])
  const drop = useFileDrop({ onDrop: files => setNames(files.map(file => file.name)) })

  return (
    <div class="doc-col">
      <div
        style={{
          padding: '28px',
          border: '1px dashed var(--ew-border-color)',
          'border-radius': '12px',
          'text-align': 'center',
          background: drop.dragging() ? 'var(--ew-accent-soft)' : 'transparent',
        }}
      >
        {drop.dragging() ? '松手即可识别文件 / Drop to read files' : '把文件拖到页面任意位置 / Drag files anywhere'}
      </div>
      <Show when={names().length}>
        <Text type="secondary">{names().join(' / ')}</Text>
      </Show>
    </div>
  )
}

function ThrottleDemo() {
  const text = '流式输出会不断追加内容，节流把多次更新合并成一次提交，避免每个 token 都重排整棵树。'
  const [content, setContent] = createSignal('')
  const [streaming, setStreaming] = createSignal(false)
  const rendered = useThrottleMarkdownRender(content, () => streaming())
  let timer: ReturnType<typeof setInterval> | undefined

  onCleanup(() => {
    if (timer) clearInterval(timer)
  })

  const start = () => {
    if (streaming()) return
    setContent('')
    setStreaming(true)
    let index = 0
    timer = setInterval(() => {
      index += 1
      setContent(text.slice(0, index))
      if (index >= text.length) {
        clearInterval(timer)
        setStreaming(false)
      }
    }, 16)
  }

  return (
    <div class="doc-col">
      <Button size="sm" onClick={start} disabled={streaming()}>
        {streaming() ? 'Streaming…' : '模拟流式输出 / Simulate stream'}
      </Button>
      <div class="doc-note">
        <Markdown content={rendered()} />
      </div>
    </div>
  )
}

function VoiceInputDemo() {
  const [detail, setDetail] = createSignal('')
  const [text, setText] = createSignal('')
  const voice = useVoiceInput({
    transcribe: async (audio, { duration }) => {
      setDetail(`${audio.type || 'audio'} · ${(audio.size / 1024).toFixed(1)}KB · ${duration}s`)
      await new Promise(resolve => setTimeout(resolve, 600))
      return `模拟转写：录到 ${duration} 秒音频`
    },
    onText: setText,
    onError: ({ reason }) => setDetail(`失败：${reason}`),
  })

  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button size="sm" onClick={voice.toggle}>
          {voice.status() === 'recording'
            ? `停止录音 (${voice.seconds()}s)`
            : voice.status() === 'transcribing'
              ? '转写中…'
              : '开始录音 / Record'}
        </Button>
        <Text type="secondary">
          {voice.available ? '环境可用 / Available' : '环境不可用 / Unavailable'}
        </Text>
      </div>
      <Show when={detail()}>
        <Text type="secondary">{detail()}</Text>
      </Show>
      <Show when={text()}>
        <Text>{text()}</Text>
      </Show>
    </div>
  )
}

export function HeadlessGuide(props: { lang: Lang }) {
  const t = (zh: string, en: string) => (props.lang === 'zh' ? zh : en)

  const hookColumns = (): TableColumn<HookRow>[] => [
    { key: 'name', title: 'Hook', render: row => <code>{row.name}</code> },
    {
      key: 'use',
      title: t('用途', 'Purpose'),
      render: row => row.use[props.lang],
    },
    {
      key: 'api',
      title: t('主要返回', 'Main return'),
      render: row => <code>{row.api}</code>,
    },
    {
      key: 'since',
      title: t('新增版本', 'Since'),
      render: row => <code>{row.since}</code>,
    },
  ]

  const immersiveColumns = (): TableColumn<(typeof IMMERSIVE_APIS)[number]>[] => [
    { key: 'name', title: 'API', render: row => <code>{row.name}</code> },
    {
      key: 'use',
      title: t('用途', 'Purpose'),
      render: row => row.use[props.lang],
    },
    {
      key: 'api',
      title: t('主要返回', 'Main return'),
      render: row => <code>{row.api}</code>,
    },
    {
      key: 'since',
      title: t('新增版本', 'Since'),
      render: row => <code>{row.since}</code>,
    },
  ]

  return (
    <div class="doc-page">
      <h1>{t('Headless 无头逻辑', 'Headless')}</h1>
      <p class="doc-lead">
        {t(
          '组件库分三层：纯工具函数 → headless hooks → 样式组件。headless 只提供状态与事件绑定，不渲染任何 DOM、不引入任何样式，适合你要完全自定义结构时使用。',
          'The library has three layers: pure utilities → headless hooks → styled components. Headless provides state and event wiring only — no DOM, no styles — for when you need full control over markup.',
        )}
      </p>

      <div class="doc-note">
        {t(
          'headless 的返回值都是函数（访问器）或现成的 props 对象，可以直接展开到原生元素上；同一个页面里 headless 与组件可以混用。',
          'Everything headless returns is an accessor or a ready-to-spread props object, so you can spread it onto native elements; hooks and components can be mixed freely on the same page.',
        )}
      </div>

      <div class="doc-note">
        {t(
          '这一层统一从 ew-solid-ui/headless 子路径导入，根入口不再 re-export：useStorage、useHotkey、createPointer 这类名字太通用，放进主入口容易和业务命名撞车，而子路径同样支持 tree-shaking，不会增加包体。',
          'This layer is imported from the ew-solid-ui/headless subpath; the root entry does not re-export it. Names such as useStorage, useHotkey and createPointer are generic enough to collide with application code, and the subpath tree-shakes just as well, so nothing is lost in bundle size.',
        )}
      </div>

      <h2>01 {t('引入', 'Import')}</h2>
      <CodeBlock language="ts" code={IMPORT_CODE} />

      <h2>
        02 useCopy
        <span class="doc-badge">{t('0.0.3 新增', 'New in 0.0.3')}</span>
      </h2>
      <p class="doc-lead">
        {t(
          '复制按钮的通用逻辑：调用 copy 后进入 copied 状态，到时间自动复位；剪贴板权限被拒时会回退到临时 textarea，因此非 HTTPS 环境同样可用。',
          'Shared logic for copy buttons: copy() flips the copied flag and resets it after a delay. When the clipboard permission is denied it falls back to a temporary textarea, so it works in non-HTTPS contexts too.',
        )}
      </p>
      <CodeBlock language="tsx" code={COPY_CODE} />

      <ApiTable lang={props.lang} rows={COPY_OPTIONS} nameTitle={t('参数', 'Option')} />

      <ApiTable lang={props.lang} rows={COPY_RETURN} nameTitle={t('返回值', 'Return')} hideDefault />

      <h2>
        03 useStorage
        <span class="doc-badge">{t('0.0.7 新增', 'New in 0.0.7')}</span>
      </h2>
      <p class="doc-lead">
        {t(
          '把 localStorage / sessionStorage 变成 Solid 信号：同 key 的实例共享一份管理器，setValue 后相互同步，其他标签页写入也会自动同步；SSR 或隐私模式下自动降级到内存。',
          'Turns localStorage / sessionStorage into a Solid signal: instances sharing a key use one manager and sync with each other and across tabs. It falls back to memory under SSR or private mode.',
        )}
      </p>
      <CodeBlock language="tsx" code={STORAGE_CODE} />

      <ApiTable lang={props.lang} rows={STORAGE_OPTIONS} nameTitle={t('参数', 'Option')} />

      <ApiTable lang={props.lang} rows={STORAGE_RETURN} nameTitle={t('返回值', 'Return')} hideDefault />

      <div class="doc-note">
        {t(
          '底层能力也一并从 headless 导出：getStorageManager、retainStorageManager、releaseStorageManager、clearManagedStorage、isStorageEnabled、parseStr，以及未包装的 useSolidStorage。',
          'Low-level helpers are exported too: getStorageManager, retainStorageManager, releaseStorageManager, clearManagedStorage, isStorageEnabled, parseStr and the unwrapped useSolidStorage.',
        )}
      </div>

      <p class="doc-note">
        <a
          href="https://eveningwater.github.io/ew-responsive-store/"
          target="_blank"
          rel="noreferrer"
        >
          {t('更多 API 与配置项（ew-responsive-store）', 'More API (ew-responsive-store)')} →
        </a>
      </p>

      <h2>
        04 createMemoryStore
        <span class="doc-badge">{t('0.0.9 新增', 'New in 0.0.9')}</span>
      </h2>
      <p class="doc-lead">
        {t(
          '跨模块共享的内存状态：状态本身是普通对象，可以交给 IndexedDB、JSON.stringify 或结构化克隆；组件里读 store.state.count 只订阅 count，改其他字段不会触发。只做第一层合并，嵌套对象需要整体替换；与 useStorage 的区别是不落盘。',
          'In-memory state shared across modules: the value stays a plain object, safe for IndexedDB, JSON.stringify and structured clone. Reading store.state.count tracks only count, so other fields do not re-run it. Merging is shallow — replace nested objects as a whole. Unlike useStorage, nothing is persisted.',
        )}
      </p>
      <CodeBlock language="tsx" code={MEMORY_STORE_CODE} />

      <p class="doc-note">
        {t(
          '在 service 里定义，组件各自只读需要的字段 —— 只订阅读取到的顶层 key：',
          'Define it in a service, then let each component read only what it needs — only the top-level keys it reads are tracked:',
        )}
      </p>
      <CodeBlock language="ts" code={MEMORY_STORE_SERVICE_CODE} />
      <CodeBlock language="tsx" code={MEMORY_STORE_VIEW_CODE} />

      <p class="doc-note">
        {t(
          '快照与订阅：getState() 可直接序列化落库，replaceState 用于整体恢复；subscribe 对任何非空更新回调，需要字段级响应时直接在组件里读 state.xxx。',
          'Snapshots and subscriptions: getState() serializes straight into storage and replaceState restores a whole snapshot. subscribe fires on any non-empty update; for field-level reactions read state.xxx in the component.',
        )}
      </p>
      <CodeBlock language="ts" code={MEMORY_STORE_PERSIST_CODE} />

      <ApiTable lang={props.lang} rows={MEMORY_STORE_RETURN} nameTitle={t('返回值', 'Return')} hideDefault />

      <h2>05 {t('其他 hooks', 'Other hooks')}</h2>
      <p class="doc-lead">
        {t(
          '它们支撑着库内 Select、Modal、DatePicker、BubbleList 等组件的交互，也可以单独拿出来拼自己的 UI。',
          'They power the interactions of Select, Modal, DatePicker and BubbleList inside the library, and can be used on their own to build custom UI.',
        )}
      </p>
      <GuideTable columns={hookColumns()} rows={HOOKS} rowKey={row => row.name} />
      <CodeBlock language="tsx" code={DISMISS_CODE} />

      <p class="doc-lead">
        {t(
          '语音朗读与图片压缩同样只提供逻辑：前者默认走 Web Speech，adapter 交给调用方接后端 TTS；后者把 canvas 压缩包成 compress / compressing / error / result。',
          'Read-aloud and image compression stay logic-only too: the former uses Web Speech by default and lets the caller plug backend TTS through an adapter; the latter wraps canvas compression as compress / compressing / error / result.',
        )}
      </p>
      <CodeBlock language="tsx" code={READ_ALOUD_CODE} />
      <CodeBlock language="tsx" code={IMAGE_COMPRESS_CODE} />

      <p class="doc-lead">
        {t(
          '附件预览同样只有逻辑：File 或业务标识交给 resolver 换回原件，object URL 在来源切换与卸载时自动回收；SVG 走 data: 地址，单独打开时不与页面同源。链接默认让 PDF 与位图新标签打开、其余下载，可用 toLink / openInTab 接管。',
          'Attachment preview stays logic-only: hand a File or a business key to the resolver and get the original back, while object URLs are revoked on source changes and unmount. SVG goes through a data: URL so opening it directly is not same-origin with the page. Links open PDFs and bitmaps in a new tab and download the rest; toLink / openInTab take over.',
        )}
      </p>
      <CodeBlock language="tsx" code={FILE_VIEW_CODE} />

      <p class="doc-lead">
        {t(
          '语音输入只提供状态机：默认用 MediaRecorder 录音，需要指定编码（如 16kHz WAV）时用 recorder 适配器替换；转写交给 transcribe 适配器，权限被拒、无设备、未录到声音（no-audio）、空结果与转写失败都会带 reason 回调，另提供 getAnalyser 画波形。',
          'Voice input only ships the state machine: MediaRecorder records by default, and a recorder adapter replaces it when a specific encoding is needed (say 16kHz WAV). Transcription goes through the transcribe adapter; denied permission, missing devices, no captured audio (no-audio), empty results and failed transcription all report a reason, and getAnalyser drives waveforms.',
        )}
      </p>
      <CodeBlock language="tsx" code={VOICE_INPUT_CODE} />

      <p class="doc-lead">
        {t(
          '流式对话还需要两件基础设施：SSE 解析与 Markdown 渲染节流。前者按 WHATWG 规范把 text/event-stream 拆成事件，支持多行 data、注释行、CRLF 跨分片与中止取消；后者按上次渲染耗时决定下一次提交时机，连续增量合并为最新内容，关闭节流时直接返回最新值。',
          'Streaming chat needs two more building blocks: SSE parsing and Markdown render throttling. The former turns text/event-stream into events per the WHATWG spec, handling multi-line data, comment lines, CRLF across chunks and cancellation; the latter commits based on the last render cost, collapses bursts into the latest value and returns the latest content directly when throttling is off.',
        )}
      </p>
      <CodeBlock language="ts" code={SSE_CODE} />
      <CodeBlock language="tsx" code={THROTTLE_CODE} />

      <p class="doc-lead">
        {t(
          '拖拽上传是页面级能力：默认监听 document，用深度计数避免子元素来回触发 enter / leave，只接受带 Files 的拖拽，松手时把文件列表交出；enabled 可随时关闭，target 可换成某个容器，setHandler 用来替换回调。',
          'Drag and drop here is page-level: it listens on document by default, counts enter / leave depth so child elements do not flicker the state, accepts only drags carrying Files and hands over the file list on drop; enabled turns it off, target points at a container and setHandler replaces the callback.',
        )}
      </p>
      <CodeBlock language="tsx" code={FILE_DROP_CODE} />

      <p class="doc-lead">
        {t(
          '存储也不绑定 Solid：useVanillaStorage 返回 { value, setValue, updateValue, reset, remove, clear, subscribe, destroy }，同一个 key 共享一个管理器，subscribe 手动订阅变化；适合原生脚本、微前端或其他渲染层读写同一份 localStorage，SSR 下自动降级为内存实现。需要响应式时仍用 useSolidStorage。',
          'Storage is not tied to Solid either: useVanillaStorage returns { value, setValue, updateValue, reset, remove, clear, subscribe, destroy }, shares one manager per key and exposes manual subscribe; use it from vanilla scripts, micro-frontends or other render layers that read and write the same localStorage. It falls back to an in-memory store during SSR, while useSolidStorage stays the reactive option.',
        )}
      </p>
      <CodeBlock language="ts" code={VANILLA_STORAGE_CODE} />

      <h2>
        06 {t('3D 与沉浸式能力', '3D and immersive')}
        <span class="doc-badge">{t('0.0.12 新增', 'New in 0.0.12')}</span>
      </h2>
      <p class="doc-lead">
        {t(
          '渲染与沉浸式场景需要的底层能力同样放在 headless：容器尺寸与帧循环、全屏与陀螺仪、WebGL 与「减少动态效果」探测、帧率档位、快捷键、空闲与页面可见性。它们不渲染任何 DOM，Canvas 组件内部用的就是这几个 API。',
          'The primitives behind rendering and immersive scenes live in headless too: container sizing and the frame loop, fullscreen and device orientation, WebGL and reduced-motion detection, frame-rate quality levels, hotkeys, idle and page visibility. They render no DOM — the Canvas component is built on them.',
        )}
      </p>
      <CodeBlock language="ts" code={IMMERSIVE_IMPORT_CODE} />

      <p class="doc-note">{t('十六个 API 一览：', 'All sixteen APIs at a glance:')}</p>
      <GuideTable columns={immersiveColumns()} rows={IMMERSIVE_APIS} rowKey={row => row.name} />

      <p class="doc-lead">
        {t(
          '尺寸与帧循环是渲染场景的地基：createElementSize 通过 ref 绑定容器并用 ResizeObserver 追踪宽高，dpr 一并给出，方便按像素比设置绘制缓冲区；createAnimationLoop 只跑一个 rAF 循环并把 delta / elapsed / fps 算好，start / stop 幂等，页面隐藏时自动暂停、恢复可见后继续。',
          'Sizing and the frame loop are the foundation: createElementSize binds a container through ref and tracks its box with ResizeObserver, exposing dpr so you can size the drawing buffer; createAnimationLoop runs a single rAF loop handing over delta / elapsed / fps, with idempotent start / stop and automatic pause while the page is hidden.',
        )}
      </p>
      <CodeBlock language="ts" code={SCENE_LOOP_CODE} />

      <p class="doc-lead">
        {t(
          '环境能力各有明确的降级路径：createWebGLSupport 先试 webgl2 再试 webgl，失败时给出 reason；createFullscreen 兼容 webkit 前缀并让 isFullscreen 跟随 fullscreenchange；createDeviceOrientation 在 iOS 13+ 先 requestPermission，采样值按 damping 平滑；createReducedMotion 读取系统偏好，便于把入场动画换成一个静态首帧。',
          'Environment helpers all degrade explicitly: createWebGLSupport tries webgl2 then webgl and reports a reason on failure; createFullscreen handles webkit prefixes and keeps isFullscreen in sync with fullscreenchange; createDeviceOrientation requests permission on iOS 13+ and smooths samples by damping; createReducedMotion reads the system preference so an intro animation can become a static first frame.',
        )}
      </p>
      <CodeBlock language="ts" code={SCENE_ENV_CODE} />

      <p class="doc-lead">
        {t(
          '交互侧同样只给状态：createPerformanceMonitor 按采样窗口算出 fps 并给出 0-2 的画质档位，可直接用来调像素比；useHotkey 支持 mod+k、shift+r、Escape 这类组合，输入控件内默认忽略；createIdle 在无活动超时后置为 idle；createPageVisible 跟随 document.visibilityState，SSR 下恒为 true。',
          'Interaction helpers only expose state as well: createPerformanceMonitor aggregates sample windows into fps plus a 0-2 quality level you can map to pixel ratio; useHotkey accepts combinations such as mod+k, shift+r or Escape and ignores editable targets; createIdle flips to idle after the timeout; createPageVisible follows document.visibilityState and is always true on SSR.',
        )}
      </p>
      <CodeBlock language="ts" code={SCENE_FRAME_CODE} />

      <p class="doc-lead">
        {t(
          '资产链路只差一张进度表：createAssetProgress 聚合多个资源的字节进度，字节数未知时按完成数量收敛，track / complete / fail 覆盖加载中、完成与失败三种状态，progress 可直接喂给 LoadingOverlay。',
          'Assets only need one progress table: createAssetProgress aggregates byte progress across resources and converges by count when sizes are unknown; track / complete / fail cover loading, done and failed, and progress feeds LoadingOverlay directly.',
        )}
      </p>
      <CodeBlock language="ts" code={ASSET_PROGRESS_CODE} />

      <p class="doc-lead">
        {t(
          '交互与清理同样不需要样板代码：createPointer 把指针换算成相对坐标与 NDC，只读事件、不抢控制器；createDisposeScope 收集全部 GPU 资源并在卸载时逆序释放，避免漏掉 WebGL 上下文。',
          'Interaction and cleanup need no boilerplate either: createPointer converts the pointer into local coordinates and NDC without stealing events from controllers, while createDisposeScope collects GPU resources and releases them in reverse order on unmount.',
        )}
      </p>
      <CodeBlock language="ts" code={POINTER_DISPOSE_CODE} />

      <p class="doc-lead">
        {t(
          '分享图不需要手写 toBlob：captureCanvas 直接返回 Blob，传 filename 时顺带触发下载；WebGL 画布要 preserveDrawingBuffer: true，或在每帧 render 之后立刻调用，否则可能拿到空白图。',
          'Sharing needs no hand-written toBlob: captureCanvas returns a Blob and downloads it when filename is set; WebGL canvases need preserveDrawingBuffer: true, or a call right after each render, otherwise the image may come back blank.',
        )}
      </p>
      <CodeBlock language="ts" code={CAPTURE_CODE} />

      <p class="doc-lead">
        {t(
          '沉浸模式不需要新 API：createFullscreen 提供 isFullscreen / enter / exit，createIdle 提供 idle，两者用同一个容器 ref 就能组合出「全屏隐藏 chrome、闲置淡出、Esc 退出」。',
          'Immersive mode needs no new API: createFullscreen exposes isFullscreen / enter / exit and createIdle exposes idle; sharing one container ref is enough for fullscreen chrome hiding, idle fade and native Esc exit.',
        )}
      </p>
      <CodeBlock language="ts" code={IMMERSIVE_RECIPE_CODE} />

      <p class="doc-lead">
        {t(
          '最小 three 接入配方：Canvas 用 bufferMode="external" 共享 context，onResize 同步相机与渲染器，createPointer / createAssetProgress / bindLoadingManager / LoadingOverlay / createDisposeScope 各就各位，quality 直接接 monitor.level()；接了 EffectComposer 就在同一个 onResize 里同步 setPixelRatio / setSize；GLTF 的字节进度接到 assets.track，失败时遮罩切到错误态并给出重试。',
          'A minimal three recipe: Canvas shares the context via bufferMode="external", onResize syncs camera and renderer, and createPointer / createAssetProgress / bindLoadingManager / LoadingOverlay / createDisposeScope each take their place, with quality wired to monitor.level(); with EffectComposer, sync setPixelRatio / setSize in that same onResize; GLTF byte progress feeds assets.track, and a failed load switches the mask to an error state with a retry button.',
        )}
      </p>
      <CodeBlock language="ts" code={THREE_RECIPE_CODE} />

      <h2>07 {t('在线试试', 'Try it')}</h2>
      <p class="doc-lead">
        {t(
          '四个示例直接跑在文档页上：选一个文件看预览与链接策略，把文件拖到页面任意位置看拖拽态，点按钮看流式 Markdown 的节流效果，录一段音走完录音到转写的状态机（转写为模拟结果）。',
          'Four demos run on this page: pick a file for preview and link policy, drag files anywhere, press the button for throttled streaming Markdown, or record a clip to walk the recording-to-transcription state machine (transcription is mocked).',
        )}
      </p>
      <div class="doc-grid">
        <FileViewDemo />
        <FileDropDemo />
        <ThrottleDemo />
        <VoiceInputDemo />
      </div>

      <h2>08 {t('什么时候用', 'When to use')}</h2>
      <p class="doc-lead">
        {t(
          '需要改结构、改样式，或者要接自己的设计系统时用 headless；只是常规用法时直接用组件，能少写键盘导航、焦点管理和 a11y 属性。',
          'Reach for headless when the markup, styling or design system is yours; otherwise use the styled components and skip writing keyboard navigation, focus management and a11y attributes yourself.',
        )}
      </p>
    </div>
  )
}
