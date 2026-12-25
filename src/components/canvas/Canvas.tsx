import { Show, createEffect, createSignal, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { off, on } from '@ew-color-picker/utils'
import { createElementSize } from '../../headless/createElementSize'
import { createAnimationLoop } from '../../headless/createAnimationLoop'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

/** 一帧的计时信息，与 createAnimationLoop 的回调参数一致 / Per-frame timing, matching createAnimationLoop's callback */
export interface CanvasFrameInfo {
  /** 与上一帧的间隔（ms） / Milliseconds since the previous frame */
  delta: number
  /** 自循环启动起的累计时间（ms） / Milliseconds since the loop started */
  elapsed: number
  /** 最近一秒的帧率 / Frames per second over the last second */
  fps: number
}

/**
 * navigator.gpu 的最小结构。组件不依赖 @webgpu/types，需要完整的 GPUAdapter / GPUDevice
 * 时请自行断言；这几个接口只声明组件实际会碰到的成员。
 * Minimal navigator.gpu shape. The component does not depend on @webgpu/types, so cast to the
 * full GPUAdapter / GPUDevice when you need it; these interfaces only declare what the component touches.
 */
export interface CanvasGpu {
  requestAdapter(options?: {
    powerPreference?: 'low-power' | 'high-performance'
  }): Promise<CanvasGpuAdapter | null>
  getPreferredCanvasFormat(): string
}

export interface CanvasGpuAdapter {
  requestDevice(descriptor?: {
    requiredFeatures?: string[]
    requiredLimits?: Record<string, number>
  }): Promise<CanvasGpuDevice>
}

export interface CanvasGpuDevice {
  destroy(): void
  readonly lost: Promise<{ reason: string; message?: string }>
  addEventListener(type: string, listener: (event: Event) => void): void
  removeEventListener(type: string, listener: (event: Event) => void): void
}

export interface CanvasGpuCanvasContext {
  configure(configuration: {
    device: CanvasGpuDevice
    format: string
    alphaMode?: string
  }): void
}

/** WebGPU 上下文与其创建选项 / The WebGPU context and the options it was created with */
export interface CanvasGpuContext {
  adapter: CanvasGpuAdapter
  device: CanvasGpuDevice
  context: CanvasGpuCanvasContext
  /** configure 使用的纹理格式 / Texture format passed to configure */
  format: string
  /** configure 使用的 alphaMode / alphaMode passed to configure */
  alphaMode: string
}

/** contextType 为 'webgpu' 时的创建选项 / Creation options for contextType 'webgpu' */
export interface CanvasGpuOptions {
  /** 优先独显 / Prefer the discrete GPU */
  powerPreference?: 'low-power' | 'high-performance'
  /** 必需特性，不满足时 requestDevice 会 reject / Required features; requestDevice rejects when unsupported */
  requiredFeatures?: string[]
  /** 必需限制，不满足时 requestDevice 会 reject / Required limits; requestDevice rejects when unsupported */
  requiredLimits?: Record<string, number>
  /** configure 的格式，默认 navigator.gpu.getPreferredCanvasFormat() / Defaults to getPreferredCanvasFormat() */
  format?: string
  /** configure 的 alphaMode，默认 'opaque' / Defaults to 'opaque' */
  alphaMode?: 'opaque' | 'premultiplied'
}

/** 上下文不可用的原因 / Why a context is not available */
export type CanvasFailureReason =
  /** 当前环境没有 navigator.gpu / navigator.gpu is missing */
  | 'no-support'
  /** 拿不到适配器 / No adapter was returned */
  | 'no-adapter'
  /** 适配器拒绝请求设备，特性或限制不满足 / The adapter rejected requestDevice */
  | 'no-device'
  /** getContext 返回 null / getContext returned null */
  | 'no-context'
  /** 上下文在运行中丢失 / The context was lost at runtime */
  | 'lost'

/** 失败信息，透传给 fallback 与 onError / Failure info handed to fallback and onError */
export interface CanvasFailureInfo {
  reason: CanvasFailureReason
  /** 异步步骤（requestDevice 等）的原始错误 / Original error from async steps such as requestDevice */
  error?: unknown
}

/** 上下文创建结果 / The result of creating a drawing context */
export interface CanvasContext {
  canvas: HTMLCanvasElement
  /**
   * WebGL 上下文；contextType 为 '2d' 时实际是 CanvasRenderingContext2D，
   * 类型按约定收窄，使用方需按自己传入的 contextType 断言。
   * 'webgpu' 与 'none' 下为 null。
   * WebGL context; in '2d' mode this is really a CanvasRenderingContext2D. The type is
   * narrowed by contract, so cast it according to the contextType you passed.
   * It is null for 'webgpu' and 'none'.
   */
  gl: WebGLRenderingContext | WebGL2RenderingContext | null
  /** 仅 contextType 为 'webgpu' 时存在 / Only present when contextType is 'webgpu' */
  gpu?: CanvasGpuContext
}

export type CanvasContextType = 'webgl2' | 'webgl' | '2d' | 'webgpu' | 'none'

/** 容器尺寸与像素比 / Container size and pixel ratio */
export interface CanvasSize {
  /** CSS 宽度（px） / CSS width in pixels */
  width: number
  /** CSS 高度（px） / CSS height in pixels */
  height: number
  /** 夹取后的像素比 / Clamped device pixel ratio */
  dpr: number
  /** 画布元素，便于按新尺寸重建纹理 / The canvas element, handy for rebuilding textures on a new size */
  canvas: HTMLCanvasElement
}

/** 每帧渲染统计 / Per-frame rendering stats */
export interface CanvasStats {
  /** 实际渲染帧率（fps 限帧后按渲染间隔平滑）/ Actual render frame rate, smoothed over rendered frames when fps is capped */
  fps: number
  /** 本帧距上一渲染帧的毫秒数 / Milliseconds since the previous rendered frame */
  frameMs: number
  /** 绘制缓冲区像素数（width × height）/ Drawing buffer pixels (width × height) */
  pixels: number
}

export interface CanvasProps {
  /** devicePixelRatio 的夹取区间，默认 [1, 2] / Clamp range for devicePixelRatio, defaults to [1, 2] */
  dpr?: [number, number]
  /**
   * 像素预算：按容器面积自动压低有效 DPR，使绘制缓冲区不超过该像素数；
   * 最低压到 0.5，避免大屏上画面糊成一片。默认不限制。
   * Pixel budget: lowers the effective DPR from the container area so the drawing buffer stays
   * within the given pixel count, with a floor of 0.5. Unlimited by default.
   */
  maxPixels?: number
  /**
   * 渲染帧率上限，默认不限制（跟随显示器刷新率）。按累计时间跳帧，
   * 传给 onFrame 的 delta 仍是距上一渲染帧的时间，动画速度不受影响。
   * Render frame rate cap, unlimited by default (follows the display refresh rate). Frames are
   * skipped by accumulated time and the delta handed to onFrame still spans the last rendered
   * frame, so animation speed is unaffected.
   */
  fps?: number
  /**
   * 绘制缓冲区由谁管理：'canvas' 由组件写入 canvas.width/height；
   * 'external' 只测量尺寸，交给 three 等渲染器自己 setSize/setPixelRatio。
   * 不传时 'none' 默认 'external'（使用方自建渲染器），其余形态默认 'canvas'；
   * WebGPU 的 configure 不传 size 时绘制缓冲区跟随 canvas 尺寸，写 buffer 正是它的 resize 路径。
   * Who owns the drawing buffer: 'canvas' writes canvas.width/height; 'external' only measures
   * and leaves sizing to a renderer such as three. Unset means 'external' for 'none' (the consumer
   * owns the renderer) and 'canvas' otherwise; a WebGPU configure without a size follows the canvas
   * size, so writing the buffer is exactly its resize path.
   */
  bufferMode?: 'canvas' | 'external'
  /**
   * 画质档位：0 不限制、1 上限 1.5、2 上限 1。只降不升，优先级高于 dpr 上限；
   * 后处理、阴影等开关仍由使用方按同一档位处理。
   * Quality level capping the pixel ratio at 1.5 or 1. Only lowers and wins over the dpr range;
   * post-processing and shadows stay consumer-side but can follow the same level.
   */
  quality?: 0 | 1 | 2
  /** 上下文类型，默认 'webgl2'，创建失败回退 'webgl'；'none' 表示只提供容器与 canvas，上下文由使用方自建
   * Context type, defaults to 'webgl2' and falls back to 'webgl'; 'none' only provides the container
   * and the canvas element and leaves the context to the consumer */
  contextType?: CanvasContextType
  /**
   * WebGL 上下文属性，创建期读取；例如 antialias: false（后处理自己做 MSAA）、
   * stencil: false、powerPreference: 'high-performance'。2d 上下文忽略此项。
   * WebGL context attributes read at creation time, e.g. antialias: false when post-processing
   * owns MSAA, stencil: false or powerPreference: 'high-performance'. Ignored for 2d.
   */
  contextAttributes?: WebGLContextAttributes
  /** contextType 为 'webgpu' 时的创建选项；format 默认取 getPreferredCanvasFormat() / Creation options for 'webgpu'; format defaults to getPreferredCanvasFormat() */
  gpuOptions?: CanvasGpuOptions
  /** 上下文就绪后触发；WebGL / 2d / 'none' 同步触发，'webgpu' 等设备协商完成后触发
   * Fired once the context is ready; synchronous for WebGL / 2d / 'none' and after device negotiation for 'webgpu' */
  onCreated?: (context: CanvasContext) => void
  /** 上下文丢失（webglcontextlost 或 device.lost）时触发，业务可在此停止计时或暂停逻辑 / Fired on webglcontextlost or device.lost so consumers can stop timers or pause logic */
  onContextLost?: (event: Event) => void
  /** 上下文恢复（webglcontextrestored）后触发，业务需重建 GPU 资源；同时仍会触发 onCreated / Fired after webglcontextrestored so consumers can rebuild GPU resources; onCreated still fires as well */
  onContextRestored?: (context: CanvasContext) => void
  /** 上下文不可用时触发（含运行中丢失），与 fallback 收到同一个 reason / Fired when no context is available, including a loss at runtime, with the same reason the fallback receives */
  onError?: (info: CanvasFailureInfo) => void
  /** WebGPU 的未捕获错误（uncapturederror），不影响 device.onuncapturederror 上的自有处理器 / WebGPU uncaptured errors; a consumer's own device.onuncapturederror handler keeps working */
  onGpuError?: (error: unknown) => void
  /** 每帧回调；存在时才启动渲染循环 / Per-frame callback; the loop only runs when provided */
  onFrame?: (frame: CanvasFrameInfo) => void
  /** 每帧渲染统计；与 onFrame 二选一或同时使用，存在时也会启动渲染循环 / Per-frame render stats; starts the loop too, alone or alongside onFrame */
  onStats?: (stats: CanvasStats) => void
  /** 容器尺寸或像素比变化后触发，用于同步相机 aspect / renderer.setSize；参数额外带上 canvas
   * Fired when the container size or pixel ratio changes, for camera aspect or renderer.setSize;
   * the payload also carries the canvas element */
  onResize?: (size: CanvasSize) => void
  /** 暂停渲染循环并保留最后一帧，默认 false / Pause the loop and keep the last frame, defaults to false */
  paused?: boolean
  /** 常驻叠层，始终显示在画布上方（如 LoadingOverlay）/ Always-on overlay above the canvas, e.g. LoadingOverlay */
  overlay?: JSX.Element
  /** 根容器引用，供 createPointer / createFullscreen 等需要真实元素的工具使用
   * Root container ref for utilities such as createPointer / createFullscreen that need a real element */
  ref?: (element: HTMLDivElement) => void
  /** 无法创建上下文（或上下文丢失）时的占位；函数形态可拿到失败原因
   * Placeholder when no context can be created or after context loss; the function form receives the reason */
  fallback?: JSX.Element | ((info: CanvasFailureInfo) => JSX.Element)
  ariaLabel?: string
  /** 画布语义：静态画面用 'img'（默认），可交互画布用 'application' 让读屏进入应用模式
   * Canvas semantics: 'img' (default) for static content, 'application' for interactive canvases */
  role?: 'img' | 'application'
  /** 键盘焦点顺序；role 为 application 且未显式传入时默认 0 / Tab order; defaults to 0 for the application role when not set */
  tabindex?: number
  /** 触摸行为；不传时由 CSS 设为 none，传 'pan-y' 等可恢复页面滚动
   * Touch behavior; CSS sets none by default, pass 'pan-y' and so on to restore page scrolling */
  touchAction?: string
  class?: string
  style?: JSX.CSSProperties
  /** 上下文就绪前显示的内容，作为 loading 插槽 / Content shown before the context is ready, used as a loading slot */
  children?: JSX.Element
}

/** 无法创建上下文时的默认提示由 locale.canvas.fallback 提供 / The default hint comes from locale.canvas.fallback */

/**
 * 画布：负责容器尺寸、像素比、上下文生命周期与渲染循环，绘制逻辑交给 onCreated / onFrame。
 * Canvas: owns container size, pixel ratio, context lifecycle and the render loop,
 * leaving drawing to onCreated / onFrame.
 */
export function Canvas(props: CanvasProps) {
  const [local] = splitProps(props, [
    'dpr',
    'maxPixels',
    'fps',
    'bufferMode',
    'quality',
    'contextType',
    'contextAttributes',
    'gpuOptions',
    'onCreated',
    'onContextLost',
    'onContextRestored',
    'onError',
    'onGpuError',
    'onFrame',
    'onStats',
    'onResize',
    'paused',
    'overlay',
    'ref',
    'fallback',
    'ariaLabel',
    'role',
    'tabindex',
    'touchAction',
    'class',
    'style',
    'children',
  ])

  const t = useLocale()

  let containerEl: HTMLDivElement | undefined
  let surfaceEl: HTMLCanvasElement | undefined

  const size = createElementSize(() => containerEl, { dpr: true })
  const [context, setContext] = createSignal<CanvasContext | null>(null)
  // 只有 onMount 之后才会置位，保证 SSR 不渲染 fallback / Only set after onMount so SSR never renders the fallback
  const [failed, setFailed] = createSignal(false)
  const [lost, setLost] = createSignal(false)
  const [reason, setReason] = createSignal<CanvasFailureReason | null>(null)

  // 每次 attach 自增，卸载时也自增：异步结果回来先比对代数，避免卸载后拿到设备或旧结果覆盖新状态
  // Bumped on every attach and on cleanup; async results compare against it so a device cannot
  // arrive after unmount or overwrite a newer state
  let generation = 0
  let gpuDevice: CanvasGpuDevice | undefined
  let gpuErrorListener: ((event: Event) => void) | undefined

  // 跳帧累计的时间与平滑后的帧间隔 / Accumulated skipped time and the smoothed frame delta
  let pendingDelta = 0
  let smoothedDelta = 0

  /** fps 上限对应的最小帧间隔，未设置时为 0 / Minimum interval for the fps cap, 0 when unset */
  const frameInterval = () => {
    const cap = local.fps
    return cap && cap > 0 ? 1000 / cap : 0
  }

  /**
   * 每帧统计与限帧：未达间隔时跳过，delta 累计到下一渲染帧，
   * 因此限帧后的动画速度与真实时间一致；onFrame / onStats 只在真正渲染时触发。
   * Per-frame stats and capping: frames below the interval are skipped and their delta rolls into
   * the next rendered frame, so playback speed matches real time and onFrame / onStats fire only
   * when a frame is actually rendered.
   */
  const handleFrame = (frame: CanvasFrameInfo) => {
    const interval = frameInterval()
    let delta = frame.delta
    if (interval > 0) {
      pendingDelta += frame.delta
      // 留半个 rAF 周期的容差，避免 60Hz 上 16.7ms 的抖动被误判为跳帧
      // Half a rAF period of tolerance keeps 16.7ms jitter on 60Hz from being skipped
      if (pendingDelta < interval - 0.5) return
      delta = pendingDelta
      pendingDelta = 0
    }
    smoothedDelta = smoothedDelta > 0 ? smoothedDelta * 0.8 + delta * 0.2 : delta
    const fpsValue = smoothedDelta > 0 ? Math.round(1000 / smoothedDelta) : 0
    local.onFrame?.({ delta, elapsed: frame.elapsed, fps: fpsValue })
    local.onStats?.({
      fps: fpsValue,
      frameMs: Math.round(delta * 100) / 100,
      pixels: (surfaceEl?.width ?? 0) * (surfaceEl?.height ?? 0),
    })
  }

  // onFrame / onStats 是创建期的选择：存在才建循环，卸载时统一停止
  // onFrame / onStats are creation-time choices: the loop only exists when either is provided and stops on cleanup
  const loop = local.onFrame || local.onStats
    ? createAnimationLoop(handleFrame, { pauseOnHidden: true })
    : undefined

  /** 画质档位对应的像素比上限 / Pixel ratio cap for each quality level */
  const qualityMax = () => {
    if (local.quality === 1) return 1.5
    if (local.quality === 2) return 1
    return Infinity
  }

  /** 把 devicePixelRatio 夹到 dpr 区间、画质上限与像素预算内 / Clamp devicePixelRatio into the configured range, quality cap and pixel budget */
  const pixelRatio = () => {
    const [a, b] = local.dpr ?? [1, 2]
    const min = Math.min(a, b)
    const max = Math.max(a, b)
    const base = Math.min(Math.max(size.dpr() || 1, min), max, qualityMax())
    const budget = local.maxPixels
    const width = size.width()
    const height = size.height()
    if (!budget || budget <= 0 || width <= 0 || height <= 0) return base
    // 按面积反推 DPR，最低 0.5，避免大屏上降得过糊 / Derive DPR from the area with a 0.5 floor so large screens do not turn to mush
    const allowed = Math.sqrt(budget / (width * height))
    return Math.max(0.5, Math.min(base, allowed))
  }

  /** 解析后的上下文类型，默认 webgl2 / Resolved context type, defaulting to webgl2 */
  const contextType = () => local.contextType ?? 'webgl2'

  /** 是否走 WebGL 的丢失 / 恢复事件；'webgpu' 用 device.lost，'none' 没有组件侧上下文 / Whether WebGL loss events apply; 'webgpu' uses device.lost and 'none' has no context of its own */
  const usesWebGlEvents = () => contextType() !== 'webgpu' && contextType() !== 'none'

  /** 显式传入优先；'none' 默认交给使用方的渲染器，其余形态由组件写 buffer / An explicit value wins; 'none' defaults to the consumer's renderer, other modes write the buffer */
  const bufferMode = () => local.bufferMode ?? (contextType() === 'none' ? 'external' : 'canvas')

  /** 用容器 CSS 尺寸 × 像素比设置绘制缓冲区；'external' 模式下交给渲染器 / Size the buffer from the CSS size times the pixel ratio; 'external' leaves it to the renderer */
  const syncSurface = () => {
    const canvas = surfaceEl
    if (!canvas) return
    // external 模式只测量不写 buffer，避免与 renderer.setSize 双重记账 / Only measure in external mode to avoid double bookkeeping with renderer.setSize
    if (bufferMode() === 'external') return
    const ratio = pixelRatio()
    canvas.width = Math.max(1, Math.round(size.width() * ratio))
    canvas.height = Math.max(1, Math.round(size.height() * ratio))
  }

  /** 按 contextType 创建同步上下文（webgl2 / webgl / 2d / none），webgl2 失败时回退 webgl / Create the synchronous context for webgl2 / webgl / 2d / none, falling back from webgl2 to webgl */
  const createContext = (canvas: HTMLCanvasElement): CanvasContext | null => {
    const requested = contextType()
    // 'none' 只交出 canvas，上下文完全由使用方自建，因此不会失败 / 'none' hands over the canvas only, so it never fails
    if (requested === 'none') return { canvas, gl: null }

    if (requested === '2d') {
      const ctx2d = canvas.getContext('2d')
      // 2d 上下文按接口约定收窄为 gl / The 2d context is narrowed into gl by the interface contract
      return ctx2d
        ? { canvas, gl: ctx2d as unknown as WebGLRenderingContext }
        : null
    }

    const attributes = local.contextAttributes
    const gl =
      requested === 'webgl2'
        ? (canvas.getContext('webgl2', attributes) ?? canvas.getContext('webgl', attributes))
        : canvas.getContext('webgl', attributes)

    return gl ? { canvas, gl: gl as WebGLRenderingContext } : null
  }

  /** 失败时切换到 fallback 并通过 onError 透出原因 / Switch to the fallback and surface the reason through onError */
  const fail = (info: CanvasFailureInfo) => {
    setContext(null)
    setReason(info.reason)
    setFailed(true)
    local.onError?.(info)
  }

  /**
   * 创建 WebGPU 上下文：adapter → device → getContext('webgpu') → configure。
   * 每次调用都占一个代数，await 回来先比对，卸载或重挂后的结果就地丢弃并销毁设备。
   * Creates the WebGPU context: adapter → device → getContext('webgpu') → configure. Every call
   * takes a generation, so results arriving after unmount or a re-attach are dropped and destroyed.
   */
  const attachGpu = async () => {
    const canvas = surfaceEl
    if (!canvas) return
    const gen = ++generation
    const isStale = () => gen !== generation

    const gpu = (navigator as Navigator & { gpu?: CanvasGpu }).gpu
    if (!gpu) {
      fail({ reason: 'no-support' })
      return
    }

    let adapter: CanvasGpuAdapter | null
    try {
      adapter = await gpu.requestAdapter({ powerPreference: local.gpuOptions?.powerPreference })
    } catch (error) {
      if (!isStale()) fail({ reason: 'no-adapter', error })
      return
    }
    if (isStale()) return
    if (!adapter) {
      fail({ reason: 'no-adapter' })
      return
    }

    // getContext 要在 configure 之前调用 / getContext has to happen before configure
    const gpuContext = (canvas.getContext as unknown as (id: string) => CanvasGpuCanvasContext | null)(
      'webgpu',
    )
    if (!gpuContext) {
      fail({ reason: 'no-context' })
      return
    }

    const format = local.gpuOptions?.format ?? gpu.getPreferredCanvasFormat()
    const alphaMode = local.gpuOptions?.alphaMode ?? 'opaque'

    let device: CanvasGpuDevice
    try {
      device = await adapter.requestDevice({
        requiredFeatures: local.gpuOptions?.requiredFeatures,
        requiredLimits: local.gpuOptions?.requiredLimits,
      })
    } catch (error) {
      // 特性或限制不满足时 requestDevice 是 reject，不是返回空设备
      // requestDevice rejects when features or limits are unsupported instead of returning a device
      if (!isStale()) fail({ reason: 'no-device', error })
      return
    }
    if (isStale()) {
      // 卸载或已重挂：这次协商出的设备直接销毁，避免泄漏 / Already unmounted or re-attached: destroy this device
      device.destroy()
      return
    }

    syncSurface()
    try {
      // 不传 size 时绘制缓冲区跟随 canvas.width/height，尺寸变化由浏览器自动重配
      // Without a size the drawing buffer follows canvas.width/height and the browser reconfigures on resize
      gpuContext.configure({ device, format, alphaMode })
    } catch (error) {
      device.destroy()
      fail({ reason: 'no-context', error })
      return
    }

    gpuDevice = device
    // 只挂自己的监听：使用方给 device.onuncapturederror 赋的处理器不会被覆盖
    // Only our own listener is added, so a consumer's device.onuncapturederror assignment survives
    gpuErrorListener = event => local.onGpuError?.((event as Event & { error?: unknown }).error)
    device.addEventListener('uncapturederror', gpuErrorListener)

    // 设备丢失回填既有的 lost 信号；主动 destroy 产生的 'destroyed' 不上报
    // Device loss feeds the existing lost signal; the 'destroyed' reason from our own destroy is ignored
    void device.lost.then(info => {
      if (gen !== generation || info.reason === 'destroyed') return
      loop?.stop()
      setLost(true)
      setReason('lost')
      local.onError?.({ reason: 'lost' })
    })

    const next: CanvasContext = {
      canvas,
      gl: null,
      gpu: { adapter, device, context: gpuContext, format, alphaMode },
    }
    setFailed(false)
    setLost(false)
    setReason(null)
    setContext(next)
    local.onCreated?.(next)
    if (!local.paused) loop?.start()
  }

  /** 创建上下文并通知使用方；失败时切换到 fallback / Create the context, notify the consumer and switch to the fallback on failure */
  const attach = (): CanvasContext | null => {
    const canvas = surfaceEl
    if (!canvas) return null
    // WebGPU 要两次 await，走独立异步路径，等设备就绪后再触发 onCreated
    // WebGPU needs two awaits, so it takes its own async path and fires onCreated once the device is ready
    if (contextType() === 'webgpu') {
      void attachGpu()
      return null
    }

    const next = createContext(canvas)
    if (!next) {
      fail({ reason: 'no-context' })
      return null
    }
    syncSurface()
    setFailed(false)
    setLost(false)
    setReason(null)
    setContext(next)
    local.onCreated?.(next)
    if (!local.paused) loop?.start()
    return next
  }

  const handleLost = (event: Event) => {
    // 阻止默认行为浏览器才不会永久废弃该上下文 / Without preventDefault the browser may drop the context for good
    event.preventDefault()
    loop?.stop()
    setLost(true)
    setReason('lost')
    local.onContextLost?.(event)
    local.onError?.({ reason: 'lost' })
  }

  const handleRestored = () => {
    // 恢复后重新取上下文并重新通知使用方 / Re-acquire the context and notify the consumer again
    const next = attach()
    if (next) local.onContextRestored?.(next)
  }

  onMount(() => {
    const canvas = surfaceEl
    if (!canvas) return
    // WebGL / 2d 才绑丢失与恢复事件，'webgpu' 改听 device.lost，'none' 没有组件侧上下文
    // Only WebGL / 2d bind loss and restore events; 'webgpu' listens to device.lost and 'none' owns no context
    if (usesWebGlEvents()) {
      on(canvas, 'webglcontextlost', handleLost)
      on(canvas, 'webglcontextrestored', handleRestored)
    }
    attach()
  })

  // 容器尺寸或像素比变化时重建绘制缓冲区并通知使用方
  // Rebuild the drawing buffer and notify the consumer when the container size or pixel ratio changes
  createEffect(() => {
    const width = size.width()
    const height = size.height()
    const dpr = pixelRatio()
    syncSurface()
    const canvas = surfaceEl
    // 上下文就绪后才通知：WebGPU 的 device 要等两次 await，提前回调会让使用方拿到空设备
    // Notify only once the context is ready: WebGPU needs two awaits and an early callback would
    // hand the consumer an empty device
    if (!canvas || !context() || width <= 0 || height <= 0) return
    local.onResize?.({ width, height, dpr, canvas })
  })

  // paused 只启停循环，不销毁上下文，保留最后一帧 / paused only toggles the loop and keeps the last frame
  // 上下文缺失、创建失败或已丢失时同样不启动，避免 onFrame 每帧空跑
  // Also skip the loop without a live context so onFrame never runs against a failed/lost context
  const canRun = () => Boolean(context()) && !failed() && !lost() && !local.paused
  createEffect(() => {
    if (!loop) return
    if (canRun()) {
      // 重新启动时清掉上一轮的跳帧累计与平滑值 / Clear the previous skip accumulation and smoothing on restart
      if (!loop.running()) {
        pendingDelta = 0
        smoothedDelta = 0
      }
      loop.start()
    } else {
      loop.stop()
    }
  })

  onCleanup(() => {
    // 先自增再销毁：device.lost 的回调在微任务里执行，看到的必须是过期代数
    // Bump before destroying: the device.lost callback runs in a microtask and must see a stale generation
    generation += 1
    const canvas = surfaceEl
    if (usesWebGlEvents()) {
      off(canvas, 'webglcontextlost', handleLost)
      off(canvas, 'webglcontextrestored', handleRestored)
    }
    const device = gpuDevice
    if (device) {
      if (gpuErrorListener) device.removeEventListener('uncapturederror', gpuErrorListener)
      gpuErrorListener = undefined
      device.destroy()
      gpuDevice = undefined
    }
    loop?.stop()
  })

  /** 失败原因对应的默认文案 / Default copy for each failure reason */
  const reasonKey = {
    'no-support': 'noSupport',
    'no-adapter': 'noAdapter',
    'no-device': 'noDevice',
    // 沿用原文案，getContext 失败时的默认提示不变 / Keep the original copy for a failed getContext
    'no-context': 'fallback',
    lost: 'lost',
  } as const

  /** fallback 支持函数形态，入参即失败原因 / The fallback accepts a function receiving the failure reason */
  const fallbackContent = () => {
    const custom = local.fallback
    const info: CanvasFailureInfo = { reason: reason() ?? 'lost' }
    // solid 的 JSX.Element 本身含函数形态，这里按约定把函数视作 reason 回调
    // Solid's JSX.Element already includes function elements, so by contract a function is the reason callback
    if (typeof custom === 'function') {
      return (custom as (value: CanvasFailureInfo) => JSX.Element)(info)
    }
    if (custom != null) return custom
    return <span class="ew-canvas__hint">{t.canvas[reasonKey[info.reason]]}</span>
  }

  return (
    <div
      class={cn('ew-canvas', local.class)}
      style={local.style}
      ref={el => {
        containerEl = el
        size.ref(el)
        local.ref?.(el)
      }}
    >
      <canvas
        class="ew-canvas__surface"
        ref={el => {
          surfaceEl = el
        }}
        role={local.role ?? 'img'}
        tabindex={local.tabindex ?? (local.role === 'application' ? 0 : undefined)}
        style={local.touchAction ? { 'touch-action': local.touchAction } : undefined}
        aria-label={local.ariaLabel ?? t.canvas.label}
      />
      <Show when={local.overlay}>
        <div class="ew-canvas__slot">{local.overlay}</div>
      </Show>
      <Show
        when={failed() || lost()}
        fallback={
          <Show when={!context()}>
            <div class="ew-canvas__overlay">{local.children}</div>
          </Show>
        }
      >
        <div class="ew-canvas__overlay ew-canvas__overlay--fallback">{fallbackContent()}</div>
      </Show>
    </div>
  )
}