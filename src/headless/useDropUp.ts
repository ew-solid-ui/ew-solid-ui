import { createEffect, createSignal, type Accessor } from 'solid-js'
import { getViewportBounds, resolvePlacement, type PopperBounds } from '@ew-color-picker/utils'

/** 面板与触发器的间距，与 CSS 的偏移保持一致 / Panel gap, kept in sync with the CSS offset */
const PANEL_GAP = 6

/** 会裁掉后代绘制的 overflow 取值 / Overflow values that clip descendant painting */
const CLIPPING_OVERFLOW = new Set(['hidden', 'clip', 'scroll', 'auto'])

/**
 * 视口与所有裁剪祖先的交集。
 * 祖先 overflow 不是 visible 时会裁掉绝对定位的后代，只看视口会把面板算到看不见的区域，
 * 表现为「放进 Card / Modal / 表格滚动区后翻错方向或高度超出被截断」。
 * The intersection of the viewport and every clipping ancestor. A non-visible overflow clips
 * absolutely positioned descendants, so the viewport alone places the panel where it cannot be
 * seen — the "wrong direction or clipped panel inside a Card / Modal / scroll container" symptom.
 */
const getClipBounds = (origin: HTMLElement | undefined): PopperBounds => {
  const bounds = getViewportBounds()
  let node = origin?.parentElement
  while (node && node !== document.documentElement) {
    const style = getComputedStyle(node)
    const rect = node.getBoundingClientRect()
    // 两个方向分别判断：只有单轴裁剪时仅收紧那个轴 / Check each axis so a single-axis clip only tightens that axis
    if (CLIPPING_OVERFLOW.has(style.overflowX)) {
      bounds.left = Math.max(bounds.left, rect.left)
      bounds.right = Math.min(bounds.right, rect.right)
    }
    if (CLIPPING_OVERFLOW.has(style.overflowY)) {
      bounds.top = Math.max(bounds.top, rect.top)
      bounds.bottom = Math.min(bounds.bottom, rect.bottom)
    }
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
export interface UseDropUpReturn {
  /** 把根元素注册给 hook，用于取触发器几何 / Register the root element used for the anchor geometry */
  setRootEl: (el: HTMLDivElement) => void
  /** 当前是否向上展开 / Whether the panel currently flips up */
  dropUp: Accessor<boolean>
  /** 当前方位可用的最大高度（已扣除间距，并受裁剪祖先限制） / Available height on the chosen side, with the gap and clipping ancestors applied */
  maxHeight: Accessor<number | undefined>
}

export const useDropUp = (
  open: () => boolean,
  panelSelector: string,
  align: () => 'start' | 'end',
  gap: number = PANEL_GAP,
): UseDropUpReturn => {
  let rootEl: HTMLDivElement | undefined
  const [dropUp, setDropUp] = createSignal(false)
  const [maxHeight, setMaxHeight] = createSignal<number | undefined>()

  createEffect(() => {
    if (!open()) {
      setDropUp(false)
      setMaxHeight(undefined)
      rootEl?.style.removeProperty('--ew-dropup-max-height')
      return
    }
    requestAnimationFrame(() => {
      const panel = rootEl?.querySelector<HTMLElement>(panelSelector)
      if (!rootEl || !panel) return
      const anchor = rootEl.getBoundingClientRect()
      const bounds = getClipBounds(rootEl)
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
      setDropUp(next)
      const available = Math.max(0, next ? spaceAbove : spaceBelow)
      setMaxHeight(available)
      rootEl.style.setProperty('--ew-dropup-max-height', `${available}px`)
    })
  })

  return {
    setRootEl: (el: HTMLDivElement) => {
      rootEl = el
    },
    dropUp,
    /** 当前方位可用的最大高度（已扣除间距） / Available height on the chosen side (gap already subtracted) */
    maxHeight,
  }
}