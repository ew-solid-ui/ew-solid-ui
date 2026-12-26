import { Show, createSignal, onCleanup, splitProps, type JSX } from 'solid-js'
import { isBrowser, isFunction, isShallowObject } from '@ew-color-picker/utils'
import { Button } from '../button'
import { Icon } from '../icon'
import { TextareaField } from '../field'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'

export interface SenderProps {
  value: string
  onChange: (value: string) => void
  /** Enter 或点击发送时触发，值为去除首尾空白后的内容 / Fired on Enter or send click with the trimmed value */
  onSubmit?: (value: string) => void
  /** loading 时点击停止按钮触发 / Fired when the stop button is clicked while loading */
  onCancel?: () => void
  loading?: boolean
  /**
   * loading 时的按钮形态：`stop` 保持可点击用于中断，`spinner` 只展示转圈并禁用
   * Loading button form: `stop` stays clickable for cancelling, `spinner` is display-only and disabled
   */
  loadingIcon?: 'stop' | 'spinner'
  disabled?: boolean
  placeholder?: string
  /** 浏览器支持 Web Speech API 时才渲染麦克风按钮 / Render the mic button only when the browser supports the Web Speech API */
  allowSpeech?: boolean
  autoSize?: boolean | { minRows?: number; maxRows?: number }
  header?: JSX.Element
  /** 输入区下方的状态行，例如附件列表、字数统计、模型提示
   *  Status row below the input, e.g. attachments, counters or model hints */
  status?: JSX.Element
  /** 工具条下方的自定义内容，用于放真实聊天输入区里超出工具条的区域
   *  Custom content below the toolbar, for areas a real chat composer needs beyond the toolbar */
  footer?: JSX.Element
  /** 工具条左侧内容，例如附件、模型选择 / Content on the left of the toolbar, e.g. attachments or model picker */
  prefix?: JSX.Element
  attachments?: JSX.Element
  /** 发送按钮左侧的额外操作 / Extra actions placed before the send button */
  actions?: JSX.Element | ((info: { loading: boolean }) => JSX.Element)
  class?: string
}

interface SpeechResultEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }>>
}

interface SpeechRecognitionLike {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: ((event: SpeechResultEvent) => void) | null
  onerror: (() => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike

const getSpeechCtor = (): SpeechRecognitionCtor | undefined => {
  if (!isBrowser) return undefined
  const host = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor
    webkitSpeechRecognition?: SpeechRecognitionCtor
  }
  return host.SpeechRecognition ?? host.webkitSpeechRecognition
}

/** 消息输入框：自动增高、Enter 发送、loading 时切换为停止 / Message input: auto-grow, Enter to send, stop button while loading */
export function Sender(props: SenderProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'value',
    'onChange',
    'onSubmit',
    'onCancel',
    'loading',
    'loadingIcon',
    'disabled',
    'placeholder',
    'allowSpeech',
    'autoSize',
    'header',
    'status',
    'footer',
    'prefix',
    'attachments',
    'actions',
    'class',
  ])
  const [listening, setListening] = createSignal(false)
  let recognition: SpeechRecognitionLike | undefined

  const autoSize = () => (isShallowObject(local.autoSize) ? local.autoSize : undefined)
  const minRows = () => autoSize()?.minRows ?? 1
  const maxRows = () => autoSize()?.maxRows ?? 6
  const spinner = () => local.loadingIcon === 'spinner'

  const submit = () => {
    const value = local.value.trim()
    if (!value || local.disabled || local.loading) return
    local.onSubmit?.(value)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || event.shiftKey) return
    // 输入法组合输入中的 Enter 用于选词，不触发发送 / Enter during IME composition selects a candidate and must not send
    if (event.isComposing || event.keyCode === 229) return
    event.preventDefault()
    submit()
  }

  const toggleSpeech = () => {
    if (listening()) {
      recognition?.stop()
      return
    }
    const Ctor = getSpeechCtor()
    if (!Ctor) return
    const instance = new Ctor()
    instance.lang = document.documentElement.lang || 'zh-CN'
    instance.interimResults = false
    instance.continuous = false
    instance.onresult = event => {
      const transcript = event.results[0]?.[0]?.transcript ?? ''
      if (transcript) local.onChange?.(`${local.value}${transcript}`)
    }
    instance.onerror = () => setListening(false)
    instance.onend = () => setListening(false)
    recognition = instance
    setListening(true)
    instance.start()
  }

  onCleanup(() => {
    recognition?.stop()
    recognition = undefined
  })

  return (
    <div class={cn('ew-sender', local.disabled && 'ew-sender--disabled', local.class)}>
      <Show when={local.header}>
        <div class="ew-sender__header">{local.header}</div>
      </Show>
      <div class="ew-sender__body">
        <TextareaField
          class="ew-sender__field"
          variant="ghost"
          full
          value={local.value}
          placeholder={local.placeholder ?? t.sender.placeholder}
          disabled={local.disabled}
          autoResize={local.autoSize !== false}
          minRows={minRows()}
          maxRows={maxRows()}
          onInput={value => local.onChange?.(value)}
          onKeyDown={onKeyDown}
        />
      </div>
      <Show when={local.status}>
        <div class="ew-sender__status">{local.status}</div>
      </Show>
      <div class="ew-sender__footer">
        <div class="ew-sender__tools">
          {local.prefix}
          {local.attachments}
        </div>
        <div class="ew-sender__actions">
          <Show when={local.allowSpeech && getSpeechCtor()}>
            <Button
              size="sm"
              variant="ghost"
              class={cn('ew-sender__speech', listening() && 'ew-sender__speech--active')}
              aria-label={t.sender.speech}
              onClick={toggleSpeech}
            >
              <Icon name="mic" size="sm" />
            </Button>
          </Show>
          {isFunction(local.actions)
            ? local.actions({ loading: !!local.loading })
            : local.actions}
          <Show
            when={local.loading}
            fallback={
              <Button
                size="sm"
                variant="primary"
                disabled={local.disabled || !local.value.trim()}
                aria-label={t.sender.send}
                onClick={submit}
              >
                <Icon name="send" size="sm" />
              </Button>
            }
          >
            <Button
              size="sm"
              variant="primary"
              aria-label={t.sender.cancel}
              disabled={spinner()}
              onClick={() => local.onCancel?.()}
            >
              <Icon name={spinner() ? 'loading' : 'stop'} size="sm" spin={spinner()} />
            </Button>
          </Show>
        </div>
      </div>
      <Show when={local.footer}>
        <div class="ew-sender__extra">{local.footer}</div>
      </Show>
    </div>
  )
}
