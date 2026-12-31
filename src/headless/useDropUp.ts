import { createEffect, createSignal, onCleanup, type Accessor, type JSX } from 'solid-js'
import {
  POPPER_PADDING,
  getViewportBounds,
  resolvePlacement,
  type PopperBounds,
} from '@ew-color-picker/utils'
import { resolveElement } from '../utils/dom'

/** 面板与触发器的间距，与 CSS 的偏移保持一致 / Panel gap, kept in sync with the CSS offset */
const PANEL_GAP = 6

/**
 * 会永久裁掉后代、且无法滚动访问的 overflow 取值。
 * `auto` / `scroll` 不在此列：溢出内容可以滚动看到，把面板压进容器剩余高度反而更不可用
 * （`.ew-modal__body` 上下各 18px 内边距里放一个 DatePicker，收紧后只剩 12px）。
 * Overflow values that clip descendants for good, with no way to scroll to the hidden part.
 * `auto` and `scroll` are excluded on purpose: their overflow stays reachable by scrolling, and
 * squeezing the panel into the leftover height makes it far less usable — a DatePicker inside
 * `.ew-modal__body` (18px padding above and below) would shrink to 12px.
 */
const HARD_CLIP_OVERFLOW = new Set(['hidden', 'clip'])

/**
 * 会让 html 的 overflow 不再向 body 传播的取值。
 * `auto` / `scroll` 也在此列：此时 body 自己的 overflow 才是生效的那个，不能跳过。
 * Values that stop html's overflow from propagating to body. `auto` and `scroll` belong here too:
 * body's own overflow is then the effective one and must not be skipped.
 */
const SCROLLABLE_OVERFLOW = new Set(['hidden', 'clip', 'auto', 'scroll'])

/** 面板低于这个高度就没法操作（日历头 + 一周 + 底部动作条大约 100px） / Below this the panel is unusable (header + one week + footer is about 100px) */
const MIN_PANEL_SPACE = 160

/**
 * 视口与所有硬裁剪祖先的交集。
 * `overflow: hidden / clip` 会永久裁掉绝对定位的后代，只看视口会把面板算到看不见的区域，
 * 表现为「放进 Card 后翻错方向或高度超出被截断」。
 * The intersection of the viewport and every hard-clipping ancestor. `overflow: hidden / clip`
 * cuts absolutely positioned descendants for good, so the viewport alone places the panel where
 * it cannot be seen — the "wrong direction or clipped panel inside a Card" symptom.
 */
const getClipBounds = (origin: HTMLElement | undefined, viewport: PopperBounds): PopperBounds => {
  const bounds = { ...viewport }
  const start = origin?.parentElement
  if (!start) return bounds

  // html 两轴都是 visible 时，body 的 overflow 会传播到视口，body 自身不再裁剪后代。
  // 视口边界已经由 getViewportBounds 处理，这里必须跳过 body：否则 Modal 锁滚动
  // （body.style.overflow = 'hidden'）会让可用区域塌成 body 的内容高度。
  // When both html axes are visible, body's overflow propagates to the viewport and body stops
  // clipping its descendants. The viewport bounds already cover that, so body must be skipped;
  // otherwise Modal's scroll lock (body.style.overflow = 'hidden') would shrink the usable area
  // down to the body content height.
  const htmlStyle = getComputedStyle(document.documentElement)
  const bodyPropagates =
    !SCROLLABLE_OVERFLOW.has(htmlStyle.overflowX) && !SCROLLABLE_OVERFLOW.has(htmlStyle.overflowY)

  let node: HTMLElement | null = start
  while (node && node !== document.documentElement) {
    const style = getComputedStyle(node)
    if (node !== document.body || !bodyPropagates) {
      const clipsX = HARD_CLIP_OVERFLOW.has(style.overflowX)
      const clipsY = HARD_CLIP_OVERFLOW.has(style.overflowY)
      if (clipsX || clipsY) {
        const rect = node.getBoundingClientRect()
        // rect 含 transform，client* 是布局尺寸；按 offset* 的比例把内边界映射回视口坐标，
        // 没有布局信息（如测环境）时直接用外框
        // rect carries transforms while client* is the layout size, so map the inner box back to
        // viewport coords through the offset* ratio and fall back to the border box without layout
        const scaleX = node.offsetWidth ? rect.width / node.offsetWidth : 1
        const scaleY = node.offsetHeight ? rect.height / node.offsetHeight : 1
        const left = rect.left + node.clientLeft * scaleX
        const top = rect.top + node.clientTop * scaleY
        if (clipsX) {
          bounds.left = Math.max(bounds.left, left)
          bounds.right = Math.min(
            bounds.right,
            left + (node.clientWidth ? node.clientWidth * scaleX : rect.width),
          )
        }
        if (clipsY) {
          bounds.top = Math.max(bounds.top, top)
          bounds.bottom = Math.min(
            bounds.bottom,
            top + (node.clientHeight ? node.clientHeight * scaleY : rect.height),
          )
        }
      }
    }
    // fixed 祖先脱离普通流，它外层的 overflow 不再裁剪它，继续向上只会误收紧
    // A fixed ancestor leaves the normal flow, so overflows outside it no longer clip it
    if (style.position === 'fixed') break
    node = node.parentElement
  }
  return bounds
}

/**
 * 面板默认向下展开，下方空间不足时向上翻转；翻转判定复用 @ew-color-picker/utils 的浮层几何计算。
 * 可用区域取视口与裁剪祖先的交集，两个方位都放不下时改选空间更大的一侧，
 * 并把可用高度写成 --ew-dropup-max-height，面板据此内部滚动。
 * The panel opens downward and flips up when the space below is short; the flip check reuses
 * the popper geometry from @ew-color-picker/utils. The available area is the viewport intersected
 * with its clipping ancestors; when neither side fits, the roomier side wins and its height is
 * written to --ew-dropup-max-height so the panel scrolls instead of being clipped.
 */
export interface UseDropUpOptions {
  /**
   * 浮层挂载点：返回元素或选择器时 portal 到该节点，并用 fixed 定位跟随触发器；
   * 返回 false / undefined 保持就地定位。
   * Where the panel mounts: an element or selector portals it there and follows the trigger
   * with fixed positioning; false / undefined keeps it in place.
   */
  appendTo?: () => HTMLElement | string | false | undefined
  /** 浮层元素；portal 后它已不在 rootEl 内，需要调用方传进来 / Panel element; portalling moves it out of rootEl */
  panel?: () => HTMLElement | null | undefined
  /** 触发器元素，默认取 rootEl / Trigger element, defaults to rootEl */
  anchor?: () => HTMLElement | null | undefined
}

export interface UseDropUpReturn {
  /** 把根元素注册给 hook，用于取触发器几何 / Register the root element used for the anchor geometry */
  setRootEl: (el: HTMLDivElement) => void
  /** 当前是否向上展开 / Whether the panel currently flips up */
  dropUp: Accessor<boolean>
  /** 当前方位可用的最大高度（已扣除间距，并受裁剪祖先限制） / Available height on the chosen side, with the gap and clipping ancestors applied */
  maxHeight: Accessor<number | undefined>
  /** 是否已 portal 到 appendTo 容器 / Whether the panel lives in the appendTo target */
  teleported: Accessor<boolean>
  /** portal 时面板的 fixed 定位样式 / Fixed positioning styles for the portalled panel */
  panelStyle: Accessor<JSX.CSSProperties>
  /** 解析后的挂载节点，交给 Portal 的 mount / Resolved mount target for Portal */
  mountTarget: Accessor<HTMLElement | undefined>
}

export const useDropUp = (
  open: () => boolean,
  panelSelector: string,
  align: () => 'start' | 'end',
  gap: number = PANEL_GAP,
  options: UseDropUpOptions = {},
): UseDropUpReturn => {
  let rootEl: HTMLDivElement | undefined
  const [dropUp, setDropUp] = createSignal(false)
  const [maxHeight, setMaxHeight] = createSignal<number | undefined>()
  const [panelStyle, setPanelStyle] = createSignal<JSX.CSSProperties>({})
  const [teleported, setTeleported] = createSignal(false)
  const [mountTarget, setMountTarget] = createSignal<HTMLElement | undefined>()

  const resolveMount = (): HTMLElement | undefined => {
    const value = options.appendTo?.()
    // 复用 src/utils/dom 的解析：元素 / 选择器 / 访问器，SSR、非法选择器与未命中都已在那边兜底
    // Reuse src/utils/dom: element / selector / accessor, with SSR, invalid selectors and misses
    // already handled there
    return value ? resolveElement(value) : undefined
  }

  // 传送前记下原插入位置，appendTo 改回 false 时按原位插回去
  // Remember where the panel sat before portalling so switching appendTo back to false restores it
  let home: { parent: Node; next: ChildNode | null } | undefined

  const movePanel = (panel: HTMLElement, target: HTMLElement | undefined) => {
    if (target) {
      if (panel.parentElement === target) return
      home ??= { parent: panel.parentElement ?? document.body, next: panel.nextSibling }
      target.appendChild(panel)
      return
    }
    if (!home) return
    // 原父节点可能已经卸载，插不回去就放弃
    // The original parent may already be detached; skip restoring in that case
    if (home.parent.isConnected && panel.parentElement !== home.parent) {
      home.parent.insertBefore(panel, home.next)
    }
    home = undefined
  }

  const measure = () => {
    const anchorEl = options.anchor?.() ?? rootEl
    const panel = options.panel?.() ?? rootEl?.querySelector<HTMLElement>(panelSelector)
    if (!anchorEl || !panel) return

    const target = resolveMount()
    const portalled = !!target
    setTeleported(portalled)
    setMountTarget(target)

    const anchor = anchorEl.getBoundingClientRect()
    const viewport = getViewportBounds()
    // portal 后浮层脱离裁剪祖先，直接用视口；就地定位仍按硬裁剪祖先收紧
    // A portalled panel leaves its clipping ancestors behind, so only the viewport applies
    const clipped = portalled ? viewport : getClipBounds(anchorEl, viewport)
    // 硬裁剪后两侧都只剩一点点时（Modal 里只放一个 DatePicker 就只剩 12px），收紧反而让
    // 面板小到点不动：退回按视口算，允许面板溢出容器，内容仍然可见可滚。
    // When hard clipping leaves a sliver on both sides — a DatePicker alone inside a Modal gets
    // about 12px — tightening makes the panel unusable. Fall back to the viewport so the panel
    // may overflow its container but stays visible and scrollable.
    const roomAbove = anchor.top - clipped.top - gap
    const roomBelow = clipped.bottom - anchor.bottom - gap
    const bounds = Math.max(roomAbove, roomBelow) >= MIN_PANEL_SPACE ? clipped : viewport
    const size = { width: panel.offsetWidth, height: panel.offsetHeight }
    const placement = resolvePlacement(
      `bottom-${align()}`,
      anchor,
      size,
      bounds,
      [`top-${align()}`],
      gap,
    )
    // 两侧可用空间都先扣除间距 / Both sides subtract the gap before comparison
    const spaceBelow = bounds.bottom - anchor.bottom - gap
    const spaceAbove = anchor.top - bounds.top - gap
    const preferred = placement.startsWith('top')
    const fitsPreferred = preferred ? size.height <= spaceAbove : size.height <= spaceBelow
    // 首选方位放得下就沿用；否则选空间更大的一侧 / Keep the preferred side when it fits, otherwise take the roomier one
    const next = fitsPreferred ? preferred : spaceAbove > spaceBelow
    const available = Math.max(0, next ? spaceAbove : spaceBelow)
    setDropUp(next)
    setMaxHeight(available)

    if (portalled) {
      // 挂到挂载点后用 fixed 贴触发器，左右按 align 对齐并夹进视口
      // Portalled panels are fixed to the trigger, aligned by `align` and clamped into the viewport
      const height = Math.min(size.height, available)
      const rawTop = next ? anchor.top - gap - height : anchor.bottom + gap
      const rawLeft = align() === 'end' ? anchor.right - size.width : anchor.left
      const left = Math.max(
        POPPER_PADDING,
        Math.min(rawLeft, viewport.right - POPPER_PADDING - size.width),
      )
      const top = Math.max(
        POPPER_PADDING,
        Math.min(rawTop, viewport.bottom - POPPER_PADDING - height),
      )
      setPanelStyle({
        position: 'fixed',
        top: `${Math.round(top)}px`,
        left: `${Math.round(left)}px`,
        'max-height': `${available}px`,
      })
      return
    }

    setPanelStyle({})
    // 根元素在缩放祖先内时，CSS px 与视口 px 不是同一单位，写回前换算回局部单位
    // Inside a scaled ancestor, CSS px and viewport px differ, so convert back to local units
    const scaleY = rootEl?.offsetHeight ? anchor.height / rootEl.offsetHeight : 1
    const local = scaleY > 0 ? Math.round(available / scaleY) : available
    rootEl?.style.setProperty('--ew-dropup-max-height', `${local}px`)
  }

  createEffect(() => {
    if (!open()) {
      setDropUp(false)
      setMaxHeight(undefined)
      setPanelStyle({})
      rootEl?.style.removeProperty('--ew-dropup-max-height')
      return
    }
    const frame = requestAnimationFrame(measure)
    // 挂载点同步解析：面板首次渲染就要挂到正确容器，否则会先渲染在触发器里再被搬走
    // Resolve the mount target synchronously so the first render already lands in the right
    // container instead of being moved right after
    const target = resolveMount()
    setTeleported(!!target)
    setMountTarget(target)
    // 传送与归位都走 movePanel，避免只搬不还
    // Portalling and restoring both go through movePanel so a panel is never left behind
    const panel = options.panel?.() ?? rootEl?.querySelector<HTMLElement>(panelSelector)
    if (panel) movePanel(panel, target)
    // 滚动或视口变化后重新测量：portal 后是 fixed 定位，必须跟着触发器走
    // Re-measure on scroll and resize; a portalled panel is fixed, so it has to follow the trigger
    window.addEventListener('scroll', measure, true)
    window.addEventListener('resize', measure)
    onCleanup(() => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', measure, true)
      window.removeEventListener('resize', measure)
    })
  })

  // 在 hook 顶层注册：只在组件销毁时执行，不会被 effect 重跑触发
  // Registered at hook scope so it only runs on disposal, never on an effect re-run
  onCleanup(() => {
    const panel = options.panel?.() ?? rootEl?.querySelector<HTMLElement>(panelSelector)
    // 传送到外部的面板不会随组件根节点一起卸载，需要显式摘掉，否则会留在 body 上
    // A portalled panel does not unmount with the component root, so detach it explicitly
    if (panel?.parentElement && panel.parentElement !== rootEl) panel.remove()
  })

  return {
    setRootEl: (el: HTMLDivElement) => {
      rootEl = el
    },
    dropUp,
    maxHeight,
    teleported,
    panelStyle,
    mountTarget,
  }
}