import { createRoot, createSignal } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useDropUp } from './useDropUp'

/** 浮层几何只读取这几个字段 / The popper geometry only reads these fields */
const createRect = (top: number, height: number) =>
  ({
    top,
    bottom: top + height,
    left: 0,
    right: 240,
    width: 240,
    height,
    x: 0,
    y: top,
    toJSON: () => ({}),
  }) as DOMRect

/** 与 getViewportBounds 的回退保持一致：clientHeight 为 0 时用 innerHeight / Mirrors the fallback in getViewportBounds */
const viewportHeight = () => document.documentElement.clientHeight || window.innerHeight

const createHarness = (
  top: number,
  height: number,
  panelHeight: number,
  clip?: { top: number; height: number; overflow?: string; fixed?: boolean },
  mountToBody = false,
) => {
  const frames: FrameRequestCallback[] = []
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.push(callback)
    return frames.length
  })

  const root = document.createElement('div')
  const panel = document.createElement('div')
  panel.className = 'test-panel'
  // happy-dom 没有布局，面板高度直接打桩 / happy-dom has no layout, so stub the panel height
  Object.defineProperty(panel, 'offsetHeight', { configurable: true, value: panelHeight })
  root.appendChild(panel)
  root.getBoundingClientRect = () => createRect(top, height)

  if (clip) {
    // 模拟 Card / Modal / 滚动容器这类裁剪祖先 / Emulates a clipping ancestor such as Card, Modal or a scroll container
    const wrapper = document.createElement('div')
    wrapper.style.overflowX = clip.overflow ?? 'hidden'
    wrapper.style.overflowY = clip.overflow ?? 'hidden'
    wrapper.getBoundingClientRect = () => createRect(clip.top, clip.height)
    wrapper.appendChild(root)
    if (clip.fixed) {
      // 外层再套一个极矮的 hidden 容器：fixed 应中断上溯，不能被它收紧
      // Wrap it in a very short hidden box; the fixed ancestor must stop the walk so it is ignored
      const outer = document.createElement('div')
      outer.style.overflowX = 'hidden'
      outer.style.overflowY = 'hidden'
      outer.getBoundingClientRect = () => createRect(0, 10)
      outer.appendChild(wrapper)
      wrapper.style.position = 'fixed'
      document.body.appendChild(outer)
    } else {
      document.body.appendChild(wrapper)
    }
  } else if (mountToBody) {
    document.body.appendChild(root)
  }

  const [open, setOpen] = createSignal(false)
  let hook!: ReturnType<typeof useDropUp>
  const dispose = createRoot(disposeRoot => {
    hook = useDropUp(open, '.test-panel', () => 'start')
    hook.setRootEl(root)
    return disposeRoot
  })

  return {
    frames,
    root,
    setOpen,
    dropUp: () => hook.dropUp(),
    maxHeight: () => hook.maxHeight(),
    dispose,
  }
}

describe('useDropUp', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
    document.body.removeAttribute('style')
  })

  it('下方放不下且上方足够时向上翻转', () => {
    const harness = createHarness(viewportHeight() - 40, 32, 300)
    harness.setOpen(true)
    harness.frames.forEach(callback => callback(0))

    expect(harness.dropUp()).toBe(true)
    harness.dispose()
  })

  it('下方空间充足时保持向下', () => {
    const harness = createHarness(10, 32, 300)
    harness.setOpen(true)
    harness.frames.forEach(callback => callback(0))

    expect(harness.dropUp()).toBe(false)
    harness.dispose()
  })

  it('上下都放不下时改选空间更大的一侧', () => {
    const height = viewportHeight()
    // 触发器贴近底部：下方几乎没有空间，面板比两侧都高，仍应选择空间更大的上方
    const nearBottom = createHarness(height - 40, 32, height)
    nearBottom.setOpen(true)
    nearBottom.frames.forEach(callback => callback(0))
    expect(nearBottom.dropUp()).toBe(true)
    nearBottom.dispose()

    // 触发器贴近顶部：下方空间明显更大
    const nearTop = createHarness(20, 32, height)
    nearTop.setOpen(true)
    nearTop.frames.forEach(callback => callback(0))
    expect(nearTop.dropUp()).toBe(false)
    nearTop.dispose()
  })

  it('把可用高度写到 --ew-dropup-max-height，关闭时清除', () => {
    const harness = createHarness(10, 32, 300)
    harness.setOpen(true)
    harness.frames.forEach(callback => callback(0))

    // 下方可用高度 = 视口高 - 触发器底边 - 间距
    const expected = viewportHeight() - 42 - 6
    expect(harness.maxHeight()).toBe(expected)
    expect(harness.root.style.getPropertyValue('--ew-dropup-max-height')).toBe(`${expected}px`)

    harness.setOpen(false)
    expect(harness.root.style.getPropertyValue('--ew-dropup-max-height')).toBe('')
    harness.dispose()
  })

  it('关闭后复位为向下', () => {
    const harness = createHarness(viewportHeight() - 40, 32, 300)
    harness.setOpen(true)
    harness.frames.forEach(callback => callback(0))
    expect(harness.dropUp()).toBe(true)

    harness.setOpen(false)
    expect(harness.dropUp()).toBe(false)
    harness.dispose()
  })

  it('可用高度被裁剪祖先收紧，而不是按视口算', () => {
    // 视口很高，但裁剪祖先只到 260px，下方实际只剩 260 - 42 - 6 = 212px
    // The viewport is tall, but the clipping ancestor ends at 260px, leaving only 212px below
    const harness = createHarness(10, 32, 300, { top: 0, height: 260 })
    harness.setOpen(true)
    harness.frames.forEach(callback => callback(0))

    expect(harness.maxHeight()).toBe(260 - 42 - 6)
    expect(harness.root.style.getPropertyValue('--ew-dropup-max-height')).toBe('212px')
    harness.dispose()
  })

  it('硬裁剪后空间过小时退回按视口算，不压成不可操作的高度', () => {
    // Modal 里只放一个 DatePicker：容器上下各 18px，硬裁剪后只剩 14px，此时应退回视口
    // A DatePicker alone inside a Modal leaves 14px after hard clipping, so the viewport wins
    const harness = createHarness(10, 32, 300, { top: 0, height: 62 })
    harness.setOpen(true)
    harness.frames.forEach(callback => callback(0))

    expect(harness.maxHeight()).toBe(viewportHeight() - 42 - 6)
    harness.dispose()
  })

  it('裁剪祖先导致下方不足时向上翻转', () => {
    // 裁剪区 300~700，触发器在 650，下方 12px、上方 344px，应翻到上方
    // Clipping area 300-700 with the trigger at 650: 12px below and 344px above, so it flips up
    const harness = createHarness(650, 32, 300, { top: 300, height: 400 })
    harness.setOpen(true)
    harness.frames.forEach(callback => callback(0))

    expect(harness.dropUp()).toBe(true)
    expect(harness.maxHeight()).toBe(650 - 300 - 6)
    harness.dispose()
  })

  it('body 锁滚动时不把 body 当成裁剪祖先', () => {
    // Modal 打开时 useModal 会给 body 写 overflow: hidden，此时 body 的 overflow 传播到视口，
    // body 自身不裁剪后代，可用高度仍应按视口算
    // useModal writes overflow: hidden on body while a Modal is open. That overflow propagates to
    // the viewport instead of clipping descendants, so the height must still follow the viewport
    document.body.style.overflow = 'hidden'
    const harness = createHarness(10, 32, 300, undefined, true)
    harness.setOpen(true)
    harness.frames.forEach(callback => callback(0))

    expect(harness.maxHeight()).toBe(viewportHeight() - 42 - 6)
    harness.dispose()
  })

  it('overflow: auto 的滚动容器不压缩面板高度', () => {
    // 滚动容器里的溢出内容能滚到，收紧到剩余高度反而会让面板小到没法操作
    // Overflow inside a scroll container stays reachable, so squeezing the panel into the
    // leftover height would make it unusable
    const harness = createHarness(10, 32, 300, { top: 0, height: 60, overflow: 'auto' })
    harness.setOpen(true)
    harness.frames.forEach(callback => callback(0))

    expect(harness.maxHeight()).toBe(viewportHeight() - 42 - 6)
    harness.dispose()
  })

  it('遇到 fixed 祖先时不再应用它外层的 overflow', () => {
    // fixed 元素脱离普通流，外层 overflow: hidden 裁不到它，继续上溯只会误收紧到 10px
    // A fixed ancestor leaves the normal flow, so the outer overflow cannot clip it; walking past
    // it would wrongly shrink the bounds to 10px
    const harness = createHarness(300, 32, 100, { top: 280, height: 400, fixed: true })
    harness.setOpen(true)
    harness.frames.forEach(callback => callback(0))

    expect(harness.maxHeight()).toBe(280 + 400 - 332 - 6)
    harness.dispose()
  })

  it('组件卸载时摘掉传送到外部的面板', () => {
    // 面板被 appendChild 搬到 body 后不会随组件根节点卸载，必须显式移除，否则留在 DOM 上
    // A panel moved to body does not unmount with the component root, so it must be detached
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      frames.push(callback)
      return frames.length
    })

    const root = document.createElement('div')
    const panel = document.createElement('div')
    panel.className = 'test-panel'
    Object.defineProperty(panel, 'offsetHeight', { configurable: true, value: 100 })
    root.appendChild(panel)
    root.getBoundingClientRect = () => createRect(10, 32)
    document.body.appendChild(root)

    const dispose = createRoot(disposeRoot => {
      const hook = useDropUp(() => true, '.test-panel', () => 'start', undefined, {
        appendTo: () => document.body,
        panel: () => panel,
      })
      hook.setRootEl(root)
      return disposeRoot
    })
    frames.forEach(callback => callback(0))
    expect(panel.parentElement).toBe(document.body)

    dispose()
    expect(panel.isConnected).toBe(false)
  })

  it('appendTo 切回 false 时面板插回原位置', () => {
    // 只搬不还的话，取消传送后面板会留在 body 上，回不到触发器旁边
    // Portalling without restoring would leave the panel on body and lose the anchor
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      frames.push(callback)
      return frames.length
    })

    const root = document.createElement('div')
    const panel = document.createElement('div')
    panel.className = 'test-panel'
    Object.defineProperty(panel, 'offsetHeight', { configurable: true, value: 100 })
    root.appendChild(panel)
    root.getBoundingClientRect = () => createRect(10, 32)
    document.body.appendChild(root)

    const [target, setTarget] = createSignal<HTMLElement | false>(document.body)
    const dispose = createRoot(disposeRoot => {
      const hook = useDropUp(() => true, '.test-panel', () => 'start', undefined, {
        appendTo: () => target(),
        panel: () => panel,
      })
      hook.setRootEl(root)
      return disposeRoot
    })
    frames.forEach(callback => callback(0))
    expect(panel.parentElement).toBe(document.body)

    setTarget(false)
    frames.forEach(callback => callback(0))
    expect(panel.parentElement).toBe(root)

    dispose()
  })

  it('挂到带 transform 的容器时把视口坐标换算成容器坐标', () => {
    // 带 transform 的容器是 fixed 后代的包含块，直接把视口坐标写成 top / left 会整体偏移一个容器原点
    // A transformed container is the containing block of fixed descendants, so writing viewport
    // coords as-is shifts the panel by the container origin
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      frames.push(callback)
      return frames.length
    })

    const rectOf = (top: number, left: number, width: number, height: number) =>
      ({
        top,
        bottom: top + height,
        left,
        right: left + width,
        width,
        height,
        x: left,
        y: top,
        toJSON: () => ({}),
      }) as DOMRect

    const container = document.createElement('div')
    container.style.transform = 'translate(10px, 20px)'
    container.getBoundingClientRect = () => rectOf(20, 10, 240, 400)
    // 容器有 1px 边框：fixed 后代的包含块是内边距框，原点要跳过边框
    // The container has a 1px border: the containing block of fixed descendants is the padding
    // box, so the origin has to skip the border
    Object.defineProperty(container, 'clientLeft', { configurable: true, value: 1 })
    Object.defineProperty(container, 'clientTop', { configurable: true, value: 1 })

    const root = document.createElement('div')
    const panel = document.createElement('div')
    panel.className = 'test-panel'
    Object.defineProperty(panel, 'offsetHeight', { configurable: true, value: 300 })
    root.appendChild(panel)
    // 触发器与容器左边缘对齐：换算后局部 left 为 0，未换算时会是视口 left 10
    // The trigger aligns with the container's left edge, so the local left is 0 after conversion
    root.getBoundingClientRect = () => rectOf(30, 10, 240, 32)
    container.appendChild(root)
    document.body.appendChild(container)

    let hook!: ReturnType<typeof useDropUp>
    const dispose = createRoot(disposeRoot => {
      hook = useDropUp(() => true, '.test-panel', () => 'start', undefined, {
        appendTo: () => container,
        panel: () => panel,
      })
      hook.setRootEl(root)
      return disposeRoot
    })
    frames.forEach(callback => callback(0))

    // 触发器局部 9~41（视口 30 减去容器原点 21），面板贴在其下：41 + 6 = 47；
    // left 落在局部 -1，未跳过边框时会是 0
    // The trigger is 9-41 in local space (viewport 30 minus the 21px container origin), so the
    // panel starts at 41 + 6 = 47 with left -1; without skipping the border it would be 0
    expect(hook.panelStyle().top).toBe('47px')
    expect(hook.panelStyle().left).toBe('-1px')
    dispose()
  })

  it('挂到弹层外时提高一层层级并登记所属弹层', () => {
    // 面板挂到 body 后脱离弹层：popover 级（900）会被遮罩（1000）盖住，焦点环也找不到它
    // Portalled out of the layer, the panel loses stacking (popover 900 sits behind the mask
    // 1000) and the focus loop can no longer find it
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      frames.push(callback)
      return frames.length
    })

    const layer = document.createElement('div')
    layer.setAttribute('data-ew-layer', 'ew-layer-test')
    layer.style.zIndex = '1000'
    const root = document.createElement('div')
    const panel = document.createElement('div')
    panel.className = 'test-panel'
    Object.defineProperty(panel, 'offsetHeight', { configurable: true, value: 100 })
    root.appendChild(panel)
    root.getBoundingClientRect = () => createRect(10, 32)
    layer.appendChild(root)
    document.body.appendChild(layer)

    let hook!: ReturnType<typeof useDropUp>
    const dispose = createRoot(disposeRoot => {
      hook = useDropUp(() => true, '.test-panel', () => 'start', undefined, {
        appendTo: () => document.body,
        panel: () => panel,
      })
      hook.setRootEl(root)
      return disposeRoot
    })
    frames.forEach(callback => callback(0))

    expect(hook.panelStyle()['z-index']).toBe('1001')
    expect(panel.getAttribute('data-ew-portal-of')).toBe('ew-layer-test')
    dispose()
  })
})