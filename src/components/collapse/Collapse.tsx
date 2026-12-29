import { For, Show, createEffect, createMemo, createSignal, createUniqueId, splitProps, type JSX } from 'solid-js'
import { Button } from '../button'
import { Icon } from '../icon'
import { cn } from '../../utils/cn'

export interface CollapseItem {
  key: string
  label: JSX.Element | string
  children?: JSX.Element
  disabled?: boolean
  /** 标题右侧附加内容 / Extra content on the right side of the title */
  extra?: JSX.Element
}

export interface CollapseProps {
  items: CollapseItem[]
  activeKeys?: string[]
  defaultActiveKeys?: string[]
  /** 手风琴模式：同时只展开一个 / Accordion mode: only one panel is expanded at a time */
  accordion?: boolean
  onChange?: (keys: string[]) => void
  bordered?: boolean
  class?: string
}

/** 折叠面板：受控/非受控、手风琴模式，header 按钮带 aria-expanded / Collapse panel: controlled or uncontrolled, accordion mode, header buttons carry aria-expanded */
export function Collapse(props: CollapseProps) {
  const [local] = splitProps(props, [
    'items',
    'activeKeys',
    'defaultActiveKeys',
    'accordion',
    'onChange',
    'bordered',
    'class',
  ])
  const id = createUniqueId()
  // items 常写成数组字面量，读取即重建整个数组（连同里面的 JSX）；只在判断或渲染里多读一次，
  // 水合阶段就会多建一批游离 DOM 并打乱 hydration key，这里收敛成单份。
  // 面板内容会输出到服务端 HTML，必须留在正常水合上下文里接管预渲染节点，不能套 withoutHydration。
  // items is usually an array literal, so every read rebuilds the whole array including its
  // JSX; one extra read during hydration creates a batch of detached DOM and shifts the
  // hydration keys, so it is read once through a memo. The panel content is part of the
  // prerendered HTML, so it must stay in the hydration context and claim those nodes.
  const items = createMemo(() => local.items)
  const [inner, setInner] = createSignal<string[]>(local.defaultActiveKeys ?? [])
  const active = () => local.activeKeys ?? inner()

  const toggle = (key: string) => {
    const current = active()
    const isOpen = current.includes(key)
    const next = local.accordion ? (isOpen ? [] : [key]) : isOpen ? current.filter(item => item !== key) : [...current, key]
    setInner(next)
    local.onChange?.(next)
  }

  return (
    <div class={cn('ew-collapse', local.bordered === false && 'ew-collapse--borderless', local.class)}>
      <For each={items()}>
        {item => {
          const open = () => active().includes(item.key)
          let wrapEl: HTMLDivElement | undefined
          // 收起时禁用内部聚焦与交互；inert 通过 ref 直接同步，避免 JSX 属性名兼容问题
          // Disable focus and interaction while collapsed; inert is synced through the ref to avoid JSX attribute name issues
          createEffect(() => {
            if (!wrapEl) return
            if (open()) wrapEl.removeAttribute('inert')
            else wrapEl.setAttribute('inert', '')
          })
          return (
            <div class="ew-collapse__item" classList={{ 'ew-collapse__item--open': open() }}>
              <Button
                variant="text"
                class="ew-collapse__header"
                aria-expanded={open()}
                aria-controls={`${id}-panel-${item.key}`}
                id={`${id}-header-${item.key}`}
                disabled={item.disabled}
                onClick={() => toggle(item.key)}
              >
                <span class="ew-collapse__arrow" aria-hidden="true">
                  <Icon name="chevron-right" size="sm" />
                </span>
                <span class="ew-collapse__label">{item.label}</span>
                <Show when={item.extra}>
                  <span class="ew-collapse__extra">{item.extra}</span>
                </Show>
              </Button>
              <div
                class="ew-collapse__panel-wrap"
                classList={{ 'is-open': open() }}
                ref={el => {
                  wrapEl = el
                }}
              >
                <div
                  class="ew-collapse__panel"
                  role="region"
                  id={`${id}-panel-${item.key}`}
                  aria-labelledby={`${id}-header-${item.key}`}
                  aria-hidden={open() ? undefined : 'true'}
                >
                  {item.children}
                </div>
              </div>
            </div>
          )
        }}
      </For>
    </div>
  )
}
