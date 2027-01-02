import { createEffect, createSignal, onCleanup, type Accessor, type JSX } from 'solid-js'
import {
  POPPER_PADDING,
  getViewportBounds,
  resolvePlacement,
  type PopperAnchorRect,
  type PopperBounds,
} from '@ew-color-picker/utils'
import { resolveElement } from '../utils/dom'
import { LAYER_ATTRIBUTE, PORTAL_LAYER_ATTRIBUTE } from './useModal'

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

/** 会重置 fixed 后代定位的 contain 取值 / `contain` values that make the element a fixed containing block */
const CONTAINING_CONTAIN = /paint|layout|strict|content/

/** 提前声明就会重置 fixed 后代定位的 will-change 取值 / `will-change` hints that already make a fixed containing block */
const CONTAINING_WILL_CHANGE = /transform|filter|perspective/

/** 视口坐标换算到 fixed 包含块局部坐标的系数 / Viewport-to-local conversion for a fixed containing block */
interface LocalFrame {
  x: number
  y: number
  scaleX: number
  scaleY: number
}

const IDENTITY_FRAME: LocalFrame = { x: 0, y: 0, scaleX: 1, scaleY: 1 }

/**
 * 该元素是否会把 fixed 后代重新定位到自己身上。
 * transform / filter / perspective / contain 都会建立包含块，`will-change` 提前声明时同样生效。
 * Whether the element repositions fixed descendants against itself. transform / filter /
 * perspective / contain all create a containing block, and so does an early `will-change` hint.
 */
const createsFixedContaining = (style: CSSStyleDeclaration) => {
  const set = (value: string | undefined) => Boolean(value) && value !== 'none'
  return (
    set(style.transform) ||
    set(style.filter) ||
    set(style.perspective) ||
    set(style.backdropFilter) ||
    CONTAINING_CONTAIN.test(style.contain ?? '') ||
    CONTAINING_WILL_CHANGE.test(style.willChange ?? '')
  )
}

/**
 * 最近的 fixed 包含块。视口坐标写进这类容器里会整体偏移（面板固定偏出触发器一个容器原点），
 * 默认的 document.body 不带这些属性，不会触发。
 * The nearest fixed containing block. Writing viewport coords inside such a container shifts the
 * panel by the container's own origin; the default document.body has none of these properties, so
 * the default mounting path is unaffected.
 */
const findFixedContainer = (target: HTMLElement | undefined): HTMLElement | undefined => {
  let node: HTMLElement | null = target ?? null
  while (node && node !== document.documentElement) {
    if (createsFixedContaining(getComputedStyle(node))) return node
    node = node.parentElement
  }
  return undefined
}

const getLocalFrame = (container: HTMLElement | undefined): LocalFrame => {
  if (!container) return IDENTITY_FRAME
  const box = container.getBoundingClientRect()
  return {
    // fixed 后代的包含块是这个容器的内边距框，原点要跳过边框，否则有 border 时会偏一个边框宽
    // The containing block of a fixed descendant is this element's padding box, so the origin has
    // to skip the border or a bordered container shifts the panel by one border width
    x: box.left + container.clientLeft,
    y: box.top + container.clientTop,
    // 缩放祖先里 rect 与 offset* 的比例就是缩放倍数；没有布局信息时按 1 处理
    // With a scaled ancestor the rect / offset* ratio is the scale factor; assume 1 without layout
    scaleX: container.offsetWidth ? box.width / container.offsetWidth : 1,
    scaleY: container.offsetHeight ? box.height / container.offsetHeight : 1,
  }
}

/** 把视口矩形换算到包含块坐标系 / Convert a viewport rect into the containing block space */
const toLocalRect = (rect: PopperAnchorRect, frame: LocalFrame): PopperAnchorRect => ({
  top: (rect.top - frame.y) / frame.scaleY,
  bottom: (rect.bottom - frame.y) / frame.scaleY,
  left: (rect.left - frame.x) / frame.scaleX,
  right: (rect.right - frame.x) / frame.scaleX,
  width: rect.width / frame.scaleX,
  height: rect.height / frame.scaleY,
})

/** 边界跟着换算，否则换算后的锚点会被视口边界夹错位置 / Bounds need the same conversion, or the converted anchor gets clamped wrongly */
const toLocalBounds = (bounds: PopperBounds, frame: LocalFrame): PopperBounds => ({
  top: (bounds.top - frame.y) / frame.scaleY,
  bottom: (bounds.bottom - frame.y) / frame.scaleY,
  left: (bounds.left - frame.x) / frame.scaleX,
  right: (bounds.right - frame.x) / frame.scaleX,
})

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
  /**
   * 面板宽度对齐触发器：`width` 直接写宽（Mentions / AutoComplete 这类整行面板），
   * `min-width` 只保底（TreeSelect 的面板允许比触发器宽）。取值已换算到面板所在坐标系，
   * 带缩放的祖先里不会偏大。
   * Match the panel width to the trigger: `width` sets it outright for full-row panels such as
   * Mentions / AutoComplete, `min-width` only floors it for TreeSelect. The value is converted into
   * the panel's coordinate space, so a scaled ancestor does not inflate it.
   */
  matchWidth?: 'width' | 'min-width'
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

  /**
   * 把面板登记到所属弹层，或搬回弹层内时解绑，并把该层元素返回给层级计算。
   * 面板挂到弹层外面后就脱离了弹层 DOM，useModal 的焦点环只能靠这个属性找回来。
   * Registers the panel against its owning layer, or detaches it once it is back inside, and
   * returns that layer for the stacking level. A portalled panel leaves the layer DOM, and this
   * attribute is the only way useModal's focus loop can find it again.
   */
  const bindLayer = (panel: HTMLElement, portalled: boolean) => {
    const layer = portalled
      ? (options.anchor?.() ?? rootEl)?.closest<HTMLElement>(`[${LAYER_ATTRIBUTE}]`)
      : undefined
    const token = layer?.getAttribute(LAYER_ATTRIBUTE)
    if (token) panel.setAttribute(PORTAL_LAYER_ATTRIBUTE, token)
    else panel.removeAttribute(PORTAL_LAYER_ATTRIBUTE)
    return layer
  }

  const measure = () => {
    const anchorEl = options.anchor?.() ?? rootEl
    const panel = options.panel?.() ?? rootEl?.querySelector<HTMLElement>(panelSelector)
    if (!anchorEl || !panel) return

    const target = resolveMount()
    const portalled = !!target
    setTeleported(portalled)
    setMountTarget(target)

    const anchorRect = anchorEl.getBoundingClientRect()
    const viewport = getViewportBounds()
    // 挂到带 transform / filter / contain 的容器时，fixed 坐标相对该容器，几何先换算到它的坐标系
    // Inside a container with transform / filter / contain, fixed coords are relative to it, so
    // the geometry is converted into that element's space first
    const frame = portalled ? getLocalFrame(findFixedContainer(target)) : IDENTITY_FRAME
    const anchor = toLocalRect(anchorRect, frame)
    const view = toLocalBounds(viewport, frame)
    // portal 后浮层脱离裁剪祖先，直接用视口；就地定位仍按硬裁剪祖先收紧
    // A portalled panel leaves its clipping ancestors behind, so only the viewport applies
    const clipped = portalled ? view : getClipBounds(anchorEl, viewport)
    // 硬裁剪后两侧都只剩一点点时（Modal 里只放一个 DatePicker 就只剩 12px），收紧反而让
    // 面板小到点不动：退回按视口算，允许面板溢出容器，内容仍然可见可滚。
    // When hard clipping leaves a sliver on both sides — a DatePicker alone inside a Modal gets
    // about 12px — tightening makes the panel unusable. Fall back to the viewport so the panel
    // may overflow its container but stays visible and scrollable.
    const roomAbove = anchor.top - clipped.top - gap
    const roomBelow = clipped.bottom - anchor.bottom - gap
    const bounds = Math.max(roomAbove, roomBelow) >= MIN_PANEL_SPACE ? clipped : view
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
      // 挂到挂载点后用 fixed 贴触发器，左右按 align 对齐并夹进可用区域
      // Portalled panels are fixed to the trigger, aligned by `align` and clamped into the bounds
      const height = Math.min(size.height, available)
      const rawTop = next ? anchor.top - gap - height : anchor.bottom + gap
      const rawLeft = align() === 'end' ? anchor.right - size.width : anchor.left
      const left = Math.max(
        view.left + POPPER_PADDING,
        Math.min(rawLeft, view.right - POPPER_PADDING - size.width),
      )
      const top = Math.max(
        view.top + POPPER_PADDING,
        Math.min(rawTop, view.bottom - POPPER_PADDING - height),
      )
      // 面板已经搬到弹层 DOM 外面：层级取所在弹层的 z-index + 1，
      // 否则 popover 级（900）会被遮罩（1000）盖住。
      // The panel now lives outside the layer DOM: lift it one level above that layer's z-index,
      // otherwise the popover level (900) is buried behind the mask (1000).
      const layer = bindLayer(panel, true)
      const layerZ = layer ? Number.parseInt(getComputedStyle(layer).zIndex, 10) : Number.NaN
      // 宽度按触发器可见宽度写：anchor 已换算到包含块坐标系，缩放祖先里不会偏大
      // The width comes from the trigger's visible width; `anchor` is already in the containing
      // block's space, so a scaled ancestor no longer inflates it
      const width = `${Math.round(anchor.width)}px`
      const widthStyle =
        options.matchWidth === 'width'
          ? { width }
          : options.matchWidth === 'min-width'
            ? { 'min-width': width }
            : {}
      setPanelStyle({
        position: 'fixed',
        top: `${Math.round(top)}px`,
        left: `${Math.round(left)}px`,
        'max-height': `${available}px`,
        ...widthStyle,
        ...(Number.isNaN(layerZ) ? {} : { 'z-index': `${layerZ + 1}` }),
      })
      return
    }

    // 回到就地定位后，面板重新属于弹层 DOM，不能再让 useModal 重复收集一遍
    // Back in place the panel is part of the layer DOM again, so useModal must not collect it twice
    bindLayer(panel, false)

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
    const anchorEl = options.anchor?.() ?? rootEl
    if (panel) {
      movePanel(panel, target)
      // 登记要跟着搬运同步做：焦点环在 keydown 里按属性查找，等到下一帧会有几帧找不到面板
      // Bind together with the move: the focus loop looks the attribute up on keydown, so waiting
      // for the next frame would miss the panel for a few frames
      bindLayer(panel, !!target)
    }
    // 滚动或视口变化后重新测量：portal 后是 fixed 定位，必须跟着触发器走
    // Re-measure on scroll and resize; a portalled panel is fixed, so it has to follow the trigger
    window.addEventListener('scroll', measure, true)
    window.addEventListener('resize', measure)
    // 面板自身高度（Cascader 多展开一列、候选被过滤后条目变少）与触发器宽度（容器变化、输入区自动增高）
    // 都会变，fixed 坐标与宽度不会自己跟着走；两个元素一起观察，它只在尺寸真的变化时回调，
    // 写入同样的值不会形成循环
    // Both the panel height (one more Cascader column, fewer filtered options) and the trigger box
    // (container resize, growing input) change on their own, while fixed coordinates and width do not
    // follow; observe both. It only fires on real size changes, so writing the same values cannot loop.
    const observer =
      typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure)
    if (panel) observer?.observe(panel)
    if (anchorEl) observer?.observe(anchorEl)
    onCleanup(() => {
      cancelAnimationFrame(frame)
      observer?.disconnect()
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