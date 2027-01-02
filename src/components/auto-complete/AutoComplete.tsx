import { For, Show, createMemo, createSignal, splitProps, type JSX } from 'solid-js'
import { isServer } from 'solid-js/web'
import { Button } from '../button'
import { InputField } from '../field'
import { useDismiss } from '../../headless/useDismiss'
import { useDropUp } from '../../headless/useDropUp'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export interface AutoCompleteOption {
  value: string
  label?: JSX.Element | string
  disabled?: boolean
}

export interface AutoCompleteProps {
  options: AutoCompleteOption[]
  value?: string
  onInput?: (value: string) => void
  onSelect?: (option: AutoCompleteOption) => void
  placeholder?: string
  disabled?: boolean
  /** 自定义过滤，默认按 value 包含匹配（忽略大小写） / Custom filter; defaults to a case-insensitive "contains" match on value */
  filter?: (input: string, option: AutoCompleteOption) => boolean
  /**
   * 面板挂载节点：默认 `document.body`，避免被 Card / Table 这类 `overflow: hidden` 的祖先裁掉；
   * 传 `false` 回到就地定位（需要面板跟着触发器所在滚动容器一起滚时用）。
   * 注意：放在 Popover / Dropdown 这类点击外部即关闭的浮层里时，挂到 body 的面板会被父浮层当成
   * 外部点击，这种嵌套场景请传 `false`。
   * Where the panel mounts: defaults to `document.body` so ancestors such as Card / Table with
   * `overflow: hidden` do not clip it. Pass `false` to keep it in place.
   * Note: inside a Popover / Dropdown that closes on outside clicks, a body-mounted panel counts as
   * an outside click for that parent, so pass `false` in that nesting case.
   */
  appendTo?: HTMLElement | string | false
  class?: string
}

/** 自动完成：输入框 + 下拉候选，支持键盘上下选择与 Enter 确认 / AutoComplete: an input with a dropdown of options, supporting arrow-key navigation and Enter to confirm */
export function AutoComplete(props: AutoCompleteProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'options',
    'value',
    'onInput',
    'onSelect',
    'placeholder',
    'disabled',
    'filter',
    'appendTo',
    'class',
  ])

  const [inner, setInner] = createSignal('')
  const [open, setOpen] = createSignal(false)
  const [active, setActive] = createSignal(-1)

  let rootEl: HTMLDivElement | undefined
  let panelEl: HTMLDivElement | undefined

  const value = () => local.value ?? inner()

  const { setRootRef } = useDismiss({
    enabled: open,
    onDismiss: () => setOpen(false),
    ignoreSelector: '[data-ew-popover]',
  })

  // 面板靠近视口底部时向上翻转，间距与 CSS 的 4px 一致；appendTo 决定就地定位还是挂到 body
  // Flips up near the viewport bottom with the 4px gap from CSS; appendTo picks in-place or body
  const { setRootEl, dropUp, teleported, panelStyle } = useDropUp(
    open,
    '.ew-auto-complete__panel',
    () => 'start',
    4,
    {
      appendTo: () =>
        local.appendTo === undefined ? (isServer ? false : document.body) : local.appendTo,
      panel: () => panelEl,
    },
  )

  // 传送后 left / right: 0 会按视口解析，改成触发器宽度
  // Portalled, `left` / `right: 0` resolve against the viewport, so use the trigger width
  const panelInlineStyle = () => {
    const style = panelStyle()
    const width = rootEl?.offsetWidth
    return width ? { ...style, width: `${width}px` } : style
  }

  const filtered = createMemo(() => {
    const keyword = value().trim().toLowerCase()
    if (!keyword) return local.options
    return local.options.filter(option =>
      local.filter
        ? local.filter(value(), option)
        : option.value.toLowerCase().includes(keyword),
    )
  })

  const update = (next: string) => {
    setInner(next)
    local.onInput?.(next)
    setOpen(true)
    setActive(-1)
  }

  const pick = (option: AutoCompleteOption) => {
    if (option.disabled) return
    setInner(option.value)
    local.onInput?.(option.value)
    local.onSelect?.(option)
    setOpen(false)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (!open() && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      setOpen(true)
      return
    }
    if (event.key === 'Escape') {
      setOpen(false)
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive(index => Math.min(index + 1, filtered().length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive(index => Math.max(index - 1, 0))
    } else if (event.key === 'Enter' && active() >= 0) {
      event.preventDefault()
      const option = filtered()[active()]
      if (option) pick(option)
    }
  }

  return (
    <div
      ref={el => {
        rootEl = el
        setRootEl(el)
        setRootRef(el)
      }}
      class={cn('ew-auto-complete', local.class)}
    >
      <InputField
        value={value()}
        disabled={local.disabled}
        placeholder={local.placeholder}
        onInput={update}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
      />
      <Show when={open() && !local.disabled}>
        <div
          ref={el => (panelEl = el)}
          class="ew-auto-complete__panel"
          classList={{
            'ew-auto-complete__panel--top': dropUp(),
            'ew-auto-complete__panel--teleported': teleported(),
          }}
          style={teleported() ? panelInlineStyle() : undefined}
          data-ew-popover
        >
          <Show
            when={filtered().length > 0}
            fallback={<div class="ew-auto-complete__empty">{t.autoComplete.empty}</div>}
          >
            <ul class="ew-auto-complete__list" role="listbox">
              <For each={filtered()}>
                {(option, index) => (
                  <li>
                    <Button
                      variant="text"
                      role="option"
                      aria-selected={index() === active()}
                      class={cn('ew-auto-complete__option', {
                        'ew-auto-complete__option--active': index() === active(),
                      })}
                      disabled={option.disabled}
                      onMouseDown={event => event.preventDefault()}
                      onMouseEnter={() => setActive(index())}
                      onClick={() => pick(option)}
                    >
                      {option.label ?? option.value}
                    </Button>
                  </li>
                )}
              </For>
            </ul>
          </Show>
        </div>
      </Show>
    </div>
  )
}
