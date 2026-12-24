import {
  For,
  Show,
  batch,
  createEffect,
  createSignal,
  onCleanup,
  onMount,
  splitProps,
  type JSX,
} from 'solid-js'
import { Button } from '../button'
import { Icon } from '../icon'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { prefersReducedMotion } from '../../utils/dom'
import { clamp } from '../../utils/number'

export type CarouselEffect = 'slide' | 'fade' | 'blinds' | '3d'

export interface CarouselProps {
  items: JSX.Element[]
  /** 切换效果：滑动 / 渐隐 / 百叶窗 / 3D，默认 slide / Transition effect: slide, fade, blinds or 3D; defaults to slide */
  effect?: CarouselEffect
  /** 无缝循环，默认 false / Seamless looping, defaults to false */
  loop?: boolean
  /** 切换动画时长（毫秒），默认 450 / Transition duration in milliseconds, defaults to 450 */
  duration?: number
  autoplay?: boolean
  /** 自动播放间隔（毫秒），默认 4000 / Autoplay interval in milliseconds, defaults to 4000 */
  interval?: number
  initialIndex?: number
  dotPosition?: 'bottom' | 'top' | 'left' | 'right'
  arrows?: boolean
  onChange?: (index: number) => void
  class?: string
}

const BLINDS = 8

const clampIndex = (value: number, count: number) =>
  count === 0 ? 0 : clamp(value, 0, count - 1)

const mod = (value: number, count: number) => ((value % count) + count) % count

/** 轮播：支持滑动、渐隐、百叶窗、3D 四种效果，loop 开启后首尾无缝衔接 / Carousel with slide, fade, blinds and 3D effects; seamless wrap-around when loop is on */
export function Carousel(props: CarouselProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'items',
    'effect',
    'loop',
    'duration',
    'autoplay',
    'interval',
    'initialIndex',
    'dotPosition',
    'arrows',
    'onChange',
    'class',
  ])

  const effect = () => local.effect ?? 'slide'
  const loop = () => local.loop ?? false
  const duration = () => local.duration ?? 450
  const count = () => local.items.length

  const [active, setActive] = createSignal(clampIndex(local.initialIndex ?? 0, count()))
  const [hovered, setHovered] = createSignal(false)
  const [drag, setDrag] = createSignal(0)
  const [dragging, setDragging] = createSignal(false)
  /** 上一次导航的方向：1 向后翻，-1 向前翻，用于偶数项时确定首尾方向 / Direction of the last navigation: 1 forward, -1 backward; used with an even item count to decide the wrap side */
  const [direction, setDirection] = createSignal(1)
  /** 正在离场的索引：只有离场页与目标页参与过渡，其余页瞬间就位避免横穿 / Index of the leaving slide: only it and the target slide transition, the rest snap into place to avoid crossing over */
  const [leaving, setLeaving] = createSignal<number | null>(null)
  const slideEls: (HTMLDivElement | undefined)[] = []

  /** 相对当前页的环形距离：-1 上一页、0 当前、1 下一页 / Circular distance from the active slide: -1 previous, 0 current, 1 next */
  const deltaOf = (index: number) => {
    const total = count()
    if (total <= 1) return 0
    if (!loop()) return index - active()
    let value = index - active()
    if (value > total / 2) value -= total
    if (value < -total / 2) value += total
    // 偶数项时「正对面」的页左右皆可：离场页退向后方，其余页保持在入场侧 / With an even count the opposite slide can go either way: the leaving slide retreats backward while the others stay on the entering side
    if (total % 2 === 0 && Math.abs(value) === total / 2) {
      const side = index === leaving() ? -direction() : direction()
      value = side * (total / 2)
    }
    return value
  }

  let settleTimer: ReturnType<typeof setTimeout> | undefined

  const goTo = (index: number) => {
    const total = count()
    if (total === 0) return
    const target = loop() ? mod(index, total) : clampIndex(index, total)
    setDrag(0)
    if (target === active()) return

    let step = target - active()
    if (loop()) {
      if (step > total / 2) step -= total
      if (step < -total / 2) step += total
      if (step === 0) step = total / 2
    }

    const from = active()
    clearTimeout(settleTimer)
    batch(() => {
      setDirection(step >= 0 ? 1 : -1)
      setLeaving(from)
      setActive(target)
    })
    // 过渡结束后撤掉离场标记：n=2 时离场页在屏外瞬间换到入场侧，为下一次翻页做准备 / Clear the leaving flag after the transition: with n=2 the leaving slide jumps to the entering side off-screen, ready for the next move
    settleTimer = setTimeout(() => setLeaving(null), duration())
    local.onChange?.(target)
  }

  const next = () => goTo(active() + 1)
  const prev = () => goTo(active() - 1)

  onCleanup(() => clearTimeout(settleTimer))

  // 列表变化后把索引收敛到合法范围 / Clamp the index into the valid range when the list changes
  createEffect(() => {
    const total = count()
    if (total > 0 && active() > total - 1) setActive(total - 1)
  })

  // 自动播放：未开启 loop 时到最后一页停止 / Autoplay: stops at the last slide when loop is off
  createEffect(() => {
    if (!local.autoplay) return
    const timer = window.setInterval(() => {
      if (hovered() || dragging() || count() < 2) return
      if (!loop() && active() >= count() - 1) return
      goTo(active() + 1)
    }, local.interval ?? 4000)
    onCleanup(() => window.clearInterval(timer))
  })

  /* ---------------- 百叶窗：逐条揭开当前页 / Blinds: reveal the current slide strip by strip ---------------- */

  const blindsFrames = () => {
    const frames: Keyframe[] = []
    const steps = 20
    const stagger = 0.6
    for (let step = 0; step <= steps; step += 1) {
      const progress = step / steps
      const points: string[] = []
      for (let index = 0; index < BLINDS; index += 1) {
        const left = (index / BLINDS) * 100
        const right = ((index + 1) / BLINDS) * 100
        const start = (index / BLINDS) * stagger
        const revealed = clamp((progress - start) / (1 - stagger), 0, 1)
        points.push(
          `${left}% 0%`,
          `${left}% ${revealed * 100}%`,
          `${right}% ${revealed * 100}%`,
          `${right}% 0%`,
        )
      }
      frames.push({ clipPath: `polygon(${points.join(', ')})`, offset: progress })
    }
    return frames
  }

  createEffect((previous: number | undefined) => {
    const current = active()
    if (effect() !== 'blinds') return current
    if (previous === undefined || previous === current) return current
    const el = slideEls[current]
    if (!el) return current
    el.getAnimations().forEach(animation => animation.cancel())
    if (prefersReducedMotion()) {
      el.style.clipPath = 'none'
      return current
    }
    el.animate(blindsFrames(), {
      duration: duration(),
      easing: 'ease-out',
      fill: 'forwards',
    })
    return current
  })

  // 离开百叶窗效果时清理内联 clip-path，避免影响其他效果 / Clear inline clip-path when leaving the blinds effect so other effects are unaffected
  createEffect(() => {
    if (effect() === 'blinds') return
    for (const el of slideEls) {
      if (!el) continue
      el.getAnimations().forEach(animation => animation.cancel())
      el.style.clipPath = ''
    }
  })

  /* ---------------- 滑动效果：指针拖拽 / Slide effect: pointer dragging ---------------- */

  let dragStartX = 0
  let dragPointerId: number | null = null

  const onPointerDown = (event: PointerEvent) => {
    if (effect() !== 'slide' || count() < 2) return
    dragStartX = event.clientX
    dragPointerId = event.pointerId
    setDragging(true)
    ;(event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId)
  }

  const onPointerMove = (event: PointerEvent) => {
    if (!dragging() || dragPointerId !== event.pointerId) return
    setDrag(event.clientX - dragStartX)
  }

  const onPointerUp = (event: PointerEvent) => {
    if (!dragging() || dragPointerId !== event.pointerId) return
    const width = (event.currentTarget as HTMLElement).clientWidth || 1
    const offset = drag()
    dragPointerId = null
    setDragging(false)
    if (Math.abs(offset) > width * 0.15) {
      if (offset < 0) next()
      else prev()
    }
    setDrag(0)
  }

  onMount(() => {
    // 初始索引越界时回落到最后一页 / Fall back to the last slide when the initial index is out of range
    setActive(value => clampIndex(value, count()))
  })

  const slideStyle = (index: number) => {
    const type = effect()
    if (type !== 'slide' && type !== '3d') return undefined
    // 只有离场页与当前页参与过渡；其余页瞬间就位，避免从一侧横穿到另一侧 / Only the leaving and active slides transition; the rest snap into place to avoid crossing from one side to the other
    const gated = index === active() || index === leaving() ? undefined : 'transition: none'
    if (type === '3d') return gated

    const distance = deltaOf(index)
    const visible = Math.abs(distance) <= 1
    const offset = Math.max(-1, Math.min(1, distance)) * 100
    return [
      `transform: translateX(calc(${offset}% + var(--ew-carousel-drag, 0px)))`,
      `opacity: ${visible ? 1 : 0}`,
      `z-index: ${visible ? 2 : 0}`,
      `pointer-events: ${visible ? 'auto' : 'none'}`,
      gated,
    ]
      .filter(Boolean)
      .join(';')
  }

  const slideClass = (index: number) => {
    const distance = deltaOf(index)
    return {
      'ew-carousel__slide--active': distance === 0,
      'ew-carousel__slide--prev': distance === -1,
      'ew-carousel__slide--next': distance === 1,
    }
  }

  return (
    <div
      class={cn(
        'ew-carousel',
        `ew-carousel--${effect()}`,
        `ew-carousel--${local.dotPosition ?? 'bottom'}`,
        dragging() && 'ew-carousel--dragging',
        local.class,
      )}
      style={`--ew-carousel-duration: ${duration()}ms; --ew-carousel-drag: ${drag()}px`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        class="ew-carousel__viewport"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div class="ew-carousel__track">
          <For each={local.items}>
            {(item, index) => (
              <div
                class="ew-carousel__slide"
                classList={slideClass(index())}
                style={slideStyle(index())}
                aria-hidden={Math.abs(deltaOf(index())) > 1 || undefined}
                ref={el => {
                  slideEls[index()] = el
                }}
              >
                {item}
              </div>
            )}
          </For>
        </div>
      </div>

      <Show when={local.arrows !== false && count() > 1}>
        <Button
          size="sm"
          variant="ghost"
          class="ew-carousel__arrow ew-carousel__arrow--prev"
          aria-label={t.carousel.prev}
          disabled={!loop() && active() === 0}
          onClick={prev}
        >
          <Icon name="chevron-left" size="sm" />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          class="ew-carousel__arrow ew-carousel__arrow--next"
          aria-label={t.carousel.next}
          disabled={!loop() && active() === count() - 1}
          onClick={next}
        >
          <Icon name="chevron-right" size="sm" />
        </Button>
      </Show>

      <Show when={count() > 1}>
        <div class="ew-carousel__dots" role="tablist">
          {/* 指示点复用 Button，尺寸与配色由 carousel.css 收敛 / Dots reuse Button; size and colors are collapsed in carousel.css */}
          <For each={local.items}>
            {(_, index) => (
              <Button
                variant="text"
                role="tab"
                class={cn('ew-carousel__dot', index() === active() && 'ew-carousel__dot--active')}
                aria-selected={index() === active()}
                aria-label={`${index() + 1}`}
                onClick={() => goTo(index())}
              />
            )}
          </For>
        </div>
      </Show>
    </div>
  )
}
