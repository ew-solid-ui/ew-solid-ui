import { Show, createMemo, splitProps, type JSX } from 'solid-js'
import { Skeleton } from '../skeleton'
import { cn } from '../../utils/cn'

export interface CardProps {
  /** 头部标题 / Header title */
  title?: JSX.Element | string
  /** 头部右侧操作区 / Action area on the right side of the header */
  extra?: JSX.Element
  /** 顶部封面（图片等） / Top cover (image, etc.) */
  cover?: JSX.Element
  /** 底部操作区 / Footer action area */
  actions?: JSX.Element
  /** 悬停时提升阴影 / Raise the shadow on hover */
  hoverable?: boolean
  /** 是否显示边框，默认 true / Whether to show the border, defaults to true */
  bordered?: boolean
  /** 内容区骨架屏 / Skeleton placeholder in the body */
  loading?: boolean
  size?: 'sm' | 'md'
  bodyClass?: string
  /** 裸容器：去掉边框、背景、圆角、overflow 与内容区内边距 / Bare container: drops the border, background, radius, overflow and body padding */
  bare?: boolean
  class?: string
  style?: JSX.CSSProperties
  /** 内容区内联样式 / Inline styles for the body */
  bodyStyle?: JSX.CSSProperties
  children?: JSX.Element
}

/** 通用卡片容器：标题区 / 封面 / 内容 / 操作区，样式全部走 --ew-* 令牌 / Generic card container with header, cover, body and actions; all styles go through --ew-* tokens */
export function Card(props: CardProps) {
  const [local] = splitProps(props, [
    'title',
    'extra',
    'cover',
    'actions',
    'hoverable',
    'bordered',
    'loading',
    'size',
    'bodyClass',
    'bare',
    'class',
    'style',
    'bodyStyle',
    'children',
  ])

  const hasHeader = () => title() !== undefined || extra() !== undefined
  // JSX prop 读取即新建组件实例：Show 判断与插入各读一次会在水合阶段多建一份游离 DOM、多消耗 hydration key
  // JSX props instantiate on every read; checking one in Show and inserting it separately
  // creates a detached copy during hydration and consumes an extra hydration key
  const title = createMemo(() => local.title)
  const extra = createMemo(() => local.extra)
  const cover = createMemo(() => local.cover)
  const actions = createMemo(() => local.actions)

  return (
    <div
      class={cn(
        'ew-card',
        local.hoverable && 'ew-card--hoverable',
        local.bordered === false && 'ew-card--borderless',
        local.size === 'sm' && 'ew-card--sm',
        local.bare && 'ew-card--bare',
        local.class,
      )}
      style={local.style}
    >
      <Show when={cover()}>
        <div class="ew-card__cover">{cover()}</div>
      </Show>
      <Show when={hasHeader()}>
        <div class="ew-card__header">
          <div class="ew-card__title">{title()}</div>
          <Show when={extra()}>
            <div class="ew-card__extra">{extra()}</div>
          </Show>
        </div>
      </Show>
      <div class={cn('ew-card__body', local.bodyClass)} style={local.bodyStyle}>
        <Show when={local.loading} fallback={local.children}>
          <Skeleton rows={3} />
        </Show>
      </div>
      <Show when={actions()}>
        <div class="ew-card__actions">{actions()}</div>
      </Show>
    </div>
  )
}
