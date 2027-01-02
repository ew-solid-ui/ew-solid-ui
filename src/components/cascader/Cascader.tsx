import { For, Show, createEffect, createSignal, splitProps, type JSX } from 'solid-js'
import { isServer } from 'solid-js/web'
import { Button } from '../button'
import { Icon } from '../icon'
import { useDismiss } from '../../headless/useDismiss'
import { useDropUp } from '../../headless/useDropUp'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export interface CascaderOption {
  value: string
  label: JSX.Element | string
  disabled?: boolean
  children?: CascaderOption[]
}

export interface CascaderProps {
  options: CascaderOption[]
  /** 受控值：从根到叶子的 value 路径 / Controlled value: the value path from root to leaf */
  value?: string[]
  onChange?: (value: string[]) => void
  placeholder?: string
  disabled?: boolean
  clearable?: boolean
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

/** 级联选择：多列面板逐级展开，选中叶子后提交 / Cascader: columns expand level by level and the value is committed once a leaf is picked */
export function Cascader(props: CascaderProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'options',
    'value',
    'onChange',
    'placeholder',
    'disabled',
    'clearable',
    'appendTo',
    'class',
  ])

  const [open, setOpen] = createSignal(false)
  const [path, setPath] = createSignal<string[]>([])
  const [inner, setInner] = createSignal<string[]>([])

  let rootEl: HTMLDivElement | undefined
  let panelEl: HTMLDivElement | undefined

  const value = () => local.value ?? inner()

  const { setRootRef } = useDismiss({
    enabled: open,
    onDismiss: () => setOpen(false),
    ignoreSelector: '[data-ew-popover]',
  })

  // 面板靠近视口底部时向上翻转；appendTo 决定就地定位还是挂到 body
  // Flips up when the panel would run past the viewport bottom; appendTo picks in-place or body
  const { setRootEl, dropUp, teleported, panelStyle } = useDropUp(
    open,
    '.ew-cascader__panel',
    () => 'start',
    undefined,
    {
      appendTo: () =>
        local.appendTo === undefined ? (isServer ? false : document.body) : local.appendTo,
      panel: () => panelEl,
    },
  )

  /**
   * 传送后按 Tab 进不到面板（面板排到了 body 末尾），所以键盘展开时把焦点移进第一列，
   * 收起（Esc / 选中 / 外部点击）再还给触发器；鼠标展开不抢焦点。
   * A portalled panel sits at the end of body, so Tab never reaches it. Opening from the keyboard
   * moves focus into the first column and closing hands it back to the trigger.
   */
  let openByKeyboard = false
  let restoreFocus = false

  const triggerElement = () => rootEl?.querySelector<HTMLElement>('.ew-cascader__trigger')

  /**
   * 原生按钮的键盘激活（Enter / 空格）派发的 click 的 detail 是 0，鼠标点击是 1；
   * 用它区分，避免面板关着时按方向键留下键盘标记、之后鼠标展开被抢焦点。
   * A native button turns Enter / Space into a click with detail 0 while a pointer click carries 1,
   * so keying off it keeps a stray arrow key from stealing focus on a later pointer open.
   */
  const markKeyboardOpen = (event: MouseEvent) => {
    openByKeyboard = event.detail === 0
  }

  createEffect(() => {
    if (open()) {
      if (!openByKeyboard) return
      openByKeyboard = false
      // 列由 For 生成，等本轮渲染结束（微任务）再取第一个可用选项
      // The columns come from For, so wait for this render pass (a microtask) before focusing
      queueMicrotask(() => {
        const options = panelEl?.querySelectorAll<HTMLButtonElement>('[role="option"]')
        const first = options ? Array.from(options).find(option => !option.disabled) : undefined
        if (!first) return
        // preventScroll：第一帧面板还没切到 fixed，浏览器会为了露出焦点元素把页面滚走
        // preventScroll: on the first frame the panel is not fixed yet, and the browser would scroll
        // the page to reveal the focused item
        first.focus({ preventScroll: true })
        restoreFocus = true
      })
      return
    }
    if (!restoreFocus) return
    restoreFocus = false
    triggerElement()?.focus()
  })

  const onPanelKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return
    event.stopPropagation()
    setOpen(false)
  }

  const columns = () => {
    const cols: CascaderOption[][] = [local.options]
    let nodes = local.options
    for (const key of path()) {
      const found = nodes.find(option => option.value === key)
      if (!found?.children?.length) break
      cols.push(found.children)
      nodes = found.children
    }
    return cols
  }

  const labels = () => {
    const result: (JSX.Element | string)[] = []
    let nodes = local.options
    for (const key of value()) {
      const found = nodes.find(option => option.value === key)
      if (!found) break
      result.push(found.label)
      nodes = found.children ?? []
    }
    return result
  }

  const commit = (next: string[]) => {
    setInner(next)
    local.onChange?.(next)
    setOpen(false)
  }

  const pick = (level: number, option: CascaderOption) => {
    if (option.disabled) return
    const next = [...path().slice(0, level), option.value]
    setPath(next)
    if (!option.children?.length) commit(next)
  }

  const toggle = () => {
    if (local.disabled) return
    if (open()) {
      setOpen(false)
      return
    }
    setPath(value())
    setOpen(true)
  }

  const clear = () => {
    setInner([])
    local.onChange?.([])
  }

  return (
    <div
      ref={el => {
        rootEl = el
        setRootEl(el)
        setRootRef(el)
      }}
      class={cn('ew-cascader', local.class)}
    >
      <div class="ew-cascader__field">
        {/* 触发器是输入框外观的复合控件，用 plain 变体接管外观，语义与禁用行为交给 Button / The trigger looks like an input but is a composite control: the plain variant owns the visuals while semantics and disabled behavior come from Button */}
        <Button
          variant="plain"
          class={cn('ew-cascader__trigger', {
            'ew-cascader__trigger--open': open(),
            'ew-cascader__trigger--placeholder': value().length === 0,
            'ew-cascader__trigger--clearable': !!local.clearable && value().length > 0,
          })}
          disabled={local.disabled}
          aria-haspopup="listbox"
          aria-expanded={open()}
          onClick={event => {
            markKeyboardOpen(event)
            toggle()
          }}
        >
          <span class="ew-cascader__value">
            <Show when={labels().length > 0} fallback={local.placeholder ?? t.cascader.placeholder}>
              <For each={labels()}>
                {(label, index) => (
                  <>
                    <Show when={index() > 0}>
                      <span class="ew-cascader__separator">/</span>
                    </Show>
                    <span class="ew-cascader__label">{label}</span>
                  </>
                )}
              </For>
            </Show>
          </span>
          <Icon name="chevron-right" size="sm" class="ew-cascader__arrow" />
        </Button>
        <Show when={local.clearable && value().length > 0}>
          <Button
            variant="ghost"
            size="sm"
            class="ew-cascader__clear"
            aria-label="clear"
            onClick={clear}
          >
            <Icon name="close" size="sm" />
          </Button>
        </Show>
      </div>

      <Show when={open()}>
        <div
          ref={el => (panelEl = el)}
          class="ew-cascader__panel"
          classList={{
            'ew-cascader__panel--top': dropUp(),
            'ew-cascader__panel--teleported': teleported(),
          }}
          style={teleported() ? panelStyle() : undefined}
          onKeyDown={onPanelKeyDown}
          data-ew-popover
        >
          <For each={columns()}>
            {(column, level) => (
              <ul class="ew-cascader__column" role="listbox">
                <Show when={column.length > 0} fallback={<li class="ew-cascader__empty">{t.cascader.empty}</li>}>
                  <For each={column}>
                    {option => (
                      <li>
                        <Button
                          variant="text"
                          role="option"
                          aria-selected={path()[level()] === option.value}
                          class={cn('ew-cascader__option', {
                            'ew-cascader__option--active': path()[level()] === option.value,
                            'ew-cascader__option--selected': value()[level()] === option.value,
                          })}
                          disabled={option.disabled}
                          onClick={() => pick(level(), option)}
                        >
                          <span class="ew-cascader__option-label">{option.label}</span>
                          <Show when={option.children?.length}>
                            <Icon name="chevron-right" size="xs" />
                          </Show>
                        </Button>
                      </li>
                    )}
                  </For>
                </Show>
              </ul>
            )}
          </For>
        </div>
      </Show>
    </div>
  )
}
