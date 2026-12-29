import { createEffect, createSignal, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { render, isServer } from 'solid-js/web'
import {
  Select as RawSelect,
  type SelectOption as RawSelectOption,
  type SelectOptions,
} from '@ew-color-picker/select'
import { getViewportBounds, isFunction } from '@ew-color-picker/utils'
import { useLocale } from '../../locale'
import { type SelectOption } from '../../headless/useSelect'
import { useFormItemContext, useFormItemControlId, useFormItemField } from '../form/FormItemContext'
import { cn } from '../../utils/cn'
import { UI_PREFIX, withStaticPrefix } from '../../utils/prefix'

export type { SelectOption }

/** 透传给 @ew-color-picker/select 的其余选项；options 已被选项列表占用 / Extra options forwarded to @ew-color-picker/select; the options prop already holds the item list */
export type SelectVendorOptions = Omit<
  SelectOptions,
  | 'value'
  | 'items'
  | 'placeholder'
  | 'disabled'
  | 'size'
  | 'prefix'
  | 'className'
  | 'filterable'
  | 'remote'
  | 'searchDelay'
  | 'searchPosition'
  | 'emptyText'
  | 'noMatchText'
  | 'loading'
  | 'loadingText'
  | 'onSearch'
  | 'onChange'
>

export interface SelectProps {
  /** 受控值；放在带 name 的 FormItem 里时可省略 / Controlled value; can be omitted inside a named FormItem */
  value?: string
  options: SelectOption[]
  /** 触发器按钮的 id；未传时复用 FormItemContext 的 controlId / Trigger button id; falls back to the FormItemContext controlId */
  id?: string
  placeholder?: string
  onSelect?: (value: string) => void
  /** onSelect 的兼容别名，与它同步触发 / Compatibility alias for onSelect, fired together with it */
  onChange?: (value: string) => void
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
  full?: boolean
  /** 自定义选项/选中项的展示内容 / Custom renderer for option and selected-value content */
  renderLabel?: (option: SelectOption) => JSX.Element
  /** 开启搜索过滤 / Enable search filtering */
  filterable?: boolean
  /** 关键词变化回调；remote 模式下由使用方自行过滤 options / Search-query callback; in remote mode the consumer filters options */
  onSearch?: (query: string) => void
  /** 远程搜索：本地不过滤，只触发 onSearch / Remote search: no local filtering, only fire onSearch */
  remote?: boolean
  /** 搜索防抖（ms），默认 300 / Search debounce in ms, defaults to 300 */
  searchDelay?: number
  /** 搜索框位置，默认 trigger / Search input position, defaults to trigger */
  searchPosition?: 'trigger' | 'dropdown' | 'all'
  /** 无数据文案，默认取 locale / Empty-state text, defaults to locale */
  emptyText?: string
  /** 搜索无匹配文案，默认取 locale / No-match text, defaults to locale */
  noMatchText?: string
  /** 加载态 / Loading state */
  loading?: boolean
  /** 加载中文案，默认取 locale / Loading text, defaults to locale */
  loadingText?: string
  /**
   * 浮层挂载节点：默认 `document.body`，避免被 Card / Table 这类 `overflow: hidden` 的祖先裁掉；
   * 传 `false` 回到就地定位（需要浮层跟着触发器所在滚动容器一起滚时用）。
   * 注意：放在 Popover / Dropdown 这类点击外部即关闭的浮层里时，挂到 body 的面板会被父浮层当成外部点击，
   * 这种嵌套场景请传 `false`。
   * Where the popup mounts: defaults to `document.body` so ancestors such as Card / Table with
   * `overflow: hidden` do not clip it. Pass `false` to keep it in place.
   * Note: inside a Popover / Dropdown that closes on outside clicks, a body-mounted panel counts as
   * an outside click for that parent, so pass `false` in that nesting case.
   */
  appendTo?: HTMLElement | string | false
  /**
   * 透传给 @ew-color-picker/select 的其余选项（options 已被选项列表占用）。
   * 例如 clearable / tooltip / appendTo / popperClass / dropdownClass / name / required /
   * filterMethod / onOpen / onClose / onOpenChange。
   * value / items 等受控项请用上面的专用属性，它们会在运行时同步。
   * Extra options forwarded to @ew-color-picker/select (the options prop holds the item list).
   * Use the dedicated props above for controlled values because they sync at runtime.
   */
  vendorOptions?: SelectVendorOptions
  class?: string
}

const toRawSize = (size?: SelectProps['size']) =>
  size === 'sm' ? 'small' : size === 'lg' ? 'large' : 'default'

/** 给元素型 appendTo 分配稳定 id，便于放进实例签名 / Stable ids for element appendTo targets so they can join the instance signature */
const appendToIds = new WeakMap<HTMLElement, number>()
let appendToSeed = 0

/**
 * 下拉选择：下拉结构、键盘导航、ARIA、浮层定位全部由 @ew-color-picker/select 提供，
 * Select: dropdown structure, keyboard navigation, ARIA and popup positioning all come from @ew-color-picker/select,
 * 本组件负责把 options（含 renderLabel）渲染成节点并同步受控值。
 * while this component renders options (including renderLabel) into nodes and keeps the controlled value in sync.
 */
export function Select(props: SelectProps) {
  const t = useLocale()
  const formItem = useFormItemContext()
  const formField = useFormItemField()
  const [local] = splitProps(props, [
    'value',
    'options',
    'id',
    'placeholder',
    'onSelect',
    'onChange',
    'disabled',
    'size',
    'full',
    'renderLabel',
    'filterable',
    'onSearch',
    'remote',
    'searchDelay',
    'searchPosition',
    'emptyText',
    'noMatchText',
    'loading',
    'loadingText',
    'appendTo',
    'vendorOptions',
    'class',
  ])

  let hostEl: HTMLSpanElement | undefined
  let instance: RawSelect | undefined
  let itemDisposers: Array<() => void> = []
  // 尺寸 / class 变化没有对应 setter，需要重建 / Size and class changes have no setters, so the instance must be rebuilt
  let signature = ''
  // vendor 的 setDisabled(false) 会写成 disabled="false"（仍被浏览器视为禁用），需要手动清理 / The vendor's setDisabled(false) writes disabled="false" (still treated as disabled by the browser), so it must be cleaned up manually
  let lastDisabled: boolean | undefined
  /**
   * setPlaceholder / setLoading 没有等值判断，而 setLoading 内部会 renderOptions() 重建全部选项节点。
   * 表单状态刷新会让下面的同步 effect 重跑，若无条件调用，按下与松开之间选项节点就被换掉，
   * 浏览器不再派发 click，表现为「点一次不生效、要点两次」。这里记住上次的值，只在真正变化时下发。
   * setPlaceholder / setLoading do not compare values, and setLoading rebuilds every option node through
   * renderOptions(). Form state churn re-runs the sync effect below, so calling them unconditionally
   * replaces the option nodes between pointerdown and pointerup, which makes the browser skip the click
   * (the "needs two clicks" symptom). Remember the last value and only push real changes.
   */
  let lastPlaceholder: string | undefined
  let lastLoading: boolean | undefined
  const [open, setOpen] = createSignal(false)

  /** 触发器 id：显式传入优先，其次复用 FormItem 生成的 controlId / Trigger id: explicit prop first, then the FormItem controlId */
  const controlId = () => local.id ?? formItem?.controlId
  /** 显式 value 优先，其次取 FormItem 字段值 / Explicit value wins, then the FormItem field value */
  const value = () =>
    local.value !== undefined ? local.value : String(formField?.value() ?? '')
  /** 显式 value 表示调用方接管，不再写入表单 / An explicit value means the caller owns it, so the form is not written */
  const bound = () => (local.value === undefined ? formField : undefined)

  /**
   * 浮层可能被 appendTo 移到 body，用触发器上的 aria-controls 定位当前实例的浮层，
   * 不用 class 拼选择器（自定义 class 可能含特殊字符），也不会误匹配其它 Select。
   * The popup may be portaled to body; locate this instance's popup through the trigger's
   * aria-controls instead of building a class selector, which can break on special characters
   * and could match another Select.
   */
  const dropdownElement = () => {
    const id = hostEl?.querySelector<HTMLElement>('[aria-controls]')?.getAttribute('aria-controls')
    return id ? document.getElementById(id) : null
  }
  const focusScope = (node: EventTarget | null) => {
    const el = node as HTMLElement | null
    if (!el || typeof el.closest !== 'function') return null
    if (hostEl?.contains(el)) return hostEl
    const dropdown = dropdownElement()
    if (dropdown && (dropdown === el || dropdown.contains(el))) return dropdown
    return null
  }

  createEffect(() => {
    const binding = bound()
    if (!binding || isServer) return
    const handle = (event: FocusEvent) => {
      if (!focusScope(event.target)) return
      if (focusScope(event.relatedTarget)) return
      binding.onBlur()
    }
    document.addEventListener('focusout', handle)
    onCleanup(() => document.removeEventListener('focusout', handle))
  })

  // 显式 id 同步给 FormItem 的 label for / Forward an explicit id to the FormItem label for
  useFormItemControlId(() => local.id)

  /** 合并 vendorOptions.attrs 与 id，透传到触发器按钮 / Merge vendorOptions.attrs with id for the trigger button */
  const resolveAttrs = () => {
    const attrs = { ...(local.vendorOptions?.attrs ?? {}) }
    const id = controlId()
    if (id) attrs.id = id
    return Object.keys(attrs).length > 0 ? attrs : undefined
  }

  /**
   * 浮层挂到 body 后由 vendor 用 fixed 定位，只在打开时算一次，
   * 页面滚动或视口变化就需要按触发器重新贴一次；方法在 vendor 里是私有的，这里只做类型收窄。
   * A portalled dropdown is placed with fixed coordinates once on open, so scrolling or resizing
   * needs it re-anchored to the trigger; the vendor keeps the method private, so narrow the type.
   */
  const repositionDropdown = () => {
    ;(instance as unknown as { positionDropdown?: () => void } | undefined)?.positionDropdown?.()
  }

  /** 浮层打开时比较上下空间，写下展开方向与可用高度，空间不足时内部滚动 / When open, compare the space above and below and write the direction and available height so a short viewport scrolls inside */
  const measureDropdown = () => {
    const root = instance?.getElement()
    const trigger = root?.querySelector<HTMLElement>('.ewcp-select__trigger')
    if (!root || !trigger) return
    const dropdown = dropdownElement()
    const bounds = getViewportBounds()
    // 已挂到 body：定位交给 vendor，方向由它按视口算，这里补高度上限、贴回触发器并搬过来主题变量
    // Portalled to body: the vendor decides the direction, so cap the height, re-anchor on scroll
    // and carry the theme variables over from the host
    if (dropdown?.classList.contains('ewcp-select__dropdown--teleported')) {
      root.classList.remove('ewcp-select--dropup')
      root.style.removeProperty('--ew-dropup-max-height')
      repositionDropdown()
      const computed = getComputedStyle(root)
      for (const name of ['--ew-select-bg', '--ew-select-border']) {
        const value = computed.getPropertyValue(name).trim()
        if (value) dropdown.style.setProperty(name, value)
        else dropdown.style.removeProperty(name)
      }
      const room = Math.max(0, bounds.bottom - dropdown.getBoundingClientRect().top - 4)
      dropdown.style.maxHeight = `${Math.min(200, room)}px`
      return
    }
    const anchor = trigger.getBoundingClientRect()
    const below = Math.max(0, bounds.bottom - anchor.bottom - 4)
    const above = Math.max(0, anchor.top - bounds.top - 4)
    const dropUp = below < 160 && above > below
    root.classList.toggle('ewcp-select--dropup', dropUp)
    root.style.setProperty('--ew-dropup-max-height', `${dropUp ? above : below}px`)
  }

  createEffect(() => {
    if (!open()) {
      const root = instance?.getElement()
      root?.classList.remove('ewcp-select--dropup')
      root?.style.removeProperty('--ew-dropup-max-height')
      return
    }
    const frame = requestAnimationFrame(measureDropdown)
    // 滚动或视口变化后重新测量，避免页面滚动后高度停留在旧值 / Re-measure on scroll or resize so the height does not go stale after scrolling
    window.addEventListener('scroll', measureDropdown, true)
    window.addEventListener('resize', measureDropdown)
    onCleanup(() => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', measureDropdown, true)
      window.removeEventListener('resize', measureDropdown)
    })
  })

  /**
   * 浮层挂载点：显式 appendTo 优先，其次沿用 vendorOptions.appendTo，最后默认挂到 body；
   * 传 false 表示就地定位，返回 undefined 让 vendor 保留原有定位。
   * Popup mount target: an explicit appendTo wins, then vendorOptions.appendTo, then body;
   * false means in-place positioning and yields undefined so the vendor keeps its own layout.
   */
  const resolveAppendTo = (): HTMLElement | string | undefined => {
    const value = local.appendTo === undefined ? local.vendorOptions?.appendTo : local.appendTo
    if (value === false) return undefined
    return value ?? (isServer ? undefined : document.body)
  }

  const appendToSignature = () => {
    const value = resolveAppendTo()
    if (!value) return 'none'
    if (typeof value === 'string') return value
    // 元素本身无法进签名，用稳定的自增 id 区分，切换挂载容器时才会重建实例
    // Elements cannot go into a string signature, so tag each with a stable id to rebuild when the target changes
    let id = appendToIds.get(value)
    if (!id) {
      id = ++appendToSeed
      appendToIds.set(value, id)
    }
    return `el:${id}`
  }

  /** 同步禁用态，并修正 vendor 对 disabled="false" 的处理 / Sync the disabled state and fix the vendor's disabled="false" handling */
  const applyDisabled = (disabled: boolean) => {
    if (!instance || lastDisabled === disabled) return
    lastDisabled = disabled
    instance.setDisabled(disabled)
    if (!disabled) {
      instance.getElement()?.querySelector<HTMLElement>('[disabled]')?.removeAttribute('disabled')
    }
  }

  const optionsSignature = () =>
    JSON.stringify(
      local.options.map(option => [option.value, option.label, option.disabled ?? false]),
    ) + String(!!local.renderLabel)

  const vendorSignature = () =>
    JSON.stringify(local.vendorOptions ?? {}, (_key, value) =>
      isFunction(value) ? '[fn]' : value,
    )

  const currentSignature = () =>
    optionsSignature() +
    '|' +
    toRawSize(local.size) +
    '|' +
    (local.class ?? '') +
    '|' +
    (controlId() ?? '') +
    '|' +
    appendToSignature() +
    // 以下选项没有对应 setter，变化时需要重建实例 / These options have no setters, so the instance must be rebuilt when they change
    '|' +
    JSON.stringify([
      local.filterable ?? false,
      local.remote ?? false,
      local.searchDelay ?? null,
      local.searchPosition ?? 'trigger',
      local.emptyText ?? '',
      local.noMatchText ?? '',
      local.loadingText ?? '',
    ]) +
    '|' +
    vendorSignature()

  const buildItems = (): RawSelectOption[] => {
    itemDisposers.forEach(dispose => dispose())
    itemDisposers = []
    return local.options.map(option => {
      // renderLabel 或富文本 label 都需要真实节点，交给 Solid 渲染并保持响应式 / renderLabel and rich-text labels both need real nodes, so Solid renders them and keeps them reactive
      const node = document.createElement('span')
      node.className = 'ew-select__label-content'
      itemDisposers.push(render(() => local.renderLabel?.(option) ?? option.label, node))
      return {
        label: node,
        value: option.value,
        disabled: option.disabled,
      }
    })
  }

  const createInstance = () => {
    if (!hostEl) return
    signature = currentSignature()
    setOpen(false)
    instance = new RawSelect({
      // 使用方传入的底层选项优先，受控项与回调仍由本组件接管
      // Caller options win, while controlled values and callbacks stay owned by this component
      ...(local.vendorOptions ?? {}),
      attrs: resolveAttrs(),
      value: value(),
      items: buildItems(),
      placeholder: local.placeholder ?? t.select.placeholder,
      disabled: local.disabled ?? false,
      size: toRawSize(local.size),
      prefix: UI_PREFIX,
      className: local.class,
      // 默认挂到 body，避免被 overflow: hidden 的祖先裁掉 / Default to body so overflow: hidden ancestors cannot clip it
      appendTo: resolveAppendTo(),
      // 清空按钮默认不引入；长文本 tooltip 默认开启，只在内容被截断时出现，可由 vendorOptions 覆盖
      // No clear button by default; the long-text tooltip is on and only appears when the text is truncated,
      // and both can be overridden through vendorOptions
      clearable: local.vendorOptions?.clearable ?? false,
      tooltip: local.vendorOptions?.tooltip ?? true,
      filterable: local.filterable ?? false,
      remote: local.remote ?? false,
      searchDelay: local.searchDelay,
      searchPosition: local.searchPosition,
      emptyText: local.emptyText ?? t.select.empty,
      noMatchText: local.noMatchText ?? t.select.noMatch,
      loading: local.loading ?? false,
      loadingText: local.loadingText ?? t.select.loading,
      onSearch: query => local.onSearch?.(query),
      onOpenChange: next => {
        setOpen(next)
        local.vendorOptions?.onOpenChange?.(next)
      },
      onChange: next => {
        bound()?.onInput(String(next))
        local.onSelect?.(String(next))
        // onChange 是 onSelect 的命名别名，两者同步触发 / onChange is the naming alias of onSelect and fires together with it
        local.onChange?.(String(next))
      },
      // vendor 的清空只回调 onClear，受控值与表单值都要在这里回写，否则清空后表单还留着旧值
      // The vendor's clear only calls onClear, so the controlled value and the form value are written back here,
      // otherwise the form keeps the stale value after clearing
      onClear: () => {
        bound()?.onInput('')
        local.onSelect?.('')
        local.onChange?.('')
        local.vendorOptions?.onClear?.()
      },
    } satisfies SelectOptions)
    instance.mount(hostEl)
    lastDisabled = local.disabled ?? false
    lastPlaceholder = local.placeholder ?? t.select.placeholder
    lastLoading = local.loading ?? false
  }

  const destroyInstance = () => {
    instance?.destroy()
    instance = undefined
    itemDisposers.forEach(dispose => dispose())
    itemDisposers = []
  }

  onMount(() => {
    if (!hostEl) return
    // 清掉 SSR 静态标记，避免与 vendor 实例重复渲染 / Clear the SSR static markup so it does not duplicate the vendor instance
    hostEl.innerHTML = ''
    createInstance()
  })

  createEffect(() => {
    // 读取依赖，保证 options / size / class 变化能被追踪 / Read the dependencies so options, size and class changes are tracked
    const next = currentSignature()
    if (!instance) return
    if (next !== signature) {
      destroyInstance()
      createInstance()
      return
    }
    if (instance.getValue() !== value()) instance.setValue(value(), false)
    const placeholder = local.placeholder ?? t.select.placeholder
    if (placeholder !== lastPlaceholder) {
      lastPlaceholder = placeholder
      instance.setPlaceholder(placeholder)
    }
    const loading = local.loading ?? false
    if (loading !== lastLoading) {
      lastLoading = loading
      instance.setLoading(loading)
    }
    applyDisabled(local.disabled ?? false)
  })

  onCleanup(() => {
    destroyInstance()
  })

  // 服务端：输出静态下拉触发器与选项，renderLabel 的富内容不参与序列化 / Server side: emit a static trigger and options; rich renderLabel content is not serialized
  if (isServer) {
    return (
      <span
        class={cn('ew-select-host', local.full && 'ew-select-host--full')}
        innerHTML={RawSelect.renderStatic(
          withStaticPrefix({
            ...(local.vendorOptions ?? {}),
            attrs: resolveAttrs(),
            value: value(),
            items: local.options.map(option => ({
              label: option.label,
              value: option.value,
              disabled: option.disabled,
            })),
            placeholder: local.placeholder ?? t.select.placeholder,
            disabled: local.disabled ?? false,
            size: toRawSize(local.size),
            className: local.class,
            // 与运行时保持一致：默认不带清空按钮，长文本 tooltip 默认开启 / Keep parity with runtime: no clear button by default, long-text tooltip on
            clearable: local.vendorOptions?.clearable ?? false,
            tooltip: local.vendorOptions?.tooltip ?? true,
            emptyText: local.emptyText ?? t.select.empty,
            noMatchText: local.noMatchText ?? t.select.noMatch,
            loading: local.loading ?? false,
            loadingText: local.loadingText ?? t.select.loading,
          } satisfies SelectOptions),
        )}
      />
    )
  }

  return (
    <span
      class={cn('ew-select-host', local.full && 'ew-select-host--full')}
      ref={el => {
        hostEl = el
      }}
    />
  )
}
