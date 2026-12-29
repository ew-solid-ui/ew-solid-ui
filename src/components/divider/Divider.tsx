import { Show, createMemo, splitProps, type JSX } from 'solid-js'
import { cn } from '../../utils/cn'

export interface DividerProps {
  direction?: 'horizontal' | 'vertical'
  dashed?: boolean
  /** 横向分隔线的文案 / Text label of the horizontal divider */
  label?: JSX.Element | string
  labelPosition?: 'left' | 'center' | 'right'
  class?: string
}

/** 分割线：横向/纵向、虚线、带文案（左/中/右） / Divider: horizontal or vertical, dashed, with an optional label (left / center / right) */
export function Divider(props: DividerProps) {
  const [local] = splitProps(props, ['direction', 'dashed', 'label', 'labelPosition', 'class'])
  const vertical = () => local.direction === 'vertical'
  // label 可以是 JSX：class 判断、Show 判断与插入各读一次会在客户端水合阶段多建一份游离 DOM，
  // 多消耗 hydration key 导致后面的预渲染节点错位，这里统一读 memo 的单份。
  // 纵向分隔线不渲染 label，此时返回 undefined，避免创建服务端没有的节点。
  // label may hold JSX; reading it for the class check, the Show condition and the insertion
  // would create detached DOM during hydration and shift the nodes that follow, so all three
  // share one memoized instance. Vertical dividers never render it, so they read nothing.
  const label = createMemo(() => (vertical() ? undefined : local.label))

  return (
    <div
      class={cn(
        'ew-divider',
        vertical() ? 'ew-divider--vertical' : 'ew-divider--horizontal',
        local.dashed && 'ew-divider--dashed',
        !vertical() && label() !== undefined && 'ew-divider--with-text',
        !vertical() && `ew-divider--label-${local.labelPosition ?? 'center'}`,
        local.class,
      )}
      role="separator"
      aria-orientation={vertical() ? 'vertical' : 'horizontal'}
    >
      <Show when={!vertical() && label() !== undefined}>
        <span class="ew-divider__label">{label()}</span>
      </Show>
    </div>
  )
}
