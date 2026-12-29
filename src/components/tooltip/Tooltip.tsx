import { createEffect, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { render } from 'solid-js/web'
import RawTooltip from '@ew-color-picker/tooltip'
import type {
  TooltipEffect,
  TooltipOptions,
  TooltipPlacement,
  TooltipTrigger,
} from '@ew-color-picker/tooltip'
import { isBoolean, isFunction, isHTMLElement, isNumber, isString, isUndefined, off, on } from '@ew-color-picker/utils'
import { Kbd } from '../kbd'
import { cn } from '../../utils/cn'
import { withoutHydration } from '../../utils/hydration'

/** 与 scripts/vendor-color-picker-css.mjs 的 PREFIX 保持一致 / Kept in sync with PREFIX in scripts/vendor-color-picker-css.mjs */
const PREFIX = 'ewcp-'

/** 文本、HTML 字符串、DOM 节点或 JSX（含响应式 accessor） / Text, HTML string, DOM node or JSX (including a reactive accessor) */
export type TooltipContent = string | number | HTMLElement | JSX.Element | (() => JSX.Element)

/** 透传给 @ew-color-picker/tooltip 的其余选项 / Extra options forwarded to @ew-color-picker/tooltip */
export type TooltipRawOptions = Omit<
  TooltipOptions,
  | 'prefix'
  | 'target'
  | 'content'
  | 'effect'
  | 'placement'
  | 'visible'
  | 'disabled'
  | 'offset'
  | 'showArrow'
  | 'showAfter'
  | 'hideAfter'
  | 'popperClass'
  | 'enterable'
  | 'trigger'
  | 'rawContent'
  | 'onVisibleChange'
>

export interface TooltipProps {
  /** 提示内容：文本、HTML 字符串（配合 rawContent）、DOM 节点或 JSX / Tooltip content: text, HTML string (with rawContent), DOM node or JSX */
  content?: TooltipContent
  /**
   * 快捷键徽标，显示在内容右侧，如 `content="Fly off" kbd="F"`；
   * 只做展示，实际绑定仍交给 useHotkey。
   * Shortcut badge shown to the right of the content, e.g. `content="Fly off" kbd="F"`.
   * It is display-only and binding stays with useHotkey.
   */
  kbd?: string
  /** 触发元素；虚拟锚点场景可以省略 / Trigger element; optional for virtual anchors */
  children?: JSX.Element
  placement?: TooltipPlacement
  effect?: TooltipEffect
  trigger?: TooltipTrigger | TooltipTrigger[]
  /** 受控显示状态；提供后由外部控制 / Controlled visibility; once provided, the parent owns the state */
  visible?: boolean
  disabled?: boolean
  /** 显示 / 隐藏延迟（毫秒） / Show / hide delays in milliseconds */
  showAfter?: number
  hideAfter?: number
  offset?: number
  showArrow?: boolean
  /** 允许字符串 content 作为 HTML 渲染 / Allow a string content to be rendered as HTML */
  rawContent?: boolean
  /** 允许鼠标移入浮层（Popover 场景） / Allow the pointer to move into the popup (Popover usage) */
  enterable?: boolean
  class?: string
  /** 宿主 span 的类名，与 class 等价但语义更明确，推荐用于布局覆盖 / Class name for the host span; same as class but named for layout overrides */
  hostClass?: string
  /** 宿主 span 的内联样式，例如放进 flex 行时设 display: contents / Inline styles for the host span, e.g. display: contents inside a flex row */
  hostStyle?: JSX.CSSProperties
  /**
   * 透传给 @ew-color-picker/tooltip 的其余选项，变化时同步到实例。
   * 例如 popperStyle / appendTo / teleported / triggerKeys / arrowOffset / autoClose /
   * fallbackPlacements / persistent / transition / ariaLabel / attrs / container /
   * onBeforeShow / onShow / onBeforeHide / onHide。
   * content / target / prefix 与上面的专用属性由本组件接管。
   * Extra options forwarded to @ew-color-picker/tooltip, synced to the instance on change.
   * content, target, prefix and the dedicated props above stay owned by this component.
   */
  options?: TooltipRawOptions
  /** 追加到浮层根节点的类名 / Class names appended to the popup root */
  popperClass?: string
  onVisibleChange?: (visible: boolean) => void
}

/** 去掉 undefined，避免覆盖 ew-color-picker 的默认值 / Strip undefined values so the ew-color-picker defaults are not overridden */
const defined = (options: Record<string, unknown>) =>
  Object.fromEntries(Object.entries(options).filter(([, value]) => !isUndefined(value)))

const isText = (value: unknown): value is string | number => isString(value) || isNumber(value)

/**
 * 文字提示：行为、定位与浮层由 @ew-color-picker/tooltip 负责，
 * Tooltip: behavior, positioning and the popup come from @ew-color-picker/tooltip,
 * 本组件只处理 Solid 生命周期、受控同步、JSX 内容渲染与主题化。
 * while this component only handles the Solid lifecycle, controlled sync, JSX content rendering and theming.
 */
export function Tooltip(props: TooltipProps) {
  const [local] = splitProps(props, [
    'content',
    'kbd',
    'children',
    'placement',
    'effect',
    'trigger',
    'visible',
    'disabled',
    'showAfter',
    'hideAfter',
    'offset',
    'showArrow',
    'rawContent',
    'enterable',
    'class',
    'hostClass',
    'hostStyle',
    'options',
    'popperClass',
    'onVisibleChange',
  ])

  let hostEl: HTMLSpanElement | undefined
  let tooltip: RawTooltip | undefined
  // JSX 内容先渲染到游离节点，再整体交给 vendor 的 content / JSX content is rendered into a detached node first, then handed to the vendor content as a whole
  let contentEl: HTMLDivElement | undefined
  let disposeContent: (() => void) | undefined
  let renderedSource: TooltipContent | undefined
  let renderedKbd: string | undefined

  /** vendor 只接受 string | HTMLElement，JSX 统一渲染进同一个容器复用 / The vendor only accepts string | HTMLElement, so JSX is always rendered into one reused container */
  const ensureContentElement = () => {
    contentEl ??= document.createElement('div')
    const host = contentEl as HTMLDivElement
    const source = local.content
    const kbd = local.kbd
    if (disposeContent && renderedSource === source && renderedKbd === kbd) return host
    disposeContent?.()
    renderedSource = source
    renderedKbd = kbd
    // 浮层内容不在预渲染输出里：脱离水合上下文创建，避免它去查并不存在的 hydration key
    // The popup content is not part of the prerendered output, so it is created outside the
    // hydration context and never looks up a hydration key that was never emitted.
    disposeContent = withoutHydration(() =>
      render(
        () => (
          <span class="ew-tooltip__body">
            {(isFunction(source) ? source() : source) as JSX.Element}
            {kbd ? (
              <Kbd size="sm" class="ew-tooltip__kbd">
                {kbd}
              </Kbd>
            ) : null}
          </span>
        ),
        host,
      ),
    )
    return host
  }

  const resolveContent = (): string | HTMLElement | undefined => {
    const source = local.content
    // 带快捷键徽标时统一走元素容器，纯文本也要包一层 / A kbd badge forces the element path, even for plain text
    if (local.kbd) return ensureContentElement()
    if (source === null || source === undefined || isBoolean(source)) return undefined
    if (isText(source)) return String(source)
    if (isHTMLElement(source)) return source
    return ensureContentElement()
  }

  const buildOptions = (): Partial<TooltipOptions> => {
    const options: Record<string, unknown> = {
      // 使用方传入的底层选项优先，target / prefix / content 与专用属性仍由本组件接管
      // Caller options win, while target, prefix, content and the dedicated props stay owned here
      ...(local.options ?? {}),
      prefix: PREFIX,
      target: hostEl,
      content: resolveContent(),
      placement: local.placement ?? 'top',
      effect: local.effect ?? 'light',
      trigger: local.trigger ?? 'hover',
      offset: local.offset ?? 8,
      showArrow: local.showArrow !== false,
      disabled: local.disabled,
      showAfter: local.showAfter,
      hideAfter: local.hideAfter,
      rawContent: local.rawContent,
      enterable: local.enterable,
      popperClass: cn(
        'ew-tooltip-popper',
        local.enterable && 'ew-tooltip-popper--enterable',
        local.popperClass,
      ),
      onVisibleChange: (visible: boolean) => local.onVisibleChange?.(visible),
    }
    // 只有显式布尔值才进入受控模式 / Only an explicit boolean enables controlled mode
    if (isBoolean(local.visible)) options.visible = local.visible
    return defined(options) as Partial<TooltipOptions>
  }

  // vendor 把 focus / blur 绑在 target（也就是宿主 span）上，而 focus 不冒泡，
  // 子元素（按钮、输入框）获得焦点时宿主收不到，这里用 focusin / focusout 代理成宿主上的 focus / blur。
  // The vendor binds focus / blur on the target span, but focus does not bubble, so a focused
  // child never reaches it; proxy focusin / focusout into synthetic focus / blur on the host.
  const proxyFocusIn = () => {
    hostEl?.dispatchEvent(new FocusEvent('focus'))
  }

  const proxyFocusOut = (event: FocusEvent) => {
    const next = event.relatedTarget as Node | null
    // 焦点仍在宿主内部（如从输入框移到内部按钮）时不关闭 / Keep it open while focus stays inside the host
    if (next && hostEl?.contains(next)) return
    hostEl?.dispatchEvent(new FocusEvent('blur', { relatedTarget: next }))
  }

  onMount(() => {
    if (!hostEl) return
    tooltip = new RawTooltip(buildOptions())
    on(hostEl, 'focusin', proxyFocusIn)
    on(hostEl, 'focusout', proxyFocusOut as EventListener)
  })

  // 文案 / 位置 / 受控状态等变化时同步给浮层 / Push content, placement and controlled state changes down to the popper
  createEffect(() => {
    const options = buildOptions()
    if (!tooltip) return
    tooltip.setOptions(options)
  })

  onCleanup(() => {
    off(hostEl, 'focusin', proxyFocusIn)
    off(hostEl, 'focusout', proxyFocusOut as EventListener)
    tooltip?.destroy()
    tooltip = undefined
    disposeContent?.()
    disposeContent = undefined
    renderedSource = undefined
    renderedKbd = undefined
    contentEl = undefined
  })

  return (
    <span
      ref={el => {
        hostEl = el
      }}
      class={cn('ew-tooltip', local.class, local.hostClass)}
      style={local.hostStyle}
    >
      {local.children}
    </span>
  )
}
