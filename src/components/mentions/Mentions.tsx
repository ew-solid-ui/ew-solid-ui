import { For, Show, createMemo, createSignal, onCleanup, splitProps, type JSX } from 'solid-js'
import { isServer } from 'solid-js/web'
import { isString } from '@ew-color-picker/utils'
import { Button } from '../button'
import { TextareaField } from '../field'
import { useDismiss } from '../../headless/useDismiss'
import { useDropUp } from '../../headless/useDropUp'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { createFrameScheduler } from '../../utils/dom'

export interface MentionItem {
  key: string
  label?: JSX.Element | string
  /** 插入文本与过滤关键字，缺省用 label / Text inserted and used as the filter keyword; falls back to label */
  value?: string
  disabled?: boolean
}

export interface MentionsProps {
  value: string
  onChange?: (value: string) => void
  items: MentionItem[]
  /** 触发字符，默认 @ / Trigger character, defaults to @ */
  trigger?: string
  placeholder?: string
  rows?: number
  disabled?: boolean
  onSelect?: (item: MentionItem, value: string) => void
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

const textOf = (item: MentionItem) =>
  item.value ?? (isString(item.label) ? item.label : item.key)

/** 提及输入：TextareaField + 触发字符下拉，键盘上下 / Enter 选择 / Mention input: TextareaField plus a trigger dropdown, with arrow keys and Enter to pick */
export function Mentions(props: MentionsProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'value',
    'onChange',
    'items',
    'trigger',
    'placeholder',
    'rows',
    'disabled',
    'onSelect',
    'appendTo',
    'class',
  ])

  const [open, setOpen] = createSignal(false)
  const [query, setQuery] = createSignal('')
  const [active, setActive] = createSignal(0)
  const [tokenStart, setTokenStart] = createSignal(-1)
  let rootEl: HTMLDivElement | undefined
  let panelEl: HTMLDivElement | undefined

  const trigger = () => local.trigger ?? '@'

  const { setRootRef } = useDismiss({
    enabled: open,
    onDismiss: () => setOpen(false),
    ignoreSelector: '[data-ew-popover]',
  })

  // 面板靠近视口底部时向上翻转，间距与 CSS 的 4px 一致；appendTo 决定就地定位还是挂到 body
  // Flips up near the viewport bottom with the 4px gap from CSS; appendTo picks in-place or body
  const { setRootEl, dropUp, teleported, panelStyle } = useDropUp(
    // 与 Show 的可见条件保持一致：disabled 抖动重建面板时要重新挂载并登记层级
    // Mirrors the Show condition so a disabled toggle that rebuilds the panel re-registers the layer
    () => open() && !local.disabled,
    '.ew-mentions__panel',
    () => 'start',
    4,
    {
      appendTo: () =>
        local.appendTo === undefined ? (isServer ? false : document.body) : local.appendTo,
      panel: () => panelEl,
      // 面板整行贴合输入区：旧 CSS 的 width: 100% 挂到 body 后会按视口解析
      // The panel spans the trigger: the old width: 100% resolved against the viewport on body
      matchWidth: 'width',
    },
  )

  const filtered = createMemo(() => {
    const keyword = query().toLowerCase()
    if (!keyword) return local.items
    return local.items.filter(item => textOf(item).toLowerCase().includes(keyword))
  })

  /** 从光标位置向前找触发字符；触发符前必须是行首或空白，避免邮箱等误触发 / Scan backwards from the caret for the trigger character; it must sit at the line start or after whitespace so emails do not trigger it */
  const detect = (el: HTMLTextAreaElement) => {
    const caret = el.selectionStart ?? 0
    const before = el.value.slice(0, caret)
    const index = before.lastIndexOf(trigger())
    if (index < 0) return null
    const token = before.slice(index + trigger().length)
    if (/[\s\n]/.test(token)) return null
    const prev = before[index - 1]
    if (prev && !/\s/.test(prev)) return null
    return { start: index, query: token, caret }
  }

  const onInput = (value: string, event: Event) => {
    const el = event.currentTarget as HTMLTextAreaElement
    local.onChange?.(value)
    const found = detect(el)
    if (!found) {
      setOpen(false)
      return
    }
    setTokenStart(found.start)
    setQuery(found.query)
    setActive(0)
    setOpen(true)
  }

  // 同一帧内的聚焦动作合并处理，统一走 createFrameScheduler / Coalesce focus work into one frame through createFrameScheduler
  let pendingFocus: (() => void) | undefined
  const focusScheduler = createFrameScheduler(() => {
    const action = pendingFocus
    pendingFocus = undefined
    action?.()
  })
  onCleanup(() => focusScheduler.cancel())

  const pick = (item: MentionItem) => {
    if (item.disabled) return
    const el = rootEl?.querySelector('textarea')
    if (!el) return
    const start = tokenStart()
    if (start < 0) return
    const caret = el.selectionStart ?? el.value.length
    const insert = `${trigger()}${textOf(item)} `
    const next = el.value.slice(0, start) + insert + el.value.slice(caret)
    local.onChange?.(next)
    local.onSelect?.(item, next)
    setOpen(false)
    const pos = start + insert.length
    pendingFocus = () => {
      el.focus()
      el.setSelectionRange(pos, pos)
    }
    focusScheduler.schedule()
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (!open()) return
    if (event.key === 'Escape') {
      setOpen(false)
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive(index => Math.min(index + 1, Math.max(filtered().length - 1, 0)))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive(index => Math.max(index - 1, 0))
    } else if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      const item = filtered()[active()]
      if (item) pick(item)
    }
  }

  return (
    <div
      ref={el => {
        rootEl = el
        setRootEl(el)
        setRootRef(el)
      }}
      class={cn('ew-mentions', local.class)}
    >
      <TextareaField
        value={local.value}
        rows={local.rows ?? 3}
        placeholder={local.placeholder}
        disabled={local.disabled}
        onInput={onInput}
        onKeyDown={onKeyDown}
      />
      <Show when={open() && !local.disabled}>
        <div
          ref={el => (panelEl = el)}
          class="ew-mentions__panel"
          classList={{
            'ew-mentions__panel--top': dropUp(),
            'ew-mentions__panel--teleported': teleported(),
          }}
          style={teleported() ? panelStyle() : undefined}
          data-ew-popover
        >
          <Show
            when={filtered().length > 0}
            fallback={<div class="ew-mentions__empty">{t.mentions.empty}</div>}
          >
            <ul class="ew-mentions__list" role="listbox">
              <For each={filtered()}>
                {(item, index) => (
                  <li>
                    <Button
                      variant="text"
                      role="option"
                      aria-selected={index() === active()}
                      class={cn('ew-mentions__option', {
                        'ew-mentions__option--active': index() === active(),
                      })}
                      disabled={item.disabled}
                      onMouseDown={event => event.preventDefault()}
                      onMouseEnter={() => setActive(index())}
                      onClick={() => pick(item)}
                    >
                      {item.label ?? textOf(item)}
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
