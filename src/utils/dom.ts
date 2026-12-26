import {
  canUseDOM,
  cancelFrame,
  isFunction,
  isString,
  nextFrame,
  off,
  on,
  resolveElement as resolveVendorElement,
} from '@ew-color-picker/utils'

// 复用 @ew-color-picker/utils 的调用期判断，SSR / 测试环境移除 window 或 document 后仍能正确返回
// Reuse the call-time check from @ew-color-picker/utils so removing window or document still works
export { canUseDOM }

/** 元素、选择器，或返回元素的访问器（Solid 中常用函数形式延迟取 DOM） */
export type ElementTarget =
  | string
  | HTMLElement
  | (() => HTMLElement | null | undefined)
  | null
  | undefined

/**
 * 解析元素、选择器或访问器；未提供、未取到元素或选择器非法时返回 undefined。
 * 选择器交给上游 resolveElement，SSR 与非法选择器在这里兜底。
 * Resolve elements, selectors and accessors; return undefined on a miss, SSR or an invalid selector.
 */
export const resolveElement = (target: ElementTarget): HTMLElement | undefined => {
  const el = isFunction(target) ? target() : target
  if (!el) return undefined
  if (!isString(el)) return el
  if (!canUseDOM()) return undefined
  try {
    return resolveVendorElement(el) ?? undefined
  } catch {
    return undefined
  }
}

/** 系统是否开启了「减少动态效果」 */
export const prefersReducedMotion = () =>
  canUseDOM() && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

/** 把回调合并到下一帧执行，避免滚动、拖拽等高频事件重复计算 */
export const createFrameScheduler = (callback: () => void) => {
  let frame = 0
  const cancel = () => {
    if (!frame) return
    cancelAnimationFrame(frame)
    frame = 0
  }
  const schedule = () => {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      callback()
    })
  }
  return { schedule, cancel }
}

export interface ScrollToOptions {
  /** 目标纵向位置（像素）/ Target vertical position in pixels */
  top: number
  /** 滚动容器，默认 window / Scroll container, defaults to window */
  target?: ElementTarget
  /** 是否平滑滚动，默认 true；系统开启「减少动态效果」时自动降级为瞬时 */
  smooth?: boolean
  /**
   * 动画时长（毫秒）。传入后改用逐帧缓动，时长可控且能配合 onEnd；
   * 省略且没有 onEnd 时走原生平滑滚动（合成器驱动，可被用户滚轮打断）。
   * Animation duration in ms. When set, a frame-based easing animation runs so the duration is
   * exact and onEnd works; otherwise the native smooth scroll is used.
   */
  duration?: number
  /** 滚动结束回调；瞬时滚动同步触发 / Called when the scroll ends; instant scrolls fire synchronously */
  onEnd?: () => void
}

const DEFAULT_SCROLL_DURATION = 450

/** 页面级滚动根元素 / Page-level scrolling root */
const pageScroller = () =>
  (document.scrollingElement as HTMLElement | null) ?? document.documentElement

/** 三次缓入缓出 / Cubic ease-in-out */
const easeInOutCubic = (progress: number) =>
  progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2

/**
 * 瞬时写入纵向位置。内联 scroll-behavior 覆盖样式表里的 smooth，
 * 否则每帧写入都会退化成一次平滑动画。
 * Instant vertical write. The inline scroll-behavior overrides a stylesheet-level smooth,
 * which would otherwise turn every frame into a smooth animation.
 */
const setScrollTop = (el: HTMLElement, top: number) => {
  const previous = el.style.scrollBehavior
  el.style.scrollBehavior = 'auto'
  el.scrollTop = top
  el.style.scrollBehavior = previous
}

/**
 * 滚动到指定纵向位置，返回取消函数。
 * 原生平滑滚动既不能指定时长、也给不出结束回调，所以只有传了 duration / onEnd 才逐帧缓动。
 * Scrolls to a vertical position and returns a cancel handle. The native smooth scroll accepts
 * neither a duration nor a completion callback, so the frame-based easing only runs when
 * duration or onEnd is passed.
 */
export const scrollTo = (options: ScrollToOptions): (() => void) => {
  const { top, target, smooth = true, duration, onEnd } = options
  const noop = () => {}
  if (!canUseDOM()) return noop

  const el = resolveElement(target)

  // 关闭平滑或系统要求减少动效时直接定位 / Jump straight there when smooth is off or reduced motion is on
  if (!smooth || prefersReducedMotion()) {
    setScrollTop(el ?? pageScroller(), top)
    onEnd?.()
    return noop
  }

  if (duration === undefined && !onEnd) {
    if (el) el.scrollTo({ top, behavior: 'smooth' })
    else window.scrollTo({ top, behavior: 'smooth' })
    return noop
  }

  const root = el ?? pageScroller()
  const from = root.scrollTop
  const total = duration ?? DEFAULT_SCROLL_DURATION
  const startTime = Date.now()
  const previousBehavior = root.style.scrollBehavior
  root.style.scrollBehavior = 'auto'
  let frame = 0

  const stop = (finished: boolean) => {
    if (frame) cancelFrame(frame)
    frame = 0
    root.style.scrollBehavior = previousBehavior
    if (finished) onEnd?.()
  }

  const step = () => {
    const progress = total <= 0 ? 1 : Math.min(1, (Date.now() - startTime) / total)
    root.scrollTop = from + (top - from) * easeInOutCubic(progress)
    if (progress < 1) frame = nextFrame(step)
    else stop(true)
  }

  step()
  return () => stop(false)
}

export interface BindScrollOptions {
  /** 是否同时监听 window 的 resize，默认 true */
  resize?: boolean
  /** target 不是 window 时是否额外监听 window 滚动，默认 true */
  listenWindow?: boolean
}

/** 绑定滚动（缺省 window）与窗口尺寸变化，返回解绑函数 */
export const bindScroll = (
  target: ElementTarget,
  handler: () => void,
  options: BindScrollOptions = {},
) => {
  const { resize = true, listenWindow = true } = options
  const source: HTMLElement | Window = resolveElement(target) ?? window
  const alsoListenWindow = listenWindow && source !== window
  on(source, 'scroll', handler, { passive: true })
  if (alsoListenWindow) on(window, 'scroll', handler, { passive: true })
  if (resize) on(window, 'resize', handler)
  return () => {
    off(source, 'scroll', handler)
    if (alsoListenWindow) off(window, 'scroll', handler)
    if (resize) off(window, 'resize', handler)
  }
}
