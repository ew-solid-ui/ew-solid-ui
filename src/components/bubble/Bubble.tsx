import { Show, createEffect, createMemo, createSignal, onCleanup, splitProps, type JSX } from 'solid-js'
import { isString } from '@ew-color-picker/utils'
import { Button } from '../button'
import { Icon } from '../icon'
import { Spin } from '../spin'
import { useCopy } from '../../headless/useCopy'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { prefersReducedMotion } from '../../utils/dom'

export type BubbleRole = 'user' | 'assistant' | 'system'
export type BubblePlacement = 'start' | 'end'
export type BubbleVariant = 'filled' | 'outlined' | 'shadow' | 'borderless'
export type BubbleShape = 'default' | 'round' | 'corner'

export interface BubbleTypingConfig {
  /** 每次追加的字符数，默认 1 / Number of characters appended per tick, defaults to 1 */
  step?: number
  /** 追加间隔（毫秒），默认 30 / Interval between ticks in milliseconds, defaults to 30 */
  interval?: number
}

export interface BubbleProps {
  /** 消息内容，loading 时可省略 / Message content; optional while loading */
  content?: string | JSX.Element
  /** 消息角色，user 默认右对齐，其余左对齐 / Message role; user aligns right by default, others align left */
  role?: BubbleRole
  placement?: BubblePlacement
  variant?: BubbleVariant
  shape?: BubbleShape
  avatar?: JSX.Element
  header?: JSX.Element
  footer?: JSX.Element
  /** 生成中：渲染三点动画并隐藏内容 / Generating: renders the three-dot animation and hides the content */
  loading?: boolean
  /** 逐字输出，仅对字符串内容生效 / Typewriter output, only effective for string content */
  typing?: boolean | BubbleTypingConfig
  /** 自定义字符串内容的渲染（如 Markdown / 代码高亮） / Custom renderer for string content (e.g. Markdown / syntax highlighting) */
  contentRender?: (content: string) => JSX.Element
  /** 悬停显示复制按钮 / Shows the copy button on hover */
  copyable?: boolean
  onCopy?: (text: string) => void
  class?: string
}

/** 对话气泡：头像 + 头部 + 内容 + 底部操作 / Chat bubble: avatar + header + content + footer actions */
export function Bubble(props: BubbleProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'content',
    'role',
    'placement',
    'variant',
    'shape',
    'avatar',
    'header',
    'footer',
    'loading',
    'typing',
    'contentRender',
    'copyable',
    'onCopy',
    'class',
  ])

  const [visible, setVisible] = createSignal(0)
  const { copied, copy: copyValue } = useCopy({
    duration: 1500,
    onCopied: value => local.onCopy?.(value),
  })

  // JSX 形式的 prop 是「读一次就新建一个组件实例」的 getter：
  // 同一次渲染里读第二次，会在客户端水合阶段多建一份游离 DOM，多消耗一个 hydration key，
  // 后面的预渲染节点就整体错位（表现为 Dynamic 找不到对应节点后抛错）。
  // JSX props are getters that instantiate a component on every read: reading one twice
  // in a single render creates a detached copy during hydration, consumes an extra
  // hydration key and shifts every following prerendered node out of place.
  // 这里统一先取成 memo，模板与判断都只读这一份。
  // Each one is read through a memo here, so the render and the checks share one instance.
  const content = createMemo(() => local.content)
  const avatar = createMemo(() => local.avatar)
  const header = createMemo(() => local.header)
  const footer = createMemo(() => local.footer)

  const text = () => (isString(content()) ? (content() as string) : '')
  const isText = () => isString(content())
  const placement = () => local.placement ?? (local.role === 'user' ? 'end' : 'start')

  // 逐字输出：偏好减少动效时直接展示全文
  // Typewriter output: show the full text at once when reduced motion is preferred
  createEffect(() => {
    const typing = local.typing
    const value = text()
    if (!typing || !value) {
      setVisible(value.length)
      return
    }
    const { step = 1, interval = 30 } = typing === true ? {} : typing
    if (prefersReducedMotion()) {
      setVisible(value.length)
      return
    }

    let cursor = 0
    setVisible(0)
    const timer = window.setInterval(() => {
      cursor = Math.min(value.length, cursor + step)
      setVisible(cursor)
      if (cursor >= value.length) window.clearInterval(timer)
    }, interval)
    onCleanup(() => window.clearInterval(timer))
  })

  const copy = () => {
    void copyValue(text())
  }

  const shownText = () => {
    // JSX 内容不参与逐字输出，直接原样渲染 / JSX content bypasses the typewriter effect and renders as-is
    if (!isText()) return content()
    const value = text()
    const slice = local.typing ? value.slice(0, visible()) : value
    return local.contentRender ? local.contentRender(slice) : slice
  }

  return (
    <div
      class={cn(
        'ew-bubble',
        `ew-bubble--${placement()}`,
        `ew-bubble--${local.variant ?? 'filled'}`,
        `ew-bubble--${local.shape ?? 'default'}`,
        local.role === 'user' && 'ew-bubble--user',
        local.class,
      )}
      data-role={local.role ?? 'assistant'}
    >
      <Show when={avatar()}>
        <div class="ew-bubble__avatar">{avatar()}</div>
      </Show>
      <div class="ew-bubble__body">
        <Show when={header()}>
          <div class="ew-bubble__header">{header()}</div>
        </Show>
        <Show
          when={local.loading}
          fallback={
            <div class="ew-bubble__content" classList={{ 'ew-bubble__content--rich': !isText() }}>
              {shownText()}
            </div>
          }
        >
          <div class="ew-bubble__content ew-bubble__loading">
            <Spin variant="dots" ariaLabel={t.bubble.loading} />
          </div>
        </Show>
        <Show when={footer() || local.copyable}>
          <div class="ew-bubble__footer">
            <Show when={footer()}>
              <div class="ew-bubble__footer-content">{footer()}</div>
            </Show>
            <Show when={local.copyable}>
              <Button
                size="sm"
                variant="ghost"
                class="ew-bubble__copy"
                aria-label={copied() ? t.bubble.copied : t.bubble.copy}
                onClick={copy}
              >
                <Icon name={copied() ? 'check' : 'copy'} size="xs" />
              </Button>
            </Show>
          </div>
        </Show>
      </div>
    </div>
  )
}
