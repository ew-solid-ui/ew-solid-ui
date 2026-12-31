import { Show, createSignal, splitProps, type JSX } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { isNumber, isString } from '@ew-color-picker/utils'
import { Button } from '../button'
import { Icon } from '../icon'
import { toast } from '../toast'
import { Tooltip } from '../tooltip'
import { useCopy } from '../../headless/useCopy'
import { useTextOverflow } from '../../headless/useTextOverflow'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { mergeStyle } from '../../utils/style'
import {
  ellipsisRows,
  ellipsisTooltip,
  isRangedEllipsis,
  type EllipsisConfig,
  type EllipsisTooltipConfig,
} from './ellipsis'

export type { EllipsisConfig, EllipsisTooltipConfig }

export type TypographyType = 'default' | 'secondary' | 'success' | 'warning' | 'danger'

export type TextTag = 'span' | 'div' | 'p' | 'strong' | 'em' | 'label'
export type TitleTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'div' | 'span'
/** Text 字号：与 Title 的 level 对称，全部走 --ew-font-size-* 令牌 / Text sizes, symmetric with Title's level, all taken from the --ew-font-size-* tokens */
export type TextSize = 'xs' | 'sm' | 'md' | 'lg'


/**
 * 基础属性：原生属性（style / aria-* / onClick / ref 等）全部透传，
 * 因此装饰性文字也能正常标注 aria-hidden，间距可以就地写 style。
 * Base props: native attributes (style / aria-* / onClick / ref, etc.) are forwarded, so
 * decorative text can carry aria-hidden and spacing can be expressed inline.
 */
interface TypographyBaseProps
  extends Omit<JSX.HTMLAttributes<HTMLElement>, 'children' | 'role'> {
  /** 根元素 id，供命令式查询或锚点使用 / Root element id for imperative lookups or anchors */
  id?: string
  /** 任意 data-* 属性，落到根元素 / Arbitrary data-* attributes land on the root element */
  [key: `data-${string}`]: string | number | boolean | undefined
  type?: TypographyType
  /**
   * `as="label"` / `as="output"` 时的关联目标；HTMLAttributes 只在元素级类型里声明 for
   * The associated target for `as="label"` / `as="output"`; HTMLAttributes only declares for
   * on the element-level types
   */
  for?: string
  /** 单行或多行省略 / Single-line or multi-line ellipsis */
  ellipsis?: boolean | EllipsisConfig
  /**
   * 前置图标：按装饰元素处理（自动 aria-hidden），与文案垂直居中并留出固定间距，
   * 单行省略时优先截断文案而不是图标
   * Leading icon: treated as decorative (auto aria-hidden), vertically centred with the label
   * and separated by a fixed gap; when truncating, the label gives way before the icon
   */
  icon?: JSX.Element
  /**
   * 动态类名：true 加上、false 去掉，与 Button / Switch / Segmented 的 classList 语义一致，
   * 无需先把两态拼成 class 字符串
   * Dynamic class toggles with the same semantics as classList on Button / Switch / Segmented,
   * so two-state text no longer has to build a class string first
   */
  classList?: JSX.ClassList
  class?: string
  children?: JSX.Element
}

/** 继承模式：不写字号 / 颜色 / 字族 / 行高，全部跟随父级 / Inherit mode: no font size, color, family or line height, all following the parent */
const INHERIT_STYLE: JSX.CSSProperties = {
  color: 'inherit',
  'font-size': 'inherit',
  'font-family': 'inherit',
  'line-height': 'inherit',
}

export interface TextProps extends TypographyBaseProps {
  /** 渲染标签，默认 span / Rendered tag; defaults to span */
  as?: TextTag
  /** 字号与颜色完全继承父级，不写主题墨色 / Inherit font size and color from the parent instead of using the theme ink */
  inherit?: boolean
  /** 字号：xs / sm / md / lg，走 --ew-font-size-* 令牌，与 Title 的 level 对称 / Font size from the --ew-font-size-* tokens, symmetric with Title's level */
  size?: TextSize
  strong?: boolean
  italic?: boolean
  underline?: boolean
  delete?: boolean
  /** 行内代码样式 / Inline code style */
  code?: boolean
  /** 高亮样式 / Highlight style */
  mark?: boolean
  /** 追加复制按钮，仅对纯文本内容生效 / Append a copy button; only takes effect for plain text content */
  copyable?: boolean
}

export interface TitleProps extends TypographyBaseProps {
  /** 标题级别，默认 1 / Heading level, defaults to 1 */
  level?: 1 | 2 | 3 | 4 | 5
  /** 渲染标签，默认按 level 输出 h1 - h5 / Rendered tag; defaults to h1 - h5 following the level */
  as?: TitleTag
  /** 字号与颜色完全继承父级 / Inherit font size and color from the parent */
  inherit?: boolean
}

export interface ParagraphProps extends TextProps {}

/**
 * 链接基于 Button 渲染，因此只承诺 Button 真正会处理的原生能力（id / data-* / onClick / style），
 * 不继承 Typography 的全量原生属性，避免出现「传了 onFocus 却不触发」的假承诺
 * The link renders through Button, so it only promises the native capabilities Button really
 * handles (id / data-* / onClick / style) instead of inheriting every Typography native
 * attribute, which would advertise handlers such as onFocus that never fire.
 */
export interface LinkProps {
  /** 根元素 id / Root element id */
  id?: string
  /** 任意 data-* 属性，落到根元素 / Arbitrary data-* attributes land on the root element */
  [key: `data-${string}`]: string | number | boolean | undefined
  type?: TypographyType
  class?: string
  /** 内联样式：链接基于 Button，只接受对象形式 / Inline style: the link is Button-based, so only an object style is accepted */
  style?: JSX.CSSProperties
  children?: JSX.Element
  href?: string
  target?: string
  rel?: string
  disabled?: boolean
  underline?: boolean
  /**
   * 裸链接：直出原生 <a>，不带 Button 的 display / padding / color，
   * 也不套 Typography 基础字号与颜色，font / color 跟随父级；传 type 可重新指定语义色
   * Bare link: renders a native <a> without the Button display / padding / color and without
   * the Typography base font-size and color, so font / color inherit from the parent; pass
   * type to opt back into a semantic color.
   */
  bare?: boolean
  onClick?: (event: MouseEvent) => void
}

const typeClass = (type?: TypographyType) =>
  type && type !== 'default' ? `ew-typography--${type}` : undefined

const ellipsisClass = (ellipsis?: boolean | EllipsisConfig) => {
  if (!ellipsis) return undefined
  return isRangedEllipsis(ellipsis) ? 'ew-typography--ellipsis-multi' : 'ew-typography--ellipsis'
}

const ellipsisStyle = (ellipsis?: boolean | EllipsisConfig): JSX.CSSProperties | undefined => {
  if (!isRangedEllipsis(ellipsis)) return undefined
  return { '--ew-typography-rows': String(ellipsisRows(ellipsis)) } as JSX.CSSProperties
}

/**
 * 图标 + 文案：图标作为装饰元素 aria-hidden，文案包一层 label，
 * 让单行/多行省略落在文案上而不是 flex 容器上。
 * Icon plus label: the icon is decorative and aria-hidden, and the label gets its own wrapper
 * so single-line / multi-line truncation applies to the text instead of the flex container.
 */
function TypographyBody(props: {
  icon?: JSX.Element
  children?: JSX.Element
  labelRef?: (element: HTMLSpanElement) => void
}) {
  return (
    <Show when={props.icon} fallback={props.children}>
      <span class="ew-typography__icon" aria-hidden="true">
        {props.icon}
      </span>
      <span class="ew-typography__label" ref={props.labelRef}>
        {props.children}
      </span>
    </Show>
  )
}

/**
 * 省略后的 Tooltip 包裹：只在真的溢出时显示。多行省略把宿主改成块级，
 * 否则 inline-flex 宿主会把 line-clamp 的宽度压成适合内容，段落就永远量不到溢出。
 * Tooltip layer for the ellipsis: shows only when the text really overflows. Multi-line switches
 * the host to block; an inline-flex host shrinks the clamped box to its content, so a paragraph
 * would never measure as overflowing.
 */
function EllipsisTooltipLayer(props: {
  ellipsis?: boolean | EllipsisConfig
  text: () => string
  truncated: () => boolean
  /** 宿主是段落这类块级元素时保持块级布局 / Keep a block layout when the host is a block element such as a paragraph */
  blockHost?: boolean
  /** 宿主额外类名，段落间距靠它接管 / Extra host class; paragraph spacing is moved onto it */
  hostClass?: string
  children: JSX.Element
}) {
  const config = () => ellipsisTooltip(props.ellipsis)
  return (
    <Show when={config()} fallback={props.children}>
      {tip => (
        <Tooltip
          content={() => tip().content ?? props.text()}
          placement={tip().placement}
          showAfter={tip().showAfter}
          disabled={!props.truncated()}
          hostClass={props.hostClass}
          hostStyle={
            props.blockHost || isRangedEllipsis(props.ellipsis) ? { display: 'block' } : undefined
          }
        >
          {props.children}
        </Tooltip>
      )}
    </Show>
  )
}

/** 复制按钮：文本内容复制到剪贴板并给出轻提示 / Copy button: copies the text to the clipboard and shows a light toast */
function CopyButton(props: { text: string }) {
  const t = useLocale()
  const { copied, copy } = useCopy({ onCopied: () => toast.success(t.typography.copied) })

  const onCopy = () => {
    void copy(props.text)
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      class="ew-typography__copy"
      aria-label={copied() ? t.typography.copied : t.typography.copy}
      onClick={onCopy}
    >
      <Icon name={copied() ? 'check' : 'copy'} size="xs" />
    </Button>
  )
}

/** 正文文本：类型色、加粗 / 斜体 / 下划线 / 删除线、行内代码与高亮、省略、复制 / Body text: type colors, bold / italic / underline / strikethrough, inline code and highlight, ellipsis and copy */
export function Text(props: TextProps) {
  const [local, rest] = splitProps(props, [
    'as',
    'inherit',
    'size',
    'type',
    'strong',
    'italic',
    'underline',
    'delete',
    'code',
    'mark',
    'copyable',
    'ellipsis',
    'icon',
    'classList',
    'class',
    'style',
    'children',
    'ref',
  ])

  // JSX 子内容没有字符串形态时回退到渲染后的文本，悬停时 DOM 已就绪
  // Fall back to the rendered text when children is JSX; the DOM exists by hover time
  const text = () =>
    isString(local.children) || isNumber(local.children)
      ? String(local.children)
      : (labelEl()?.textContent ?? rootEl()?.textContent ?? '')

  const content = () => {
    if (local.code) return <code class="ew-typography__code">{local.children}</code>
    if (local.mark) return <mark class="ew-typography__mark">{local.children}</mark>
    return local.children
  }

  const style = () =>
    mergeStyle(
      { ...(local.inherit ? INHERIT_STYLE : {}), ...(ellipsisStyle(local.ellipsis) ?? {}) },
      local.style,
    )

  const [rootEl, setRootEl] = createSignal<HTMLElement>()
  const [labelEl, setLabelEl] = createSignal<HTMLSpanElement>()
  const truncated = useTextOverflow(
    () => (local.icon ? labelEl() : rootEl()),
    { multiline: () => isRangedEllipsis(local.ellipsis) },
  )

  const body = () => (
    <Dynamic
      {...rest}
      ref={(el: HTMLElement) => {
        setRootEl(el)
        if (typeof local.ref === 'function') local.ref(el)
      }}
      component={local.as ?? 'span'}
      class={cn(
        'ew-typography',
        'ew-typography--text',
        typeClass(local.type),
        local.size && `ew-typography--size-${local.size}`,
        local.strong && 'ew-typography--strong',
        local.italic && 'ew-typography--italic',
        local.underline && 'ew-typography--underline',
        local.delete && 'ew-typography--delete',
        local.icon && 'ew-typography--with-icon',
        ellipsisClass(local.ellipsis),
        local.class,
      )}
      classList={local.classList}
      style={style()}
    >
      <TypographyBody icon={local.icon} labelRef={setLabelEl}>
        {content()}
      </TypographyBody>
      <Show when={local.copyable && text()}>
        <CopyButton text={text()} />
      </Show>
    </Dynamic>
  )

  return (
    <EllipsisTooltipLayer ellipsis={local.ellipsis} text={text} truncated={truncated}>
      {body()}
    </EllipsisTooltipLayer>
  )
}

/** 标题：h1 - h5，字号走 --ew-font-size-* 令牌 / Heading: h1 - h5, with font sizes taken from the --ew-font-size-* tokens */
export function Title(props: TitleProps) {
  const [local, rest] = splitProps(props, [
    'level',
    'as',
    'inherit',
    'type',
    'ellipsis',
    'icon',
    'classList',
    'class',
    'style',
    'children',
    'ref',
  ])
  const tag = () => local.as ?? (`h${local.level ?? 1}` as 'h1')

  const text = () =>
    isString(local.children) || isNumber(local.children) ? String(local.children) : ''

  const style = () =>
    mergeStyle(
      { ...(local.inherit ? INHERIT_STYLE : {}), ...(ellipsisStyle(local.ellipsis) ?? {}) },
      local.style,
    )

  const [rootEl, setRootEl] = createSignal<HTMLElement>()
  const [labelEl, setLabelEl] = createSignal<HTMLSpanElement>()
  const truncated = useTextOverflow(
    () => (local.icon ? labelEl() : rootEl()),
    { multiline: () => isRangedEllipsis(local.ellipsis) },
  )

  const body = () => (
    <Dynamic
      {...rest}
      ref={(el: HTMLElement) => {
        setRootEl(el)
        if (typeof local.ref === 'function') local.ref(el)
      }}
      component={tag()}
      class={cn(
        'ew-typography',
        `ew-typography--title-${local.level ?? 1}`,
        typeClass(local.type),
        local.icon && 'ew-typography--with-icon',
        ellipsisClass(local.ellipsis),
        local.class,
      )}
      classList={local.classList}
      style={style()}
    >
      <TypographyBody icon={local.icon} labelRef={setLabelEl}>
        {local.children}
      </TypographyBody>
    </Dynamic>
  )

  return (
    <EllipsisTooltipLayer ellipsis={local.ellipsis} text={text} truncated={truncated}>
      {body()}
    </EllipsisTooltipLayer>
  )
}

/** 段落：默认 1.8 行高，其余能力与 Text 一致 / Paragraph: 1.8 line height by default, otherwise the same capabilities as Text */
export function Paragraph(props: ParagraphProps) {
  const [local, rest] = splitProps(props, [
    'as',
    'inherit',
    'size',
    'type',
    'strong',
    'italic',
    'underline',
    'delete',
    'code',
    'mark',
    'copyable',
    'ellipsis',
    'icon',
    'classList',
    'class',
    'style',
    'children',
    'ref',
  ])

  // JSX 子内容没有字符串形态时回退到渲染后的文本，悬停时 DOM 已就绪
  // Fall back to the rendered text when children is JSX; the DOM exists by hover time
  const text = () =>
    isString(local.children) || isNumber(local.children)
      ? String(local.children)
      : (labelEl()?.textContent ?? rootEl()?.textContent ?? '')

  const style = () =>
    mergeStyle(
      { ...(local.inherit ? INHERIT_STYLE : {}), ...(ellipsisStyle(local.ellipsis) ?? {}) },
      local.style,
    )

  const [rootEl, setRootEl] = createSignal<HTMLElement>()
  const [labelEl, setLabelEl] = createSignal<HTMLSpanElement>()
  const truncated = useTextOverflow(
    () => (local.icon ? labelEl() : rootEl()),
    { multiline: () => isRangedEllipsis(local.ellipsis) },
  )

  const body = () => (
    <Dynamic
      {...rest}
      ref={(el: HTMLElement) => {
        setRootEl(el)
        if (typeof local.ref === 'function') local.ref(el)
      }}
      component={local.as ?? 'p'}
      class={cn(
        'ew-typography',
        'ew-typography--paragraph',
        typeClass(local.type),
        local.size && `ew-typography--size-${local.size}`,
        local.strong && 'ew-typography--strong',
        local.italic && 'ew-typography--italic',
        local.underline && 'ew-typography--underline',
        local.delete && 'ew-typography--delete',
        local.icon && 'ew-typography--with-icon',
        ellipsisClass(local.ellipsis),
        local.class,
      )}
      classList={local.classList}
      style={style()}
    >
      <TypographyBody icon={local.icon} labelRef={setLabelEl}>
        {local.children}
      </TypographyBody>
      <Show when={local.copyable && text()}>
        <CopyButton text={text()} />
      </Show>
    </Dynamic>
  )

  return (
    <EllipsisTooltipLayer
      ellipsis={local.ellipsis}
      text={text}
      truncated={truncated}
      blockHost
      hostClass="ew-typography__tooltip-host"
    >
      {body()}
    </EllipsisTooltipLayer>
  )
}

/** 链接：基于 Button 的 link 变体，bare 时直出原生 <a> / Link: built on the Button link variant, rendering a native <a> when bare */
export function Link(props: LinkProps) {
  const [local, rest] = splitProps(props, [
    'href',
    'target',
    'rel',
    'disabled',
    'underline',
    'bare',
    'type',
    'class',
    'style',
    'children',
    'onClick',
  ])

  return (
    <Button
      {...rest}
      variant={local.bare ? 'plain' : 'link'}
      href={local.href}
      target={local.target}
      rel={local.rel}
      disabled={local.disabled}
      onClick={local.onClick}
      style={local.style}
      class={cn(
        local.bare ? 'ew-typography--link-bare' : 'ew-typography ew-typography--link',
        typeClass(local.type),
        local.underline === false && 'ew-typography--no-underline',
        local.class,
      )}
    >
      {local.children}
    </Button>
  )
}

/** 命名空间形式：Typography.Text / Title / Paragraph / Link / Namespace form: Typography.Text / Title / Paragraph / Link */
export const Typography = { Text, Title, Paragraph, Link }
