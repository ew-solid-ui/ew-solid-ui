import { Show, createMemo, splitProps, type JSX } from 'solid-js'
import { isNumber, isString } from '@ew-color-picker/utils'
import { cn } from '../../utils/cn'

export type SpinVariant = 'spinner' | 'dots'

export interface SpinProps {
  /** 是否加载中，默认 true；包裹内容时作为遮罩 / Whether loading, defaults to true; acts as a mask when wrapping content */
  spinning?: boolean
  size?: 'sm' | 'md' | 'lg' | number
  /** 指示器形态：spinner 环形（默认）| dots 三点打字动画 / Indicator form: spinner ring (default) or dots typing animation */
  variant?: SpinVariant
  /** 保留指示器但暂停动画，用于「等待输入」这类静止但仍加载的状态 / Keeps the indicator visible but freezes the animation */
  paused?: boolean
  tip?: string
  /** 没有可见文字时提供可访问名称 / Accessible name when no visible text is present */
  ariaLabel?: string
  class?: string
  children?: JSX.Element
}

/** 加载中：独立指示器，或包裹内容时的半透明遮罩 / Loading: a standalone indicator, or a translucent mask when wrapping content */
export function Spin(props: SpinProps) {
  const [local] = splitProps(props, [
    'spinning',
    'size',
    'variant',
    'paused',
    'tip',
    'ariaLabel',
    'class',
    'children',
  ])
  const spinning = () => local.spinning !== false
  const sizeClass = () =>
    isString(local.size) && local.size !== 'md' ? `ew-spin--${local.size}` : undefined
  // 数字尺寸用于开关、徽标等内嵌场景，线宽随尺寸收窄，避免小圆环被边框糊住 / Numeric sizes serve inline cases like switches and badges; the border narrows with size so small rings stay crisp
  const sizeStyle = () =>
    isNumber(local.size)
      ? {
          width: `${local.size}px`,
          height: `${local.size}px`,
          'border-width': `${Math.max(1.5, local.size / 12)}px`,
        }
      : undefined
  const dots = () => local.variant === 'dots'
  // children 是 JSX prop，读取即新建组件实例：Show 判断与插入各读一次会在水合阶段多建一份
  // 游离 DOM 并多消耗 hydration key，这里只保留一份。
  // children is a JSX prop that instantiates on every read; checking it in Show and inserting
  // it separately would create a detached copy during hydration and eat a hydration key, so it
  // is read once through a memo.
  const children = createMemo(() => local.children)
  // 三点没有固定直径，按整体尺寸换算成单点直径；24px 默认对应 6px
  // Dots have no fixed diameter, so derive the dot size from the numeric size; 24px maps to the 6px default
  const dotStyle = () =>
    dots() && isNumber(local.size)
      ? { '--ew-spin-dot-size': `${Math.max(4, Math.round(local.size / 4))}px` }
      : undefined

  // 独立指示器没有包裹层，class 需要直接合并到根节点，业务才能调整尺寸与颜色
  // A standalone indicator has no wrapper, so the class must merge into the root node
  const indicator = (extraClass?: string) => (
    <div
      class={cn(
        'ew-spin',
        dots() && 'ew-spin--dots',
        sizeClass(),
        local.paused && 'ew-spin--paused',
        extraClass,
      )}
      style={dotStyle()}
      role="status"
      aria-live="polite"
      aria-label={local.ariaLabel}
    >
      <Show when={dots()} fallback={<span class="ew-spin__indicator" style={sizeStyle()} />}>
        <span class="ew-spin__dot" />
        <span class="ew-spin__dot" />
        <span class="ew-spin__dot" />
      </Show>
      <Show when={local.tip}>
        <span class="ew-spin__tip">{local.tip}</span>
      </Show>
    </div>
  )

  return (
    <Show when={children()} fallback={<Show when={spinning()}>{indicator(local.class)}</Show>}>
      <div class={cn('ew-spin__wrapper', local.class)}>
        {children()}
        <Show when={spinning()}>
          <div class="ew-spin__mask">{indicator()}</div>
        </Show>
      </div>
    </Show>
  )
}
