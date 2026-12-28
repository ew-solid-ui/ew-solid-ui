import { Show, createEffect, createRoot, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { insert, isServer } from 'solid-js/web'
import {
  Button as RawButton,
  type ButtonComponentOptions,
  type ButtonSize as RawButtonSize,
  type ButtonType as RawButtonType,
} from '@ew-color-picker/button'
import { off, on } from '@ew-color-picker/utils'
import { Icon } from '../icon'
import { cn } from '../../utils/cn'
import { withoutHydration } from '../../utils/hydration'
import { UI_PREFIX, withStaticPrefix } from '../../utils/prefix'
import { staticText } from '../../utils/ssr'

export type ButtonVariant = 'default' | 'primary' | 'danger' | 'link' | 'ghost' | 'text' | 'plain'
export type ButtonSize = 'sm' | 'md' | 'lg'
export type ButtonShape = 'default' | 'circle'

export interface ButtonProps {
  /**
   * 视觉变体；plain 直出原生元素，只保留基础交互底座，
   * 外观交给使用方的组件类，用于日历格、标签、触发器这类高度定制的按钮
   * Visual variant; plain renders the native element directly and keeps only the
   * interaction base, leaving the look to the consumer's component class, for highly
   * customized buttons such as calendar cells, tags and triggers.
   */
  variant?: ButtonVariant
  size?: ButtonSize
  /** 形状：circle 为等宽等高的圆形按钮 / Shape: circle renders an equal width / height round button */
  shape?: ButtonShape
  /** 仅图标：去掉左右内边距，并要求提供 aria-label / Icon-only: removes horizontal padding and requires an aria-label */
  iconOnly?: boolean
  disabled?: boolean
  /**
   * 加载中：内置转圈图标、阻止点击并标记 aria-busy；不改 disabled，
   * 因此按钮仍保留变体配色，不会掉进禁用态的灰色外观
   * Loading: shows a spinner, blocks clicks and marks aria-busy without setting
   * disabled, so the button keeps its variant colors instead of the disabled grey.
   */
  loading?: boolean
  /** 占满父容器宽度 / Takes the full width of the parent container */
  block?: boolean
  type?: 'button' | 'submit' | 'reset'
  /** 内层按钮类名；非 plain 落在 `.ew-btn` 上，plain 落在原生元素上 / Class name for the inner button; non-plain applies it to `.ew-btn`, plain to the native element */
  class?: string
  /**
   * 宿主 span 类名，只在非 plain 形态生效，用于控制按钮整体的布局与定位；
   * 与 class（内层按钮）区分开，避免为了撑满或定位去猜落点
   * Class name for the host span; only applies to non-plain variants and controls the
   * layout of the whole button. Kept separate from class (the inner button) so sizing and
   * positioning do not require guessing where the class lands.
   */
  hostClass?: string
  /**
   * 根元素内联样式；plain 直出到原生元素，其余形态落在宿主 span 上，适合传 CSS 变量
   * Inline styles for the root element; plain forwards them to the native element, other
   * variants apply them to the host span, suitable for CSS variables
   */
  style?: JSX.CSSProperties
  /** 响应式类名开关，与 Solid 的 classList 语义一致，由适配层同步增删 / Reactive class toggles matching Solid's classList, synced by the adapter */
  classList?: Record<string, boolean>
  /** 非 plain 形态的内容层类名；plain 直出原生元素，没有内容层 / Class name for the content layer of non-plain variants; plain has no content layer */
  contentClass?: string
  title?: string
  /** 图标按钮的可访问名称 / Accessible name for icon-only buttons */
  'aria-label'?: string
  /** 展开状态：用于菜单、折叠等触发器 / Expanded state: for menu, collapse and similar triggers */
  'aria-expanded'?: boolean | 'true' | 'false'
  /** 选中状态：用于 listbox / tab 等复合控件 / Selected state: for composite widgets such as listbox / tab */
  'aria-selected'?: boolean | 'true' | 'false'
  /** 勾选状态：用于 radio / checkbox 等复合控件 / Checked state: for composite widgets such as radio / checkbox */
  'aria-checked'?: boolean | 'true' | 'false' | 'mixed'
  /** 关联的面板 id，用于 tab / option 等复合控件 / Id of the related panel, for composite widgets such as tab / option */
  'aria-controls'?: string
  /** 弹出层类型：用于下拉、日期面板等触发器 / Popup type: for dropdown and date-panel triggers */
  'aria-haspopup'?: 'dialog' | 'menu' | 'listbox' | 'grid' | 'tree' | boolean
  /** 元素 id，供 aria-labelledby 等反向关联 / Element id, used for reverse references such as aria-labelledby */
  id?: string
  /** 任意 data-* 属性，透传到原生 button / a / Arbitrary data-* attributes forwarded to the native button or a */
  [key: `data-${string}`]: string | number | boolean | undefined
  /** roving tabindex 场景：标签页、树形开关等只有当前项可聚焦 / Roving tabindex case: only the current item is focusable in tabs, tree toggles, etc. */
  tabindex?: number
  /** 语义角色，例如 role="option" / Semantic role, e.g. role="option" */
  role?: string
  children?: JSX.Element
  /** 存在 href 时渲染为原生 <a>，路由能力交给使用方 / Renders a native <a> when href is set; routing is left to the consumer */
  href?: string
  target?: string
  rel?: string
  onClick?: (event: MouseEvent) => void
  /** 列表项等场景需要阻止默认的聚焦转移时使用 / Used by list rows and similar cases to prevent the default focus shift */
  onMouseDown?: (event: MouseEvent) => void
  /** 列表项等场景的悬停联动 / Hover linkage for list rows and similar cases */
  onMouseEnter?: (event: MouseEvent) => void
  /** 指针移动：评分、滑动选择等需要连续位置反馈的控件 / Pointer movement: for controls needing continuous position feedback such as rating and slider selection */
  onPointerMove?: (event: PointerEvent) => void
  /** 指针按下：自绘拖拽控件（旋钮、滑块）用 / Pointer down: for custom drag controls such as knobs and sliders */
  onPointerDown?: (event: PointerEvent) => void
  onPointerUp?: (event: PointerEvent) => void
  onPointerCancel?: (event: PointerEvent) => void
  /** 滚轮：按住拖拽之外还要支持滚轮微调的控件 / Wheel: for controls that also nudge values with the wheel while dragging */
  onWheel?: (event: WheelEvent) => void
  /**
   * 原生根元素引用：plain 指向直出的 button / a，其余形态指向内部按钮，
   * 适合 setPointerCapture 这类拿不到可靠 currentTarget 的场景
   * Native root ref: the plain button / a, or the inner button for other variants, for cases
   * such as setPointerCapture where currentTarget is not reliable
   */
  ref?: (el: HTMLButtonElement | HTMLAnchorElement) => void
  /** 复合控件的方向键导航 / Arrow-key navigation for composite widgets */
  onKeyDown?: (event: KeyboardEvent) => void
}

/** 组件 API 的 size 映射到 ew-color-picker 的尺寸命名 / Maps the component size API to the ew-color-picker size names */
const toRawSize = (size?: ButtonSize): RawButtonSize =>
  size === 'sm' ? 'small' : size === 'lg' ? 'large' : 'default'

/** 仅开发期提示：iconOnly 缺少可访问名称 / Dev-only warning for iconOnly without an accessible name */
const warnMissingLabel = (iconOnly?: boolean, ariaLabel?: string) => {
  if (!iconOnly || ariaLabel) return
  const env = (import.meta as { env?: { DEV?: boolean } }).env
  if (env && env.DEV === false) return
  console.warn(
    '[ew-solid-ui] Button: iconOnly buttons need an aria-label, otherwise screen readers announce nothing.',
  )
}

/** plain 不走 vendor，这里只是把联合类型收敛到 vendor 能接受的范围 / plain bypasses the vendor; this only narrows the union type to what the vendor accepts */
const toRawType = (variant?: ButtonVariant): RawButtonType =>
  variant === 'plain' ? 'default' : (variant ?? 'default')

/**
 * 统一按钮：能力完全交给 @ew-color-picker/button，
 * 本组件只负责 Solid 生命周期、children 节点渲染与属性同步。
 * Unified button: all behavior is delegated to @ew-color-picker/button; this
 * component only handles the Solid lifecycle, children node rendering and prop syncing.
 */
export function Button(props: ButtonProps) {
  const [local, rest] = splitProps(props, [
    'variant',
    'size',
    'shape',
    'iconOnly',
    'disabled',
    'loading',
    'block',
    'type',
    'class',
    'hostClass',
    'style',
    'classList',
    'contentClass',
    'children',
    'href',
    'target',
    'rel',
    'onClick',
    'onMouseDown',
    'onMouseEnter',
    'onPointerMove',
    'onPointerDown',
    'onPointerUp',
    'onPointerCancel',
    'onWheel',
    'onKeyDown',
    'ref',
  ])

  let hostEl: HTMLSpanElement | undefined
  let instance: RawButton | undefined
  let contentEl: HTMLSpanElement | undefined
  let disposeContent: (() => void) | undefined
  // 渲染形态（a / button）或 href 相关属性变化时必须重建实例
  // The instance must be rebuilt when the rendered form (a / button) or href-related props change
  let signature = ''

  /** classList 中开启的类名 / Class names enabled in classList */
  const enabledClassList = (value?: Record<string, boolean>) =>
    Object.entries(value ?? {})
      .filter(([, enabled]) => enabled)
      .map(([name]) => name)

  // vendor 只接管 click，键盘、鼠标按下与悬停需要自己绑到根节点
  // The vendor only handles click, so keyboard, mousedown and hover must be bound to the root node here
  const handleMouseDown = (event: MouseEvent) => props.onMouseDown?.(event)
  const handleMouseEnter = (event: MouseEvent) => props.onMouseEnter?.(event)
  const handlePointerMove = (event: PointerEvent) => props.onPointerMove?.(event)
  const handlePointerDown = (event: PointerEvent) => props.onPointerDown?.(event)
  const handlePointerUp = (event: PointerEvent) => props.onPointerUp?.(event)
  const handlePointerCancel = (event: PointerEvent) => props.onPointerCancel?.(event)
  const handleWheel = (event: WheelEvent) => props.onWheel?.(event)
  const handleKeyDown = (event: KeyboardEvent) => props.onKeyDown?.(event)

  const plain = () => local.variant === 'plain'

  /** 不可点击：disabled 或 loading，两者都拦住 click / Not clickable: disabled or loading, both of which block click */
  const busy = () => local.disabled || local.loading

  /**
   * 透传给 vendor / 原生元素的属性，原样转发；
   * aria-busy 由 vendor 依据 loading 统一写入（2.0.31 起），不再在这里合并
   * Attributes forwarded to the vendor or the native element as-is; aria-busy is written
   * by the vendor from the loading option since 2.0.31, so it is no longer merged here.
   */
  const forwardAttrs = () => rest as Record<string, string | number | boolean | null | undefined>

  /** 按钮内容：加载图标在前，children 在后 / Button content: the loading icon first, then children */
  const buttonContent = () => (
    <>
      <Show when={local.loading}>
        <Icon name="loading" size="sm" spin class="ew-btn__loading" />
      </Show>
      {local.children}
    </>
  )

  /** 形状类名：圆形、仅图标，plain 额外补尺寸类 / Shape tokens: circle, icon-only and a plain-only size token */
  const shapeTokens = () => {
    const tokens: string[] = []
    if (local.shape === 'circle') tokens.push('ew-btn--circle')
    if (local.iconOnly) tokens.push('ew-btn--icon')
    // 保留库内 loading 类作为稳定钩子；vendor 还会额外写 ewcp-button--loading
    // Keep the library loading class as a stable hook; the vendor also adds ewcp-button--loading
    if (local.loading) tokens.push('ew-btn--loading')
    // plain 没有 vendor 的尺寸类，自己补一个供圆形尺寸使用 / plain has no vendor size class, so add one for circle sizing
    if (plain() && local.size) tokens.push(`ew-btn--${local.size}`)
    return tokens
  }

  warnMissingLabel(local.iconOnly, props['aria-label'])

  // 原生 button 禁用后不会派发 click，链接形态与 loading 需要自己拦住
  // A disabled native button dispatches no click, so the link form and loading need their own guard
  const handleClick = (event: MouseEvent) => {
    if (busy()) {
      event.preventDefault()
      return
    }
    props.onClick?.(event)
  }

  /**
   * 类名同步：交给 vendor 的 setClassName，只增删它管理的部分，
   * 基础类、状态类与宿主后加的类不会被误删
   * Class syncing goes through the vendor's setClassName, which only adds or removes the
   * classes it manages and never touches base classes, state classes or host-added ones.
   */
  const syncClass = () => {
    instance?.setClassName(instanceClassName())
  }

  /** 内层按钮的完整类名：基础类 + 形状 + class + classList / Full inner-button classes: base, shape, class and classList */
  const instanceClassName = () =>
    cn('ew-btn', shapeTokens().join(' '), local.class, enabledClassList(local.classList).join(' '))

  const currentSignature = () =>
    [local.href === undefined ? 'button' : 'a', local.href ?? '', local.target ?? '', local.rel ?? ''].join('|')

  const createInstance = () => {
    if (!hostEl) return
    const attrs = forwardAttrs()
    signature = currentSignature()

    instance = new RawButton({
      text: contentEl,
      type: toRawType(local.variant),
      size: toRawSize(local.size),
      disabled: local.disabled ?? false,
      loading: local.loading ?? false,
      block: local.block ?? false,
      nativeType: local.type ?? 'button',
      href: local.href,
      target: local.target,
      rel: local.rel,
      prefix: UI_PREFIX,
      className: instanceClassName(),
      attrs,
      // disabled / loading 的点击拦截由 vendor 处理，这里只转发业务回调
      // The vendor blocks clicks while disabled or loading, so only the consumer callback is forwarded here
      onClick: (event: MouseEvent) => props.onClick?.(event),
    } satisfies ButtonComponentOptions)
    instance.mount(hostEl)
    const element = instance.getElement()
    on(element, 'mousedown', handleMouseDown as EventListener)
    on(element, 'mouseenter', handleMouseEnter as EventListener)
    on(element, 'pointermove', handlePointerMove as EventListener)
    on(element, 'pointerdown', handlePointerDown as EventListener)
    on(element, 'pointerup', handlePointerUp as EventListener)
    on(element, 'pointercancel', handlePointerCancel as EventListener)
    on(element, 'wheel', handleWheel as EventListener)
    on(element, 'keydown', handleKeyDown as EventListener)
    if (element) local.ref?.(element as HTMLButtonElement | HTMLAnchorElement)
  }

  const destroyInstance = () => {
    const element = instance?.getElement()
    off(element, 'mousedown', handleMouseDown as EventListener)
    off(element, 'mouseenter', handleMouseEnter as EventListener)
    off(element, 'pointermove', handlePointerMove as EventListener)
    off(element, 'pointerdown', handlePointerDown as EventListener)
    off(element, 'pointerup', handlePointerUp as EventListener)
    off(element, 'pointercancel', handlePointerCancel as EventListener)
    off(element, 'wheel', handleWheel as EventListener)
    off(element, 'keydown', handleKeyDown as EventListener)
    instance?.destroy()
    instance = undefined
  }

  onMount(() => {
    if (!hostEl) return
    // 清掉 SSR 静态标记，避免与 vendor 实例重复渲染
    // Clear the SSR static markup so it does not duplicate the vendor instance output
    hostEl.innerHTML = ''
    contentEl = document.createElement('span')
    contentEl.className = cn('ew-btn__content', local.contentClass)
    // 用 insert 建立响应式插入，children 变化时（含纯文本、加载图标）能实时更新；
    // 服务端只输出静态文字，这里真实的 children 节点必须脱离水合上下文创建，
    // 否则会去注册表里找并不存在的 hydration key，把后面所有节点挤错位。
    // insert creates a reactive insertion so children changes (including plain text and the
    // loading icon) update live. The server only emits static text, so these real child nodes
    // must be created outside the hydration context: otherwise they look up hydration keys that
    // were never emitted and shift every following node out of place.
    disposeContent = createRoot(dispose => {
      withoutHydration(() => insert(contentEl!, () => buttonContent()))
      return dispose
    })
    createInstance()
  })

  createEffect(() => {
    // contentClass 变化时同步内容层类名 / Sync the content layer class when contentClass changes
    if (contentEl) contentEl.className = cn('ew-btn__content', local.contentClass)
    // 读取依赖，保证 href / target / rel 变化能被追踪
    // Read the dependencies so changes to href / target / rel are tracked
    const next = currentSignature()
    if (!instance) return
    if (next !== signature) {
      destroyInstance()
      createInstance()
      return
    }
    instance.setType(toRawType(local.variant))
    instance.setSize(toRawSize(local.size))
    instance.setDisabled(local.disabled ?? false)
    instance.setLoading(local.loading ?? false)
    instance.setBlock(local.block ?? false)
    instance.setNativeType(local.type ?? 'button')
    instance.setAttrs(forwardAttrs())
    syncClass()
  })

  onCleanup(() => {
    destroyInstance()
    disposeContent?.()
    disposeContent = undefined
    contentEl = undefined
  })

  /**
   * plain：直出原生 button / a。
   * 不建 vendor 实例、不加宿主与内容 span，DOM 与手写原生按钮一致，
   * 因此使用方的 grid / flex 布局与自定义类可以原样生效。
   * plain: renders a native button / a directly.
   * No vendor instance, host span or content span is created, so the DOM matches a
   * hand-written native button and the consumer's grid / flex layout and custom
   * classes apply as-is.
   */
  const plainElement = () => {
    // role 在本组件里是宽松的 string，展开到原生元素时按 DOM 属性类型收敛；
    // ref 与指针 / 滚轮事件由下面显式绑定，方便拿到真实原生元素
    // role is a loose string in this component and is narrowed to DOM attribute types
    // when spread onto the native element; ref and the pointer / wheel events are bound
    // explicitly below so consumers get the real native element
    const attrs = rest as Omit<JSX.HTMLAttributes<HTMLElement>, 'ref'>

    if (local.href !== undefined) {
      return (
        <a
          {...attrs}
          ref={local.ref}
          class={cn('ew-btn-plain', shapeTokens().join(' '), local.class)}
          classList={local.classList}
          style={local.style}
          href={local.href}
          target={local.target}
          rel={local.rel}
          aria-disabled={local.disabled ? 'true' : undefined}
          aria-busy={local.loading ? 'true' : undefined}
          onClick={handleClick}
          onMouseDown={handleMouseDown}
          onMouseEnter={handleMouseEnter}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onWheel={handleWheel}
          onKeyDown={handleKeyDown}
        >
          {buttonContent()}
        </a>
      )
    }

    return (
      <button
        {...attrs}
        ref={local.ref}
        class={cn('ew-btn-plain', shapeTokens().join(' '), local.class)}
        classList={local.classList}
        style={local.style}
        type={local.type ?? 'button'}
        disabled={local.disabled}
        aria-busy={local.loading ? 'true' : undefined}
        onClick={handleClick}
        onMouseDown={handleMouseDown}
        onMouseEnter={handleMouseEnter}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onWheel={handleWheel}
        onKeyDown={handleKeyDown}
      >
        {buttonContent()}
      </button>
    )
  }

  // plain 是设计期选择，形态在首帧确定
  // plain is a design-time choice, so the form is fixed on the first frame
  if (plain()) return plainElement()

  // 服务端：输出 vendor 的静态标记，首屏即有按钮与文字
  // Server: emit the vendor static markup so the button and its text are present on first paint
  if (isServer) {
    return (
      <span
        class={cn('ew-btn-host', local.hostClass)}
        style={local.style}
        innerHTML={RawButton.renderStatic(
          withStaticPrefix({
            text: staticText(local.children),
            type: toRawType(local.variant),
            size: toRawSize(local.size),
            disabled: local.disabled ?? false,
            loading: local.loading ?? false,
            block: local.block ?? false,
            nativeType: local.type ?? 'button',
            href: local.href,
            target: local.target,
            rel: local.rel,
            className: instanceClassName(),
            attrs: forwardAttrs(),
          } satisfies ButtonComponentOptions),
        )}
      />
    )
  }

  return (
    <span
      class={cn('ew-btn-host', local.hostClass)}
      style={local.style}
      ref={el => {
        hostEl = el
      }}
    />
  )
}
