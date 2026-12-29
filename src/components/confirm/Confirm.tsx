import { Show, createSignal, onCleanup, onMount, type JSX } from 'solid-js'
import { isString } from '@ew-color-picker/utils'
import { useLocale } from '../../locale'
import { devWarn } from '../../utils/logger'
import { canUseDOM } from '../../utils/dom'
import { Button } from '../button'
import { Icon } from '../icon'
import { Modal } from '../modal'

/** confirm 为双按钮确认；其余类型为单按钮的提示弹窗（对应 antd 的 Modal.info / success / warning / error） / confirm shows two buttons; the other types are single-button alerts (mirroring antd's Modal.info / success / warning / error) */
export type ConfirmType = 'confirm' | 'info' | 'success' | 'warning' | 'error'

export interface ConfirmOptions {
  /** 弹窗类型，默认 confirm（带取消按钮） / Dialog type, defaults to confirm (with a cancel button) */
  type?: ConfirmType
  title?: string
  message: string
  confirmText?: string
  cancelText?: string
  danger?: boolean
  /** 自定义图标，不传时按 type 使用内置图标 / Custom icon; falls back to the built-in icon for the given type */
  icon?: JSX.Element
}

const TYPE_ICONS = {
  info: 'info',
  success: 'success',
  warning: 'warning',
  error: 'error',
} as const

const [options, setOptions] = createSignal<ConfirmOptions | null>(null)
let pending: ((ok: boolean) => void) | null = null
/** 已挂载的 ConfirmHost 数量：为 0 时 confirmDialog 不会渲染任何内容 / Number of mounted ConfirmHost instances; confirmDialog renders nothing when it is 0 */
let hostCount = 0
let missingHostWarned = false

function settle(ok: boolean) {
  const resolve = pending
  pending = null
  setOptions(null)
  resolve?.(ok)
}

/**
 * 命令式确认弹窗，替代原生 window.confirm；返回用户是否确认。
 * 通过 type 可切换为 info / success / warning / error 单按钮提示弹窗。
 * 需要在应用根节点挂载一次 <ConfirmHost />。
 * Imperative confirm dialog that replaces window.confirm and resolves whether the user confirmed.
 * type switches it to a single-button info / success / warning / error alert.
 * <ConfirmHost /> must be mounted once at the app root.
 */
export function confirmDialog(input: ConfirmOptions | string): Promise<boolean> {
  // 服务端没有宿主，直接按「取消」返回，避免 Promise 永远 pending 把渲染挂死 / No host on the server, so resolve as cancelled instead of leaving the Promise pending forever and stalling rendering
  if (!canUseDOM()) return Promise.resolve(false)
  // 未挂载宿主时直接提示，避免 Promise 永远 pending、调用方无感知 / Warn when no host is mounted so the Promise does not stay pending without the caller noticing
  if (hostCount === 0 && !missingHostWarned) {
    missingHostWarned = true
    devWarn('confirmDialog requires <ConfirmHost /> to be mounted at the app root')
  }
  // 同一时间只保留一个确认框：新调用会让上一个返回 false / Only one dialog exists at a time: a new call makes the previous one resolve false
  if (pending) settle(false)
  setOptions(isString(input) ? { message: input } : input)
  return new Promise<boolean>(resolve => {
    pending = resolve
  })
}

/** 全局确认弹窗宿主，挂载一次即可 / Global confirm dialog host; mount it once */
export function ConfirmHost() {
  const t = useLocale()
  const current = () => options()

  onMount(() => {
    hostCount += 1
    missingHostWarned = false
  })

  onCleanup(() => {
    hostCount = Math.max(0, hostCount - 1)
    // 最后一个宿主卸载（整页离开）时结算未完成的确认：否则旧页面的 Promise 永远悬空，
    // 返回该页时还会弹出已经失效的确认框。
    // Resolve the pending call when the last host unmounts (the page leaves); otherwise the old
    // page's promise hangs forever and a stale dialog reappears when the page comes back.
    if (hostCount === 0 && pending) settle(false)
  })

  return (
    <Show when={current()}>
      {config => {
        const type = () => config().type ?? 'confirm'
        const isConfirm = () => type() === 'confirm'

        const title = () => {
          if (config().title) return config().title
          switch (type()) {
            case 'success':
              return t.confirm.successTitle
            case 'warning':
              return t.confirm.warningTitle
            case 'error':
              return t.confirm.errorTitle
            case 'info':
              return t.confirm.infoTitle
            default:
              return t.confirm.title
          }
        }

        return (
          <Modal open title={title()} onClose={() => settle(false)}>
            <div class="ew-confirm" classList={{ [`ew-confirm--${type()}`]: true }}>
              <Show when={config().icon || !isConfirm()}>
                <span class="ew-confirm__icon">
                  {config().icon ?? (
                    <Icon
                      name={TYPE_ICONS[type() as keyof typeof TYPE_ICONS]}
                      size="lg"
                    />
                  )}
                </span>
              </Show>
              <p class="ew-confirm__message">{config().message}</p>
            </div>
            <div class="ew-confirm__actions">
              <Show
                when={isConfirm()}
                fallback={
                  <Button variant="primary" onClick={() => settle(true)}>
                    {config().confirmText ?? t.confirm.ok}
                  </Button>
                }
              >
                <Button onClick={() => settle(false)}>
                  {config().cancelText ?? t.confirm.cancel}
                </Button>
                <Button
                  variant={config().danger ? 'danger' : 'primary'}
                  onClick={() => settle(true)}
                >
                  {config().confirmText ?? t.confirm.confirm}
                </Button>
              </Show>
            </div>
          </Modal>
        )
      }}
    </Show>
  )
}
