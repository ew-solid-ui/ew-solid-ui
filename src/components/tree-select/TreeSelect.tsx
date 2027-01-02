import { Show, createEffect, createMemo, createSignal, splitProps, type JSX } from 'solid-js'
import { isServer } from 'solid-js/web'
import { Button } from '../button'
import { Icon } from '../icon'
import { Tree, type TreeNode } from '../tree'
import { useDismiss } from '../../headless/useDismiss'
import { useDropUp } from '../../headless/useDropUp'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export interface TreeSelectProps {
  data: TreeNode[]
  /** 受控选中 key（单选数组，checkable 时为多选） / Controlled selected keys (single value in an array, multiple when checkable) */
  value?: string[]
  onChange?: (keys: string[]) => void
  placeholder?: string
  disabled?: boolean
  clearable?: boolean
  /** 复选模式：面板内多选并直接回写 / Check mode: multi-select inside the panel, written back immediately */
  checkable?: boolean
  defaultExpandedKeys?: string[]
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

/** 树选择：触发器 + 下拉树，单选选中即关闭，复选实时回写 / Tree select: trigger plus dropdown tree; a single pick closes the panel, checking writes back live */
export function TreeSelect(props: TreeSelectProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'data',
    'value',
    'onChange',
    'placeholder',
    'disabled',
    'clearable',
    'checkable',
    'defaultExpandedKeys',
    'appendTo',
    'class',
  ])

  const [open, setOpen] = createSignal(false)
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
    '.ew-tree-select__panel',
    () => 'start',
    undefined,
    {
      appendTo: () =>
        local.appendTo === undefined ? (isServer ? false : document.body) : local.appendTo,
      panel: () => panelEl,
      // 面板至少与触发器同宽：旧 CSS 的 min-width: 100% 挂到 body 后会按视口解析
      // The panel is at least as wide as the trigger: the old min-width: 100% resolved against the
      // viewport once the panel lived on body
      matchWidth: 'min-width',
    },
  )

  /**
   * 传送后按 Tab 进不到面板（面板排到了 body 末尾），所以键盘展开时主动把焦点移进树，
   * 收起（Esc / 选中 / 外部点击）再还给触发器；鼠标展开不抢焦点。
   * A portalled panel sits at the end of body, so Tab never reaches it. Opening from the keyboard
   * moves focus into the tree and closing hands it back to the trigger; pointer opens leave it.
   */
  let openByKeyboard = false
  let restoreFocus = false

  const triggerElement = () =>
    rootEl?.querySelector<HTMLElement>('.ew-tree-select__trigger') ?? undefined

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
      const first = panelEl?.querySelector<HTMLElement>(
        '.ew-tree__row[tabindex], [tabindex="0"], button:not(:disabled)',
      )
      // preventScroll：第一帧面板还没切到 fixed，浏览器会为了露出焦点元素把页面滚走
      // preventScroll: on the first frame the panel is not fixed yet, and the browser would scroll
      // the page to reveal the focused item
      first?.focus({ preventScroll: true })
      restoreFocus = !!first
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

  const nodeMap = createMemo(() => {
    const map = new Map<string, TreeNode>()
    const walk = (nodes: TreeNode[]) => {
      for (const node of nodes) {
        map.set(node.key, node)
        if (node.children) walk(node.children)
      }
    }
    walk(local.data)
    return map
  })

  const labels = () =>
    value()
      .map(key => nodeMap().get(key)?.title)
      .filter((label): label is JSX.Element | string => label !== undefined)

  const commit = (keys: string[]) => {
    setInner(keys)
    local.onChange?.(keys)
    if (!local.checkable) setOpen(false)
  }

  const clear = () => {
    setInner([])
    local.onChange?.([])
    setOpen(false)
  }

  return (
    <div
      ref={el => {
        rootEl = el
        setRootEl(el)
        setRootRef(el)
      }}
      class={cn('ew-tree-select', local.class)}
    >
      <div class="ew-tree-select__field">
        {/* 触发器是输入框外观的复合控件，用 plain 变体接管外观，语义与禁用行为交给 Button / The trigger looks like an input but is a composite control: the plain variant owns the look, Button keeps the semantics and disabled behavior */}
        <Button
          variant="plain"
          class={cn('ew-tree-select__trigger', {
            'ew-tree-select__trigger--open': open(),
            'ew-tree-select__trigger--placeholder': value().length === 0,
            'ew-tree-select__trigger--clearable': !!local.clearable && value().length > 0,
          })}
          disabled={local.disabled}
          aria-haspopup="tree"
          aria-expanded={open()}
          onClick={event => {
            markKeyboardOpen(event)
            if (!local.disabled) setOpen(!open())
          }}
        >
          <span class="ew-tree-select__value">
            <Show when={value().length > 0} fallback={local.placeholder ?? t.treeSelect.placeholder}>
              {local.checkable
                ? `${t.treeSelect.selectedPrefix} ${value().length}`
                : labels().join(' / ')}
            </Show>
          </span>
          <Icon name="chevron-right" size="sm" class="ew-tree-select__arrow" />
        </Button>
        <Show when={local.clearable && value().length > 0}>
          <Button
            variant="ghost"
            size="sm"
            class="ew-tree-select__clear"
            aria-label={t.treeSelect.clear}
            onClick={clear}
          >
            <Icon name="close" size="sm" />
          </Button>
        </Show>
      </div>

      <Show when={open()}>
        <div
          ref={el => (panelEl = el)}
          class="ew-tree-select__panel"
          classList={{
            'ew-tree-select__panel--top': dropUp(),
            'ew-tree-select__panel--teleported': teleported(),
          }}
          style={teleported() ? panelStyle() : undefined}
          onKeyDown={onPanelKeyDown}
          data-ew-popover
        >
          <Tree
            data={local.data}
            checkable={local.checkable}
            selectedKeys={local.checkable ? [] : value()}
            checkedKeys={local.checkable ? value() : undefined}
            defaultExpandedKeys={local.defaultExpandedKeys}
            onSelect={keys => {
              if (!local.checkable) commit(keys)
            }}
            onCheck={keys => {
              if (local.checkable) commit(keys)
            }}
          />
        </div>
      </Show>
    </div>
  )
}
