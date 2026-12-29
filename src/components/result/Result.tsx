import { Show, createMemo, splitProps, type JSX } from 'solid-js'
import { Icon, type IconName } from '../icon'
import { cn } from '../../utils/cn'

export type ResultStatus = 'success' | 'error' | 'info' | 'warning' | '404' | '403' | '500'

export interface ResultProps {
  status?: ResultStatus
  title?: JSX.Element | string
  subTitle?: JSX.Element | string
  /** 操作区，例如「返回首页」按钮 / Action area, e.g. a "back to home" button */
  extra?: JSX.Element
  /** 自定义图标，优先级高于 status / Custom icon; takes precedence over status */
  icon?: JSX.Element
  class?: string
  /** 下方补充内容 / Supplementary content rendered below */
  children?: JSX.Element
}

const STATUS_ICONS: Record<string, IconName> = {
  success: 'success',
  error: 'error',
  info: 'info',
  warning: 'warning',
}

/** 结果页：语义图标或状态码 + 标题 / 描述 / 操作区 / Result page: semantic icon or status code with title, description and actions */
export function Result(props: ResultProps) {
  const [local] = splitProps(props, [
    'status',
    'title',
    'subTitle',
    'extra',
    'icon',
    'class',
    'children',
  ])
  const status = () => local.status ?? 'info'
  const iconName = () => STATUS_ICONS[status()]
  // 这几个都是 JSX prop：Show 判断与插入各读一次会在水合阶段多建一份游离 DOM、多消耗 hydration key
  // These are all JSX props: reading one for the Show condition and again for the insertion
  // creates a detached copy during hydration and consumes an extra hydration key
  const icon = createMemo(() => local.icon)
  const title = createMemo(() => local.title)
  const subTitle = createMemo(() => local.subTitle)
  const extra = createMemo(() => local.extra)
  const children = createMemo(() => local.children)

  return (
    <div class={cn('ew-result', `ew-result--${status()}`, local.class)}>
      <Show
        when={icon()}
        fallback={
          <Show
            when={iconName()}
            fallback={<div class="ew-result__code">{status()}</div>}
          >
            {name => (
              <div class="ew-result__icon">
                <Icon name={name()} size={56} strokeWidth={1.5} />
              </div>
            )}
          </Show>
        }
      >
        <div class="ew-result__icon">{icon()}</div>
      </Show>
      <Show when={title()}>
        <div class="ew-result__title">{title()}</div>
      </Show>
      <Show when={subTitle()}>
        <div class="ew-result__subtitle">{subTitle()}</div>
      </Show>
      <Show when={extra()}>
        <div class="ew-result__extra">{extra()}</div>
      </Show>
      <Show when={children()}>
        <div class="ew-result__content">{children()}</div>
      </Show>
    </div>
  )
}
