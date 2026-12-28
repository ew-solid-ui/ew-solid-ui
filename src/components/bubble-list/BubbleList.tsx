import {
  Index,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  onMount,
  splitProps,
} from 'solid-js'
import { Bubble, type BubbleProps } from '../bubble'
import { Button } from '../button'
import { Icon } from '../icon'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { createFrameScheduler, scrollTo } from '../../utils/dom'

export interface BubbleItem extends Omit<BubbleProps, 'class'> {
  key: string
}

export interface BubbleListProps {
  items: BubbleItem[]
  /** 按角色统一配置气泡外观，单条消息上的配置优先 / Configure bubble appearance per role; per-message settings take precedence */
  roles?: Record<string, Pick<BubbleProps, 'placement' | 'variant' | 'shape' | 'avatar'>>
  /** 新消息到达时自动滚到底部，用户上滚后暂停，默认 true / Auto-scroll to the bottom on new messages, paused after the user scrolls up, defaults to true */
  autoScroll?: boolean
  class?: string
}

/** 对话列表：逐条渲染 Bubble，并提供自动滚动与「回到底部」 / Conversation list: renders Bubbles one by one with auto-scroll and a back-to-bottom button */
export function BubbleList(props: BubbleListProps) {
  const t = useLocale()
  const [local] = splitProps(props, ['items', 'roles', 'autoScroll', 'class'])
  const [stick, setStick] = createSignal(true)
  let container: HTMLDivElement | undefined

  const scrollToBottom = (smooth = true) => {
    if (!container) return
    scrollTo({ target: container, top: container.scrollHeight, smooth })
  }

  // 同一帧内只滚动一次，统一走 createFrameScheduler / Scroll at most once per frame through createFrameScheduler
  const scrollScheduler = createFrameScheduler(() => scrollToBottom(false))
  onCleanup(() => scrollScheduler.cancel())

  const onScroll = () => {
    const el = container
    if (!el) return
    // 距底部 24px 内视为贴底，避免平滑滚动过程中的抖动误判
    // Within 24px of the bottom counts as stuck, avoiding false negatives from smooth-scroll jitter
    setStick(el.scrollHeight - el.scrollTop - el.clientHeight < 24)
  }

  onMount(() => {
    if (local.autoScroll !== false) scrollToBottom(false)
  })

  createEffect(() => {
    const items = local.items
    // 同时追踪条数与最后一条内容：流式追加时也保持贴底
    // Track both the count and the last content so streaming appends stay stuck to the bottom
    void items.length
    void items[items.length - 1]?.content
    if (local.autoScroll === false || !stick()) return
    scrollScheduler.schedule()
  })

  return (
    <div
      class={cn('ew-bubble-list', local.class)}
      ref={el => {
        container = el
      }}
      onScroll={onScroll}
    >
      {/* Index 按位置复用节点：流式追加时只更新最后一条内容，不重建整个列表 */}
      {/* Index reuses nodes by position: streaming appends only update the last content instead of rebuilding the list */}
      <Index each={local.items}>
        {item => {
          // roles 是「读一次就新建一个对象」的 getter，重复读取会让其中的 JSX 头像
          // 在客户端水合阶段多建几份游离 DOM，多消耗 hydration key 导致后续节点错位。
          // roles is a getter that builds a fresh object per read; reading it repeatedly
          // creates detached copies of its JSX avatar during hydration, consuming extra
          // hydration keys and shifting every node that follows.
          const preset = createMemo(() => local.roles?.[item().role ?? 'assistant'])
          return (
            <Bubble
              content={item().content}
              role={item().role}
              placement={item().placement ?? preset()?.placement}
              variant={item().variant ?? preset()?.variant}
              shape={item().shape ?? preset()?.shape}
              avatar={item().avatar ?? preset()?.avatar}
              header={item().header}
              footer={item().footer}
              loading={item().loading}
              typing={item().typing}
              contentRender={item().contentRender}
              copyable={item().copyable}
              onCopy={item().onCopy}
            />
          )
        }}
      </Index>
      <Show when={local.autoScroll !== false && !stick()}>
        <Button
          size="sm"
          class="ew-bubble-list__to-bottom"
          onClick={() => {
            setStick(true)
            scrollToBottom()
          }}
        >
          <Icon name="arrow-down" size="xs" />
          {t.bubble.backToBottom}
        </Button>
      </Show>
    </div>
  )
}
