import { For, Show, createEffect, createMemo, createSignal, onCleanup, splitProps, type JSX } from 'solid-js'
import { createTabsCore, type TabItem as RawTabItem } from '@ew-color-picker/tabs/core'
import { isString } from '@ew-color-picker/utils'
import { Button } from '../button'
import { Icon } from '../icon'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { shouldHandleNav } from '../../utils/navigation'

export interface TabItem {
  key: string
  label: JSX.Element | string
  /** 标签前置图标，与 Menu 的 icon 一致，直接传 <Icon /> 节点 / Icon before the label, consistent with Menu's icon; pass an <Icon /> node */
  icon?: JSX.Element
  children?: JSX.Element
  disabled?: boolean
  /** 单独控制该标签是否可关闭，优先于 Tabs 的 closable / Per-tab close switch that takes precedence over the Tabs closable prop */
  closable?: boolean
  /** 提供后标签渲染为原生链接 / When set, the tab renders as a native link */
  href?: string
  target?: string
  rel?: string
}

export interface TabsProps {
  items: TabItem[]
  activeKey?: string
  defaultActiveKey?: string
  onChange?: (key: string) => void
  position?: 'top' | 'bottom' | 'left' | 'right'
  type?: 'line' | 'card'
  /** 全部标签可关闭（tab 自身 closable=false 时不渲染关闭按钮） / Make every tab closable (no close button is rendered when a tab sets closable=false) */
  closable?: boolean
  /** 保留非激活面板的挂载状态（滚动位置、表单输入等），默认 false / Keep inactive panels mounted to preserve scroll and form state; defaults to false */
  keepAlive?: boolean
  onClose?: (key: string) => void
  /**
   * 站内跳转拦截：传入后点击带 href 的标签会阻止浏览器默认跳转并回调，
   * 由业务交给客户端路由；修饰键与中键仍然放行
   * In-app navigation interceptor: when provided, clicking a tab with href prevents the
   * browser's default navigation and calls back so the consumer can route on the client;
   * modifier keys and middle clicks are still let through.
   */
  onNavigate?: (item: TabItem, event: MouseEvent) => void
  class?: string
}

/**
 * 标签页：激活项、方向键移动与 role / id / aria-* / roving tabindex 全部由
 * @ew-color-picker/tabs/core 提供（无 DOM 的内核），本组件只负责用 Solid 渲染标签与面板。
 * Tabs: the active key, arrow-key movement and role / id / aria-* / roving tabindex all come
 * from @ew-color-picker/tabs/core (a DOM-free core); this component only renders tabs and
 * panels with Solid.
 * 标签与关闭位复用 Button，富文本标签与面板内容仍然是 JSX。
 * The tab and close slot reuse Button, while rich labels and panel content stay JSX.
 */
export function Tabs(props: TabsProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'items',
    'activeKey',
    'defaultActiveKey',
    'onChange',
    'position',
    'type',
    'closable',
    'keepAlive',
    'onClose',
    'onNavigate',
    'class',
  ])

  const vertical = () => local.position === 'left' || local.position === 'right'

  // items 常写成数组字面量，读取即重建整个数组（连同里面的 JSX 标签）；
  // 多读一次会在水合阶段多建一批游离 DOM 并打乱 hydration key，这里统一读这一份。
  // 面板内容同样输出到服务端 HTML，必须留在正常水合上下文里，不能套 withoutHydration。
  // items is usually an array literal, so every read rebuilds the whole array including its
  // JSX labels; an extra read during hydration creates detached DOM and shifts the hydration
  // keys, so every consumer reads this single memo. Panel content is prerendered as well and
  // must stay in the hydration context to claim those nodes.
  const items = createMemo<TabItem[]>(() => local.items)

  /**
   * 内核只需要 key / disabled / closable，label 只做存储不参与渲染，
   * 富文本标签交给 Solid 输出。
   * The core only needs key / disabled / closable; label is stored but never rendered,
   * since rich labels are rendered by Solid.
   */
  const rawItems = (): RawTabItem[] =>
    items().map(item => ({
      key: item.key,
      label: isString(item.label) ? item.label : '',
      disabled: item.disabled,
      closable: item.closable,
    }))

  // 受控值同步到内核时不算用户交互，不能回调 onChange
  // Syncing a controlled value into the core is not user interaction, so it must not fire onChange
  let syncingFromProps = false

  // id 前缀固定，保证 SSR 与客户端输出一致；与旧版一致仍然是 ew-tabs-tab-<key>
  // A fixed id prefix keeps SSR and client output identical; ids stay ew-tabs-tab-<key>
  const core = createTabsCore({
    items: rawItems(),
    defaultValue: local.defaultActiveKey,
    value: local.activeKey,
    orientation: vertical() ? 'vertical' : 'horizontal',
    id: 'ew-tabs',
    onChange: key => {
      if (syncingFromProps) return
      local.onChange?.(key)
    },
  })

  const [state, setState] = createSignal(core.getState())
  onCleanup(core.subscribe(setState))
  onCleanup(() => core.destroy())

  const active = () => state().activeKey ?? ''
  const enabledKeys = () => items().filter(item => !item.disabled).map(item => item.key)

  /** 传入的 key 不存在或已禁用时回退到首个可用项 / Fall back to the first enabled tab when the key is missing or disabled */
  const resolveKey = (key?: string) => {
    if (!key) return enabledKeys()[0] ?? ''
    const item = items().find(entry => entry.key === key)
    return item && !item.disabled ? key : (enabledKeys()[0] ?? '')
  }

  /** 只在 key / 禁用 / 可关闭变化时同步，标签文案变化不影响内核 / Sync only on key, disabled or closable changes; label text never touches the core */
  const itemsSignature = () =>
    items()
      .map(item => `${item.key}:${item.disabled ? 1 : 0}:${item.closable === false ? 0 : 1}`)
      .join('|')

  let itemsSig = itemsSignature()

  createEffect(() => {
    const next = itemsSignature()
    if (next === itemsSig) return
    itemsSig = next
    core.setItems(rawItems())
  })

  // 受控值反过来驱动内核，保证 aria-selected / tabindex 与实际渲染一致
  // The controlled value drives the core in return, keeping aria-selected / tabindex aligned with the render
  createEffect(() => {
    const key = local.activeKey
    if (key === undefined) return
    const next = resolveKey(key)
    if (!next || core.getState().activeKey === next) return
    syncingFromProps = true
    try {
      core.setActive(next)
    } finally {
      syncingFromProps = false
    }
  })

  const tabRefs = new Map<string, HTMLElement>()

  const focusTab = (key: string) => tabRefs.get(key)?.focus()

  const onKeyDown = (event: KeyboardEvent) => {
    const handled = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End']
    if (!handled.includes(event.key)) return
    event.preventDefault()
    if (event.key === 'Home' || event.key === 'End') {
      const keys = enabledKeys()
      if (keys.length === 0) return
      core.setActive(event.key === 'Home' ? keys[0] : keys[keys.length - 1])
    } else {
      // 内核自己跳过禁用项并处理首尾循环 / The core skips disabled tabs and wraps around
      core.move(event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1)
    }
    // 焦点跟着内核的激活项走，禁用项会被自动跳过 / Focus follows the core's active tab, skipping disabled ones
    const next = active()
    if (next) focusTab(next)
  }

  const canClose = (item: TabItem) => !!local.closable && item.closable !== false && !item.disabled

  /**
   * 内核按当前激活项生成 id / tabindex / aria 关联。
   * 这里逐个属性取用，不能整体展开：展开只在创建时求值一次，切换后不会更新。
   * The core derives ids, tabindex and aria wiring from the active tab. Each attribute is
   * read individually because a spread would only be evaluated once at creation time.
   */
  const tabA11y = (key: string) => core.getA11y().tab(key)
  const panelA11y = (key: string) => core.getA11y().panel(key)

  return (
    <div
      class={cn(
        'ew-tabs',
        `ew-tabs--${local.position ?? 'top'}`,
        local.type === 'card' && 'ew-tabs--card',
        local.class,
      )}
    >
      <div
        class="ew-tabs__nav"
        id={String(core.getA11y().list.id)}
        role="tablist"
        aria-orientation={vertical() ? 'vertical' : 'horizontal'}
      >
        <For each={items()}>
          {item => {
            onCleanup(() => tabRefs.delete(item.key))
            return (
              <div
                class="ew-tabs__item"
                classList={{
                  'ew-tabs__item--active': item.key === active(),
                  'ew-tabs__item--closable': canClose(item),
                }}
              >
                <Button
                  variant="text"
                  class={cn('ew-tabs__tab', item.key === active() && 'ew-tabs__tab--active')}
                  id={String(tabA11y(item.key).id)}
                  role="tab"
                  tabindex={Number(tabA11y(item.key).tabindex)}
                  aria-selected={item.key === active()}
                  // 没有面板时不能指向不存在的 tabpanel / Drop aria-controls when there is no panel to point at
                  aria-controls={
                    item.children === undefined
                      ? undefined
                      : String(tabA11y(item.key)['aria-controls'])
                  }
                  disabled={item.disabled}
                  href={item.href}
                  target={item.target}
                  rel={item.rel}
                  ref={el => {
                    tabRefs.set(item.key, el)
                  }}
                  onClick={event => {
                    // 站内跳转：交给业务路由，避免整页刷新 / In-app navigation: hand it to the consumer's router instead of a full reload
                    if (item.href && local.onNavigate && shouldHandleNav(event, item.target)) {
                      event.preventDefault()
                      local.onNavigate(item, event)
                      return
                    }
                    core.setActive(item.key)
                  }}
                  onKeyDown={onKeyDown}
                >
                  {item.icon}
                  {item.label}
                </Button>
                <Show when={canClose(item)}>
                  <Button
                    variant="ghost"
                    size="sm"
                    class="ew-tabs__close"
                    aria-label={t.tabs.close}
                    onClick={event => {
                      event.stopPropagation()
                      local.onClose?.(item.key)
                    }}
                  >
                    <Icon name="close" size="xs" />
                  </Button>
                </Show>
              </div>
            )
          }}
        </For>
      </div>
      <Show
        when={local.keepAlive}
        fallback={
          // 默认模式不缓存面板实例：每次从 props 现读当前激活项，切走即销毁、回来重新创建
          // Default mode keeps no panel instance: the active panel is read from props on every
          // render, so leaving a tab disposes it and coming back mounts a fresh one
          <For each={local.items.filter(item => item.key === active() && item.children !== undefined)}>
            {item => (
              <div
                class="ew-tabs__panel"
                role="tabpanel"
                tabindex={0}
                id={String(panelA11y(item.key).id)}
                aria-labelledby={String(panelA11y(item.key)['aria-labelledby'])}
              >
                {item.children}
              </div>
            )}
          </For>
        }
      >
        <For each={items().filter(item => item.children !== undefined)}>
          {item => (
            <div
              class="ew-tabs__panel"
              role="tabpanel"
              tabindex={item.key === active() ? 0 : -1}
              id={String(panelA11y(item.key).id)}
              aria-labelledby={String(panelA11y(item.key)['aria-labelledby'])}
              hidden={item.key !== active()}
              // hidden 属性会被业务侧 .ew-tabs__panel { display: flex } 覆盖，非激活面板再写一层内联 display
              // The hidden attribute is overridden by consumer .ew-tabs__panel { display: flex }, so an inactive panel also gets an inline display
              style={item.key === active() ? undefined : { display: 'none' }}
            >
              {item.children}
            </div>
          )}
        </For>
      </Show>
    </div>
  )
}