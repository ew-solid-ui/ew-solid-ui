import { createEffect, onCleanup, onMount, type Accessor } from 'solid-js'
import { off, on } from '@ew-color-picker/utils'

export interface UseModalOptions {
  open: Accessor<boolean>
  onClose: () => void
  /** Esc 关闭，默认 true */
  closeOnEsc?: boolean
  /** 点击遮罩关闭，默认 true */
  closeOnMask?: boolean
  /** 打开时锁定 body 滚动，默认 true */
  lockScroll?: boolean
}

export interface ModalOverlayProps {
  onPointerDown: (event: PointerEvent) => void
  onClick: (event: MouseEvent) => void
  /** 弹层 token：传送到外部的浮层据此找回所属层的层级与焦点环 / Layer token, so popovers portalled out of the layer can rejoin its stacking level and focus loop */
  'data-ew-layer': string
}

/**
 * 弹层容器上的 token 属性。浮层挂到 body 后已不在弹层 DOM 里，只能靠 token 找回所属层；
 * 层级取该 token 所在元素的 z-index，焦点环由 useModal 负责拼接。
 * Token attribute on the layer container. A panel portalled to body is no longer inside the layer
 * DOM, so the token is how it finds its layer again; the stacking level comes from that element's
 * z-index and useModal splices the panel back into the focus loop.
 */
export const LAYER_ATTRIBUTE = 'data-ew-layer'

/** 传送到外部的浮层登记所属弹层用的属性 / Attribute a portalled popover uses to register its owning layer */
export const PORTAL_LAYER_ATTRIBUTE = 'data-ew-portal-of'

/** 弹层 token 的自增序号：Symbol 版 id 只服务内部层级栈，写进 DOM 属性要字符串 / Sequence for layer tokens; the Symbol id only serves the internal stack, DOM attributes need a string */
let layerSequence = 0

/** 属于某个弹层、但已传送到外部的浮层 / Popovers portalled out of a layer while still owned by it */
const portalledPanels = (token: string) =>
  Array.from(document.querySelectorAll<HTMLElement>(`[${PORTAL_LAYER_ATTRIBUTE}="${token}"]`))

export interface ModalDialogProps {
  ref: (el: HTMLElement) => void
  role: 'dialog'
  'aria-modal': 'true'
  tabindex: number
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

/**
 * 弹层层级栈：后打开的弹层在栈顶，只有栈顶响应 Esc 与 Tab 循环，
 * 避免抽屉与确认框同时关闭。
 * Modal layer stack: the last opened layer sits on top; only the top layer reacts to Esc and traps Tab,
 * so a drawer and a confirm dialog never close together.
 */
const layerStack: symbol[] = []

const pushLayer = (id: symbol) => {
  layerStack.push(id)
}

const popLayer = (id: symbol) => {
  const index = layerStack.lastIndexOf(id)
  if (index !== -1) layerStack.splice(index, 1)
}

const isTopLayer = (id: symbol) => layerStack[layerStack.length - 1] === id

/**
 * 同一事件只消费一次：关闭最上层会同步出栈，下一个监听器里它就成了栈顶，
 * 不标记事件会让一次 Esc 连关两层。
 * Consume each event once: closing the top layer pops it synchronously, so the next listener
 * would already see itself on top and one Escape would close two layers.
 */
let handledEscape: Event | null = null

/** 可聚焦元素，跳过隐藏祖先（如 keepAlive 隐藏面板）与隐藏输入 / Focusable elements, skipping hidden ancestors (e.g. keepAlive panels) and hidden inputs */
const focusableIn = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    el => !el.closest('[hidden]'),
  )

export interface UseModalReturn {
  getOverlayProps: () => ModalOverlayProps
  getDialogProps: () => ModalDialogProps
}

/**
 * 弹窗行为：Esc 关闭、点击遮罩关闭、锁定滚动、打开时聚焦、关闭后还原焦点。
 * 只返回 props，不渲染任何 DOM。
 */
export function useModal(options: UseModalOptions): UseModalReturn {
  let dialogEl: HTMLElement | undefined
  const layerId = Symbol('ew-modal-layer')
  const layerToken = `ew-layer-${++layerSequence}`

  /**
   * 遮罩关闭要求「按下起点也在遮罩上」：在弹窗里按下、拖到遮罩上松开时，
   * 浏览器会把 click 派发到两者共同祖先（即遮罩），只看 click 的 target 会误关弹窗。
   * Mask close requires the pointerdown to start on the mask too: when a drag begins inside
   * the dialog and ends on the mask, the browser dispatches click on the common ancestor
   * (the mask), so checking the click target alone would close the dialog by mistake.
   */
  let maskPointerDown = false

  const closeOnEsc = () => options.closeOnEsc !== false
  const closeOnMask = () => options.closeOnMask !== false
  const lockScroll = () => options.lockScroll !== false

  onMount(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!options.open() || !isTopLayer(layerId)) return
      if (event.key === 'Escape') {
        if (handledEscape === event || !closeOnEsc()) return
        handledEscape = event
        options.onClose()
        return
      }
      if (event.key !== 'Tab' || !dialogEl) return
      const panels = portalledPanels(layerToken)
      const nodes = focusableIn(dialogEl)
      // 传送到 body 的面板不在弹窗 DOM 里，按打开顺序接在弹窗控件之后：否则 Tab 走到面板时
      // 会被判定成焦点跑到外面，直接被弹回弹窗开头。
      // Portalled panels are not part of the dialog DOM, so they are appended after the dialog's
      // own controls; otherwise tabbing into a panel counts as focus escaping and snaps back.
      panels.forEach(panel => nodes.push(...focusableIn(panel)))
      if (nodes.length === 0) {
        event.preventDefault()
        dialogEl.focus()
        return
      }
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      const active = document.activeElement
      const inside = dialogEl.contains(active) || panels.some(panel => panel.contains(active))
      const outside = !inside
      if (event.shiftKey && (active === first || outside)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (active === last || outside)) {
        event.preventDefault()
        first.focus()
      }
    }
    on(document, 'keydown', onKeyDown as EventListener)
    onCleanup(() => off(document, 'keydown', onKeyDown as EventListener))
  })

  createEffect(() => {
    if (!options.open()) return
    maskPointerDown = false
    pushLayer(layerId)
    const body = document.body
    const previousOverflow = body.style.overflow
    const previousFocus = document.activeElement as HTMLElement | null

    if (lockScroll()) body.style.overflow = 'hidden'
    queueMicrotask(() => {
      const target = (dialogEl && focusableIn(dialogEl)[0]) ?? dialogEl
      target?.focus()
    })

    onCleanup(() => {
      popLayer(layerId)
      if (lockScroll()) body.style.overflow = previousOverflow
      previousFocus?.focus?.()
    })
  })

  const getOverlayProps = (): ModalOverlayProps => ({
    'data-ew-layer': layerToken,
    onPointerDown: (event: PointerEvent) => {
      maskPointerDown = event.target === event.currentTarget
    },
    onClick: (event: MouseEvent) => {
      if (event.target !== event.currentTarget) return
      const startedOnMask = maskPointerDown
      maskPointerDown = false
      if (!startedOnMask || !closeOnMask()) return
      options.onClose()
    },
  })

  const getDialogProps = (): ModalDialogProps => ({
    ref: (el: HTMLElement) => {
      dialogEl = el
    },
    role: 'dialog',
    'aria-modal': 'true',
    tabindex: -1,
  })

  return { getOverlayProps, getDialogProps }
}
