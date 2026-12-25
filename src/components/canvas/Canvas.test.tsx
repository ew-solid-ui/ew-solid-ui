import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSignal } from 'solid-js'
import { render } from '@solidjs/testing-library'
import { LocaleProvider } from '../../locale'
import { enUS } from '../../locale/en-US'
import { Canvas } from './Canvas'

type GetContext = typeof HTMLCanvasElement.prototype.getContext

const originalGetContext = HTMLCanvasElement.prototype.getContext

/** 用假上下文替换 getContext，返回调用记录 / Replace getContext with a fake context and return the call log */
const stubContext = (factory: (type: string) => unknown) => {
  const calls: string[] = []
  HTMLCanvasElement.prototype.getContext = function (type: string) {
    calls.push(type)
    return factory(type) as never
  } as GetContext
  return calls
}

/** 覆盖 navigator.gpu，未传入即为「环境不支持」 / Override navigator.gpu; passing nothing means unsupported */
const stubGpu = (value: unknown) => {
  Object.defineProperty(navigator, 'gpu', { value, configurable: true, writable: true })
}

/** 假 GPU 设备：可手动结算 lost / A fake GPU device whose lost promise can be settled by hand */
const createGpuDevice = () => {
  let settle: (info: { reason: string }) => void = () => {}
  const lost = new Promise<{ reason: string }>(resolve => {
    settle = resolve
  })
  return {
    destroy: vi.fn(),
    lost,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    /** 结算 device.lost / Settle device.lost */
    finish: (reason: string) => settle({ reason }),
  }
}

/** 手动驱动的 rAF 与时钟，便于验证限帧与统计 / Manually driven rAF and clock for cap and stats tests */
const createRafHarness = () => {
  let id = 0
  let time = 0
  const callbacks = new Map<number, FrameRequestCallback>()
  vi.spyOn(globalThis, 'requestAnimationFrame').mockImplementation(callback => {
    id += 1
    callbacks.set(id, callback)
    return id
  })
  vi.spyOn(globalThis, 'cancelAnimationFrame').mockImplementation(frame => {
    callbacks.delete(frame)
  })
  vi.spyOn(performance, 'now').mockImplementation(() => time)
  return {
    flush: () => {
      time += 16
      const pending = [...callbacks.values()]
      callbacks.clear()
      for (const callback of pending) callback(time)
    },
  }
}

afterEach(() => {
  HTMLCanvasElement.prototype.getContext = originalGetContext
  delete (navigator as Navigator & { gpu?: unknown }).gpu
  vi.restoreAllMocks()
})

describe('Canvas', () => {
  it('创建上下文后回调 onCreated，并隐藏 loading 插槽', () => {
    const calls = stubContext(() => ({}))
    const onCreated = vi.fn()
    const { container, queryByText } = render(() => (
      <Canvas onCreated={onCreated}>
        <span>装载中…</span>
      </Canvas>
    ))

    expect(onCreated).toHaveBeenCalledTimes(1)
    // 默认优先 webgl2 / webgl2 is requested first by default
    expect(calls[0]).toBe('webgl2')

    const context = onCreated.mock.calls[0][0]
    expect(context.canvas).toBe(container.querySelector('canvas'))
    expect(context.gl).not.toBeNull()

    // 上下文就绪后不再显示 loading 插槽 / The loading slot disappears once the context is ready
    expect(queryByText('装载中…')).toBeNull()
  })

  it('webgl2 不可用时回退到 webgl', () => {
    const calls = stubContext(type => (type === 'webgl2' ? null : {}))
    const onCreated = vi.fn()
    render(() => <Canvas onCreated={onCreated} />)

    expect(calls).toEqual(['webgl2', 'webgl'])
    expect(onCreated).toHaveBeenCalledTimes(1)
  })

  it('没有可用上下文时渲染 fallback，且不触发 onCreated', () => {
    stubContext(() => null)
    const onCreated = vi.fn()
    const { getByText, queryByText } = render(() => (
      <Canvas onCreated={onCreated} fallback={<span>浏览器不支持 WebGL</span>}>
        <span>装载中…</span>
      </Canvas>
    ))

    expect(getByText('浏览器不支持 WebGL')).toBeTruthy()
    expect(queryByText('装载中…')).toBeNull()
    expect(onCreated).not.toHaveBeenCalled()
  })

  it('未提供 fallback 时使用 locale 默认文案', () => {
    stubContext(() => null)
    const zh = render(() => <Canvas />)
    expect(zh.getByText('当前环境不支持画布')).toBeTruthy()

    const en = render(() => (
      <LocaleProvider locale={enUS}>
        <Canvas />
      </LocaleProvider>
    ))
    expect(en.getByText('Canvas is not available')).toBeTruthy()
  })

  it('contextType 为 2d 时只请求 2d 上下文', () => {
    const calls = stubContext(() => ({}))
    const onCreated = vi.fn()
    render(() => <Canvas contextType="2d" onCreated={onCreated} />)

    expect(calls).toEqual(['2d'])
    expect(onCreated).toHaveBeenCalledTimes(1)
  })

  it('canvas 带 role=img 与可访问名称', () => {
    stubContext(() => ({}))
    const labeled = render(() => <Canvas ariaLabel="场景画布" />)
    const canvas = labeled.container.querySelector('canvas')
    expect(canvas?.getAttribute('role')).toBe('img')
    expect(canvas?.getAttribute('aria-label')).toBe('场景画布')

    const fallbackLabel = render(() => <Canvas />)
    expect(fallbackLabel.container.querySelector('canvas')?.getAttribute('aria-label')).toBe(
      '画布',
    )
  })

  it('role 可切到 application，并默认可聚焦', () => {
    stubContext(() => ({}))
    const { container } = render(() => <Canvas role="application" />)
    const canvas = container.querySelector('canvas')

    expect(canvas?.getAttribute('role')).toBe('application')
    expect(canvas?.getAttribute('tabindex')).toBe('0')
  })

  it('tabindex 与 touchAction 可覆盖默认值', () => {
    stubContext(() => ({}))
    const { container } = render(() => (
      <Canvas role="application" tabindex={-1} touchAction="pan-y" />
    ))
    const canvas = container.querySelector('canvas')

    expect(canvas?.getAttribute('tabindex')).toBe('-1')
    expect(canvas?.style.getPropertyValue('touch-action')).toBe('pan-y')
  })

  it('上下文丢失后显示 fallback，恢复后重新回调 onCreated', () => {
    stubContext(() => ({}))
    const onCreated = vi.fn()
    const { container, getByText } = render(() => (
      <Canvas onCreated={onCreated} fallback={<span>上下文已丢失</span>} />
    ))
    const canvas = container.querySelector('canvas')!

    canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }))
    expect(getByText('上下文已丢失')).toBeTruthy()

    canvas.dispatchEvent(new Event('webglcontextrestored'))
    expect(onCreated).toHaveBeenCalledTimes(2)
  })

  it('测量到尺寸后回调 onResize', () => {
    stubContext(() => ({}))
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 320,
      height: 200,
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 320,
      bottom: 200,
      toJSON: () => ({}),
    } as DOMRect)
    const onResize = vi.fn()
    render(() => <Canvas onResize={onResize} />)

    expect(onResize).toHaveBeenCalledWith(
      expect.objectContaining({ width: 320, height: 200, dpr: expect.any(Number) }),
    )
  })

  it('overlay 常驻显示在画布上方', () => {
    stubContext(() => ({}))
    const { container, getByText } = render(() => (
      <Canvas overlay={<span>资产加载中</span>}>
        <span>装载中…</span>
      </Canvas>
    ))

    expect(getByText('资产加载中')).toBeTruthy()
    expect(container.querySelector('.ew-canvas__slot')).toBeTruthy()
  })

  it('ref 收到根容器，供 createPointer 等工具定位', () => {
    stubContext(() => ({}))
    const ref = vi.fn()
    const { container } = render(() => <Canvas ref={ref} />)

    expect(ref).toHaveBeenCalledTimes(1)
    expect(ref.mock.calls[0][0]).toBe(container.querySelector('.ew-canvas'))
  })

  it('paused 时不启动渲染循环', () => {
    stubContext(() => ({}))
    const raf = vi.spyOn(globalThis, 'requestAnimationFrame').mockReturnValue(1)
    render(() => <Canvas paused onFrame={() => {}} />)

    expect(raf).not.toHaveBeenCalled()
  })

  it('上下文创建失败时不启动 onFrame 渲染循环', () => {
    stubContext(() => null)
    const raf = vi.spyOn(globalThis, 'requestAnimationFrame').mockReturnValue(1)
    const onFrame = vi.fn()
    render(() => <Canvas onFrame={onFrame} fallback={<span>不支持 WebGL</span>} />)

    expect(raf).not.toHaveBeenCalled()
    expect(onFrame).not.toHaveBeenCalled()
  })

  it('上下文丢失后切回未暂停状态也不会重启循环', () => {
    stubContext(() => ({}))
    let id = 0
    const callbacks = new Map<number, FrameRequestCallback>()
    vi.spyOn(globalThis, 'requestAnimationFrame').mockImplementation(callback => {
      id += 1
      callbacks.set(id, callback)
      return id
    })
    vi.spyOn(globalThis, 'cancelAnimationFrame').mockImplementation(frame => {
      callbacks.delete(frame)
    })

    const flush = () => {
      const pending = [...callbacks.values()]
      callbacks.clear()
      for (const callback of pending) callback(16)
    }

    const onFrame = vi.fn()
    const [paused, setPaused] = createSignal(false)
    const { container } = render(() => <Canvas paused={paused()} onFrame={onFrame} />)

    flush()
    expect(onFrame).toHaveBeenCalled()

    container
      .querySelector('canvas')!
      .dispatchEvent(new Event('webglcontextlost', { cancelable: true }))
    callbacks.clear()
    onFrame.mockClear()

    // 丢失后反复切换 paused，不应把循环重新拉起 / Toggling paused after loss must not restart the loop
    setPaused(true)
    setPaused(false)
    flush()

    expect(onFrame).not.toHaveBeenCalled()
  })

  it('bufferMode 为 external 时不写绘制缓冲区，但仍回调尺寸', () => {
    stubContext(() => ({}))
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 320,
      height: 200,
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 320,
      bottom: 200,
      toJSON: () => ({}),
    } as DOMRect)
    const onResize = vi.fn()
    const { container } = render(() => <Canvas bufferMode="external" onResize={onResize} />)
    const canvas = container.querySelector('canvas')!

    expect(canvas.width).toBe(300)
    expect(canvas.height).toBe(150)
    expect(onResize).toHaveBeenCalledWith(
      expect.objectContaining({ width: 320, height: 200 }),
    )
  })

  it('quality 限制像素比上限，只降不升', () => {
    stubContext(() => ({}))
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 320,
      height: 200,
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 320,
      bottom: 200,
      toJSON: () => ({}),
    } as DOMRect)

    const { container: full } = render(() => <Canvas dpr={[2, 2]} />)
    expect(full.querySelector('canvas')!.width).toBe(640)
    expect(full.querySelector('canvas')!.height).toBe(400)

    const { container: capped } = render(() => <Canvas dpr={[2, 2]} quality={2} />)
    expect(capped.querySelector('canvas')!.width).toBe(320)
    expect(capped.querySelector('canvas')!.height).toBe(200)
  })

  it('contextAttributes 透传给 getContext', () => {
    const calls: { type: string; attributes?: WebGLContextAttributes }[] = []
    HTMLCanvasElement.prototype.getContext = function (
      type: string,
      attributes?: WebGLContextAttributes,
    ) {
      calls.push({ type, attributes })
      return {} as never
    } as GetContext

    const attributes: WebGLContextAttributes = {
      antialias: false,
      stencil: false,
      powerPreference: 'high-performance',
    }
    render(() => <Canvas contextAttributes={attributes} />)

    expect(calls[0]).toEqual({ type: 'webgl2', attributes })
  })

  it('上下文丢失与恢复分别回调 onContextLost / onContextRestored', () => {
    stubContext(() => ({}))
    const onCreated = vi.fn()
    const onContextLost = vi.fn()
    const onContextRestored = vi.fn()
    const { container } = render(() => (
      <Canvas
        onCreated={onCreated}
        onContextLost={onContextLost}
        onContextRestored={onContextRestored}
      />
    ))
    const canvas = container.querySelector('canvas')!

    const lost = new Event('webglcontextlost', { cancelable: true })
    canvas.dispatchEvent(lost)
    expect(onContextLost).toHaveBeenCalledWith(lost)

    canvas.dispatchEvent(new Event('webglcontextrestored'))
    expect(onContextRestored).toHaveBeenCalledTimes(1)
    expect(onContextRestored.mock.calls[0][0].canvas).toBe(canvas)
    // 恢复后 onCreated 仍会再次触发 / onCreated still fires again after restoration
    expect(onCreated).toHaveBeenCalledTimes(2)
  })

  it('maxPixels 按面积压低有效 DPR', () => {
    stubContext(() => ({}))
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 320,
      height: 200,
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 320,
      bottom: 200,
      toJSON: () => ({}),
    } as DOMRect)

    const { container } = render(() => <Canvas dpr={[2, 2]} maxPixels={320 * 200} />)
    expect(container.querySelector('canvas')!.width).toBe(320)
    expect(container.querySelector('canvas')!.height).toBe(200)
  })

  it('fps 上限按累计时间跳帧，delta 覆盖被跳过的帧', () => {
    stubContext(() => ({}))
    const raf = createRafHarness()
    const onFrame = vi.fn()
    render(() => <Canvas fps={30} onFrame={onFrame} />)

    // 30fps 约 33.3ms 一帧：前两次 16ms 的 rAF 都应跳过 / Two 16ms rAF ticks stay below 33.3ms
    raf.flush()
    expect(onFrame).not.toHaveBeenCalled()
    raf.flush()
    expect(onFrame).not.toHaveBeenCalled()

    raf.flush()
    expect(onFrame).toHaveBeenCalledTimes(1)
    expect(onFrame.mock.calls[0][0].delta).toBe(48)
  })

  it('onStats 输出 fps、frameMs 与绘制缓冲区像素数', () => {
    stubContext(() => ({}))
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 320,
      height: 200,
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 320,
      bottom: 200,
      toJSON: () => ({}),
    } as DOMRect)
    const raf = createRafHarness()
    const onStats = vi.fn()
    render(() => <Canvas onStats={onStats} />)

    raf.flush()
    expect(onStats).toHaveBeenCalledTimes(1)

    const stats = onStats.mock.calls[0][0]
    expect(stats.frameMs).toBeGreaterThan(0)
    expect(stats.fps).toBeGreaterThan(0)
    expect(stats.pixels).toBe(320 * 200)
  })

  it("contextType 为 'none' 时不创建上下文，仍回调 onCreated 与 onResize", () => {
    const calls = stubContext(() => ({}))
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 320,
      height: 200,
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 320,
      bottom: 200,
      toJSON: () => ({}),
    } as DOMRect)
    const onCreated = vi.fn()
    const onResize = vi.fn()
    const { container } = render(() => (
      <Canvas contextType="none" onCreated={onCreated} onResize={onResize} />
    ))

    // 组件不碰 getContext / The component never calls getContext
    expect(calls).toEqual([])
    expect(onCreated).toHaveBeenCalledTimes(1)
    const context = onCreated.mock.calls[0][0]
    expect(context.gl).toBeNull()
    expect(context.gpu).toBeUndefined()

    // 'none' 默认 external：只测量，不写绘制缓冲区 / 'none' defaults to external: measure only
    expect(container.querySelector('canvas')!.width).toBe(300)
    expect(onResize).toHaveBeenCalledWith(
      expect.objectContaining({ width: 320, height: 200, canvas: expect.any(HTMLCanvasElement) }),
    )
  })

  it("contextType 为 'none' 时卸载后不残留 WebGL 监听", () => {
    stubContext(() => ({}))
    const onContextLost = vi.fn()
    const { container, unmount } = render(() => (
      <Canvas contextType="none" onContextLost={onContextLost} />
    ))
    const canvas = container.querySelector('canvas')!

    unmount()
    canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true }))
    expect(onContextLost).not.toHaveBeenCalled()
  })

  it("contextType 为 'webgpu' 时协商设备、configure 并交出 gpu 上下文", async () => {
    const configure = vi.fn()
    const calls = stubContext(type => (type === 'webgpu' ? { configure } : null))
    const device = createGpuDevice()
    const adapter = { requestDevice: vi.fn(async () => device) }
    const gpu = {
      requestAdapter: vi.fn(async () => adapter),
      getPreferredCanvasFormat: () => 'bgra8unorm',
    }
    stubGpu(gpu)
    const onCreated = vi.fn()

    render(() => (
      <Canvas
        contextType="webgpu"
        gpuOptions={{ powerPreference: 'high-performance' }}
        onCreated={onCreated}
      />
    ))

    await vi.waitFor(() => expect(onCreated).toHaveBeenCalledTimes(1))
    expect(calls).toEqual(['webgpu'])
    expect(gpu.requestAdapter).toHaveBeenCalledWith({ powerPreference: 'high-performance' })
    expect(configure).toHaveBeenCalledWith(
      expect.objectContaining({ device, format: 'bgra8unorm', alphaMode: 'opaque' }),
    )

    const context = onCreated.mock.calls[0][0]
    expect(context.gl).toBeNull()
    expect(context.gpu.device).toBe(device)
    expect(context.gpu.adapter).toBe(adapter)
    expect(context.gpu.format).toBe('bgra8unorm')
  })

  it("'webgpu' 缺少 navigator.gpu 时按 no-support 兜底", async () => {
    stubContext(() => ({}))
    stubGpu(undefined)
    const onError = vi.fn()
    const { getByText } = render(() => (
      <Canvas
        contextType="webgpu"
        onError={onError}
        fallback={info => <span>降级：{info.reason}</span>}
      />
    ))

    await vi.waitFor(() => expect(getByText('降级：no-support')).toBeTruthy())
    expect(onError).toHaveBeenCalledWith({ reason: 'no-support' })
  })

  it("'webgpu' 拿不到适配器时按 no-adapter 兜底", async () => {
    stubContext(() => ({}))
    stubGpu({ requestAdapter: vi.fn(async () => null), getPreferredCanvasFormat: () => 'bgra8unorm' })
    const onError = vi.fn()
    const { getByText } = render(() => (
      <Canvas
        contextType="webgpu"
        onError={onError}
        fallback={info => <span>降级：{info.reason}</span>}
      />
    ))

    await vi.waitFor(() => expect(getByText('降级：no-adapter')).toBeTruthy())
    expect(onError).toHaveBeenCalledWith({ reason: 'no-adapter' })
  })

  it("'webgpu' 的 requestDevice 被拒绝时按 no-device 兜底并透出原始错误", async () => {
    stubContext(() => ({}))
    stubGpu({
      requestAdapter: vi.fn(async () => ({
        requestDevice: vi.fn(async () => {
          throw new Error('unsupported feature')
        }),
      })),
      getPreferredCanvasFormat: () => 'bgra8unorm',
    })
    const onError = vi.fn()
    const onCreated = vi.fn()
    render(() => <Canvas contextType="webgpu" onError={onError} onCreated={onCreated} />)

    await vi.waitFor(() => expect(onError).toHaveBeenCalledTimes(1))
    expect(onError.mock.calls[0][0].reason).toBe('no-device')
    expect(onError.mock.calls[0][0].error).toBeInstanceOf(Error)
    expect(onCreated).not.toHaveBeenCalled()
  })

  it("'webgpu' 的设备丢失后显示 fallback，主动销毁不报", async () => {
    stubContext(() => ({ configure: vi.fn() }))
    const device = createGpuDevice()
    stubGpu({
      requestAdapter: vi.fn(async () => ({ requestDevice: vi.fn(async () => device) })),
      getPreferredCanvasFormat: () => 'bgra8unorm',
    })
    const onError = vi.fn()
    const onCreated = vi.fn()
    const { getByText, unmount } = render(() => (
      <Canvas
        contextType="webgpu"
        onError={onError}
        onCreated={onCreated}
        fallback={info => <span>降级：{info.reason}</span>}
      />
    ))
    await vi.waitFor(() => expect(onCreated).toHaveBeenCalledTimes(1))

    device.finish('unknown')
    await vi.waitFor(() => expect(getByText('降级：lost')).toBeTruthy())
    expect(onError).toHaveBeenCalledWith({ reason: 'lost' })

    // 主动销毁产生的 'destroyed' 不上报 / The 'destroyed' reason from our own destroy is ignored
    onError.mockClear()
    unmount()
    expect(device.destroy).toHaveBeenCalledTimes(1)
    device.finish('destroyed')
    await Promise.resolve()
    expect(onError).not.toHaveBeenCalled()
  })

  it("'webgpu' 反复挂载卸载后不残留 canvas", async () => {
    stubContext(() => ({ configure: vi.fn() }))
    stubGpu({
      requestAdapter: vi.fn(async () => ({ requestDevice: vi.fn(async () => createGpuDevice()) })),
      getPreferredCanvasFormat: () => 'bgra8unorm',
    })

    for (let round = 0; round < 3; round += 1) {
      const onCreated = vi.fn()
      const mounted = render(() => <Canvas contextType="webgpu" onCreated={onCreated} />)
      await vi.waitFor(() => expect(onCreated).toHaveBeenCalledTimes(1))
      mounted.unmount()
    }

    expect(document.querySelectorAll('canvas')).toHaveLength(0)
  })
})