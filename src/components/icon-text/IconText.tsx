import { Show, createSignal, splitProps, type JSX } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { isNumber, isString } from '@ew-color-picker/utils'
import { Tooltip } from '../tooltip'
import {
  ellipsisRows,
  ellipsisTooltip,
  isRangedEllipsis,
  type EllipsisConfig,
} from '../typography/ellipsis'
import { useTextOverflow } from '../../headless/useTextOverflow'
import { cn } from '../../utils/cn'
import { mergeStyle } from '../../utils/style'

export type IconTextSize = 'xs' | 'sm' | 'md' | 'lg'
export type IconTextTag = 'span' | 'div' | 'p' | 'label'
/** 状态点语义色 / Semantic color of the status dot */
export type IconTextDot = 'ok' | 'warn' | 'danger' | 'muted'

export interface IconTextProps extends Omit<JSX.HTMLAttributes<HTMLElement>, 'children'> {
  /** 前置图标，直接传 <Icon /> 节点 / Leading icon; pass an <Icon /> node */
  icon?: JSX.Element
  /** 尾部图标或徽标，不参与收缩 / Trailing icon or badge; never shrinks */
  trailing?: JSX.Element
  /**
   * 副标题：给出后变成两行结构（主行 + 说明），适合标签、列表项这类复合标签
   * Secondary line: switches to a two-row layout (main row + description), which suits
   * compound labels inside tags and list items
   */
  description?: JSX.Element
  /** 前置状态点；true 使用 muted / Leading status dot; true uses the muted color */
  dot?: boolean | IconTextDot
  /** 字号，走 --ew-font-size-* 令牌，默认 md / Font size from the --ew-font-size-* tokens; defaults to md */
  size?: IconTextSize
  /** 图标与文字间距，数字按 px 处理，默认 6 / Gap between icon and text, numbers as px; defaults to 6 */
  gap?: number | string
  /** 渲染标签，默认 span / Rendered tag; defaults to span */
  as?: IconTextTag
  /**
   * 单行或多行省略，语义与 Text 的 ellipsis 一致：传 `{ tooltip: true }` 时
   * 主文案真的被截断后才会用 Tooltip 展示完整内容
   * Single-line or multi-line ellipsis, same semantics as Text's ellipsis: pass
   * `{ tooltip: true }` to reveal the full label in a Tooltip once it is really truncated
   */
  ellipsis?: boolean | EllipsisConfig
  class?: string
  children?: JSX.Element
}

const toCss = (value: number | string) => (isNumber(value) ? `${value}px` : value)

const dotType = (dot: boolean | IconTextDot): IconTextDot =>
  dot === true || dot === false ? 'muted' : dot

/**
 * 图标 + 文字的对齐原语，也是标签类场景的复合标签部件：
 * 一行内把图标与文案垂直居中并留出固定间距，可加尾部图标、状态点，
 * 给出 description 时变成「主行 + 说明」两行结构；省略落在文案上、图标不收缩。
 * Icon + text alignment atom that doubles as a compound label for tags: centres the icon and
 * label in one line with a fixed gap, optionally adds a trailing icon or status dot, and switches
 * to a main-row plus description layout when `description` is given. Truncation applies to the
 * label while icons keep their size.
 */
export function IconText(props: IconTextProps) {
  const [local, rest] = splitProps(props, [
    'icon',
    'trailing',
    'description',
    'dot',
    'size',
    'gap',
    'as',
    'ellipsis',
    'class',
    'style',
    'children',
  ])

  const [labelEl, setLabelEl] = createSignal<HTMLSpanElement>()
  const truncated = useTextOverflow(labelEl, {
    multiline: () => isRangedEllipsis(local.ellipsis),
  })

  const style = () =>
    mergeStyle(
      {
        ...(local.gap === undefined ? {} : { '--ew-icon-text-gap': toCss(local.gap) }),
        ...(isRangedEllipsis(local.ellipsis)
          ? { '--ew-icon-text-rows': String(ellipsisRows(local.ellipsis)) }
          : {}),
      } as JSX.CSSProperties,
      local.style,
    )

  // JSX 子内容没有字符串形态时回退到渲染后的文本 / Fall back to the rendered text for JSX children
  const text = () =>
    isString(local.children) || isNumber(local.children)
      ? String(local.children)
      : (labelEl()?.textContent ?? '')

  const mainRow = () => (
    <>
      <Show when={local.dot}>
        <span
          class={cn('ew-icon-text__dot', `ew-icon-text__dot--${dotType(local.dot as boolean | IconTextDot)}`)}
          aria-hidden="true"
        />
      </Show>
      <Show when={local.icon}>
        <span class="ew-icon-text__icon" aria-hidden="true">
          {local.icon}
        </span>
      </Show>
      <span class="ew-icon-text__label" ref={setLabelEl}>
        {local.children}
      </span>
      <Show when={local.trailing}>
        {/* 尾部可能是徽标这类有语义的内容，不隐藏，装饰性图标由调用方自己处理
            The trailing slot may carry a meaningful badge, so it stays in the a11y tree;
            decorative icons are the caller's responsibility */}
        <span class="ew-icon-text__trailing">{local.trailing}</span>
      </Show>
    </>
  )

  const body = () => (
    <Dynamic
      {...rest}
      component={local.as ?? 'span'}
      class={cn(
        'ew-icon-text',
        local.size && local.size !== 'md' && `ew-icon-text--${local.size}`,
        local.description && 'ew-icon-text--stacked',
        local.ellipsis &&
          (isRangedEllipsis(local.ellipsis)
            ? 'ew-icon-text--ellipsis-multi'
            : 'ew-icon-text--ellipsis'),
        local.class,
      )}
      style={style()}
    >
      <Show
        when={local.description}
        fallback={mainRow()}
      >
        <span class="ew-icon-text__row">{mainRow()}</span>
        <span class="ew-icon-text__desc">{local.description}</span>
      </Show>
    </Dynamic>
  )

  const config = () => ellipsisTooltip(local.ellipsis)

  return (
    <Show when={config()} fallback={body()}>
      {tip => (
        <Tooltip
          content={() => tip().content ?? text()}
          placement={tip().placement}
          showAfter={tip().showAfter}
          disabled={!truncated()}
          hostStyle={isRangedEllipsis(local.ellipsis) ? { display: 'block' } : undefined}
        >
          {body()}
        </Tooltip>
      )}
    </Show>
  )
}
