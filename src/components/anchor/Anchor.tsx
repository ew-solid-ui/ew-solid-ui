import { For, Show, createSignal, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { cn } from '../../utils/cn'
import { bindScroll, canUseDOM, createFrameScheduler, resolveElement, scrollTo } from '../../utils/dom'

export interface AnchorItem {
  key: string
  title: JSX.Element | string
  /** 目标锚点，例如 '#usage' / Target anchor, e.g. '#usage' */
  href: string
  children?: AnchorItem[]
}

export interface AnchorProps {
  items: AnchorItem[]
  /** 滚动容器，默认 window / Scroll container, defaults to window */
  target?: string | HTMLElement | (() => HTMLElement | undefined)
  /** 高亮判定的顶部偏移 / Top offset used to decide the highlighted item */
  offsetTop?: number
  /**
   * 跳转动画时长（毫秒）。传入后改用逐帧缓动，时长可控；省略则交给原生平滑滚动
   * Jump animation duration in ms. When set, a frame-based easing runs so the duration is exact;
   * omit it to use the native smooth scroll.
   */
  duration?: number
  /** 跳转滚动结束回调 / Called when the jump scroll finishes */
  onEnd?: () => void
  onChange?: (activeKey: string) => void
  /**
   * 链接形态：a（默认，原生锚点）| button（复用 Button 的 link 变体，
   * 适合需要统一按钮交互 / 主题皮肤的场景）
   * Link form: 'a' (default, native anchor) or 'button' (reuses the Button link
   * variant, for scenarios that need unified button interaction / theme skin).
   */
  linkAs?: 'a' | 'button'
  class?: string
}

const idOf = (href: string) => href.replace(/^#/, '')

/** 锚点导航：hover 只做视觉反馈，滚动位置决定高亮 / Anchor navigation: hover is purely visual feedback, scroll position decides the highlight */
export function Anchor(props: AnchorProps) {
  const [local] = splitProps(props, [
    'items',
    'target',
    'offsetTop',
    'duration',
    'onEnd',
    'onChange',
    'linkAs',
    'class',
  ])
  const [active, setActive] = createSignal(local.items[0]?.key ?? '')

  const flat = () => local.items.flatMap(item => [item, ...(item.children ?? [])])

  const update = () => {
    const offset = local.offsetTop ?? 0
    const container = resolveElement(local.target)
    const containerTop = container?.getBoundingClientRect().top ?? 0
    let current = flat()[0]?.key ?? ''
    for (const item of flat()) {
      const el = canUseDOM() ? document.getElementById(idOf(item.href)) : null
      if (!el) continue
      const top = container ? el.getBoundingClientRect().top - containerTop : el.getBoundingClientRect().top
      if (top - offset <= 1) current = item.key
      else break
    }
    if (current && current !== active()) {
      setActive(current)
      local.onChange?.(current)
    }
  }

  const { schedule, cancel } = createFrameScheduler(update)

  onMount(() => {
    // 自定义容器时以容器滚动为准，不再重复监听 window
    // With a custom container, container scrolling is authoritative, so window is not listened to again
    const unbind = bindScroll(local.target, schedule, { listenWindow: false })
    onCleanup(() => {
      unbind()
      cancel()
    })
    update()
  })

  const jump = (event: MouseEvent, item: AnchorItem) => {
    if (!canUseDOM()) return
    const el = document.getElementById(idOf(item.href))
    if (!el) return
    event.preventDefault()
    const offset = local.offsetTop ?? 0
    const container = resolveElement(local.target)
    const top = container
      ? el.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop - offset
      : el.getBoundingClientRect().top + window.scrollY - offset
    scrollTo({ target: container, top, duration: local.duration, onEnd: local.onEnd })
  }

  const linkClass = (item: AnchorItem) =>
    cn(
      'ew-anchor__link',
      item.key === active() && 'ew-anchor__link--active',
      local.linkAs === 'button' && 'ew-anchor__link--button',
    )

  const renderItem = (item: AnchorItem) => (
    <li class="ew-anchor__item">
      <Show
        when={local.linkAs === 'button'}
        fallback={
          <a href={item.href} class={linkClass(item)} onClick={event => jump(event, item)}>
            {item.title}
          </a>
        }
      >
        <Button
          href={item.href}
          variant="link"
          class={linkClass(item)}
          onClick={event => jump(event, item)}
        >
          {item.title}
        </Button>
      </Show>
      <Show when={item.children}>
        <ul class="ew-anchor__list ew-anchor__list--nested">
          <For each={item.children}>{child => renderItem(child)}</For>
        </ul>
      </Show>
    </li>
  )

  return (
    <nav class={cn('ew-anchor', local.class)}>
      <ul class="ew-anchor__list">
        <For each={local.items}>{item => renderItem(item)}</For>
      </ul>
    </nav>
  )
}
