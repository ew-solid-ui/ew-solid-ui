import { isBrowser } from '@ew-color-picker/utils'
import { Show, createSignal, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { FloatButton } from '../float-button'
import { Icon } from '../icon'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { bindScroll, resolveElement, scrollTo } from '../../utils/dom'

export interface BackTopProps {
  /** 滚动超过该距离后显示，默认 400 / Shows up after scrolling past this distance, defaults to 400 */
  visibilityHeight?: number
  bottom?: number
  offset?: number
  /** 平滑滚动，默认 true；同时尊重系统的减少动效设置 / Smooth scrolling, defaults to true; also respects the system reduced-motion setting */
  smooth?: boolean
  /** 滚动容器，默认 window / Scroll container, defaults to window */
  target?: string | HTMLElement | (() => HTMLElement | undefined)
  /**
   * 滚动动画时长（毫秒）。传入后改用逐帧缓动，时长可控；省略则交给原生平滑滚动
   * Scroll animation duration in ms. When set, a frame-based easing runs so the duration is
   * exact; omit it to use the native smooth scroll.
   */
  duration?: number
  /** 滚动结束回调 / Called when the scroll finishes */
  onEnd?: () => void
  onClick?: () => void
  class?: string
  children?: JSX.Element
}

/** 回到顶部：复用 FloatButton，滚动超过阈值后出现 / Back to top: reuses FloatButton and appears once scrolling passes the threshold */
export function BackTop(props: BackTopProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'visibilityHeight',
    'bottom',
    'offset',
    'smooth',
    'target',
    'duration',
    'onEnd',
    'onClick',
    'class',
    'children',
  ])
  const [visible, setVisible] = createSignal(false)

  const currentTop = () => {
    const el = resolveElement(local.target)
    if (el) return el.scrollTop
    return isBrowser ? window.scrollY : 0
  }

  const update = () => setVisible(currentTop() > (local.visibilityHeight ?? 400))

  onMount(() => {
    onCleanup(bindScroll(local.target, update, { resize: false }))
    update()
  })

  const back = () => {
    // 平滑与减少动效的判定统一由 scrollTo 处理 / scrollTo owns the smooth and reduced-motion decision
    scrollTo({
      target: local.target,
      top: 0,
      smooth: local.smooth !== false,
      duration: local.duration,
      onEnd: local.onEnd,
    })
    local.onClick?.()
  }

  return (
    <Show when={visible()}>
      <FloatButton
        type="primary"
        bottom={local.bottom}
        offset={local.offset}
        description={t.backTop.label}
        onClick={back}
        class={cn('ew-back-top', local.class)}
      >
        {local.children ?? <Icon name="arrow-up" />}
      </FloatButton>
    </Show>
  )
}
