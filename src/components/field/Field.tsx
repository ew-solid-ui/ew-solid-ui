import {
  For,
  Show,
  createEffect,
  createSignal,
  createUniqueId,
  onCleanup,
  onMount,
  splitProps,
  type JSX,
} from 'solid-js'
import { isServer } from 'solid-js/web'
import { Input as RawInput, type InputComponentOptions } from '@ew-color-picker/input'
import { off, on } from '@ew-color-picker/utils'
import { Button } from '../button'
import { Icon } from '../icon'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { clamp } from '../../utils/number'
import { useFormItemContext, useFormItemField } from '../form/FormItemContext'

export type FieldSize = 'sm' | 'md' | 'lg'
/** 外观：default 描边 / ghost 仅下划线 / plain 完全无边框 / Appearance: bordered, underline only, or fully borderless */
export type FieldVariant = 'default' | 'ghost' | 'plain'

export interface FieldCommonProps {
  /** 标签，显示在输入框上方 / Label displayed above the input */
  label?: string
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
  /** 校验错误信息，传入后显示红色边框 + 错误文案 / Validation error; when set, shows a red border and the error text */
  error?: string
  /** 帮助说明，错误时自动隐藏 / Help text, hidden automatically while an error is shown */
  hint?: string
  /** 左侧前缀 / Left prefix */
  prefix?: JSX.Element
  /** 右侧后缀 / Right suffix */
  suffix?: JSX.Element
  size?: FieldSize
  variant?: FieldVariant
  /** 外层 class / Class for the outer wrapper */
  class?: string
  /** 输入框容器 class（描边与背景所在层），避免业务方去记 .ew-field__control
   *  Class for the control container (the border/background layer), so product code
   *  does not have to depend on `.ew-field__control` */
  controlClass?: string
  /** 原生控件 class / Class for the native control */
  inputClass?: string
  /** 受控值 / Controlled value */
  value?: string | number
  /** 是否占满父容器宽度 / Whether to fill the parent's width */
  full?: boolean
  /** 同时作为 label 的 for 与控件 id（不传时自动生成） / Used as both the label's for and the control id (auto-generated when omitted) */
  name?: string
  autocomplete?: string
  maxLength?: number
  [key: `data-${string}`]: string | undefined
  [key: `aria-${string}`]: string | undefined
}

/** 透传给 @ew-color-picker/input 的其余选项，挂载时读取一次 / Extra options forwarded to @ew-color-picker/input, read once at mount */
export type FieldRawOptions = Omit<
  InputComponentOptions,
  | 'value'
  | 'placeholder'
  | 'disabled'
  | 'readonly'
  | 'size'
  | 'type'
  | 'name'
  | 'autocomplete'
  | 'maxLength'
  | 'pattern'
  | 'className'
  | 'attrs'
  | 'onInput'
  | 'onChange'
  | 'onFocus'
  | 'onBlur'
>

export interface InputFieldProps extends FieldCommonProps {
  /**
   * 透传给 @ew-color-picker/input 的其余选项，挂载时读取一次。
   * 例如 required / minLength / prefix / onEnter。
   * value / placeholder / disabled 等受控项请用上面的专用属性，它们会在运行时同步。
   * Extra options forwarded to @ew-color-picker/input, read once at mount.
   * Use the dedicated props above for controlled values because they sync at runtime.
   */
  options?: FieldRawOptions
  type?: 'text' | 'password' | 'search' | 'url' | 'tel' | 'email' | 'number' | 'date' | 'time'
  /**
   * 显示清空按钮：清空后按输入语义触发 onInput / onChange / onSelect，并回调 onClear。
   * options.clearable 仍然兼容，两者同时出现只渲染一个按钮。
   * Show the clear button; clearing follows the input semantics (onInput / onChange /
   * onSelect) and also calls onClear. options.clearable still works, and only one button
   * is rendered when both are set.
   */
  clearable?: boolean
  /** 清空回调，与 onChange('') 一起触发 / Clear handler, fired together with onChange('') */
  onClear?: () => void
  onInput?: (value: string, event: Event) => void
  onChange?: (value: string, event: Event) => void
  /** onChange 的兼容别名，与它同步触发 / Compatibility alias for onChange, fired together with it */
  onSelect?: (value: string, event: Event) => void
  onFocus?: (event: FocusEvent) => void
  onBlur?: (event: FocusEvent) => void
  onKeyDown?: (event: KeyboardEvent) => void
  inputMode?: 'text' | 'search' | 'url' | 'tel' | 'email' | 'numeric' | 'decimal'
  step?: number | string
  min?: number | string
  max?: number | string
  pattern?: string
}

const fieldClassName = (local: {
  full?: boolean
  size?: FieldSize
  variant?: FieldVariant
  error?: string
  disabled?: boolean
  class?: string
  textarea?: boolean
}) =>
  cn(
    'ew-field',
    local.textarea && 'ew-field--textarea',
    `ew-field--${local.size ?? 'md'}`,
    local.variant === 'ghost' && 'ew-field--ghost',
    local.variant === 'plain' && 'ew-field--plain',
    local.full && 'ew-field--full',
    local.error && 'ew-field--error',
    local.disabled && 'ew-field--disabled',
    local.class,
  )

/** 通用单行输入框 / Generic single-line input */
export function InputField(props: InputFieldProps) {
  const t = useLocale()
  const [local, rest] = splitProps(props, [
    'label',
    'placeholder',
    'disabled',
    'readonly',
    'error',
    'hint',
    'prefix',
    'suffix',
    'size',
    'variant',
    'class',
    'controlClass',
    'inputClass',
    'value',
    'full',
    'name',
    'autocomplete',
    'maxLength',
    'type',
    'options',
    'clearable',
    'onClear',
    'onInput',
    'onChange',
    'onSelect',
    'onFocus',
    'onBlur',
    'onKeyDown',
    'inputMode',
    'step',
    'min',
    'max',
    'pattern',
  ])

  const autoId = createUniqueId()
  // 在 FormItem 内且未显式传 name 时，复用 FormItem 的 id，让外部 label 的 for 能关联到输入框
  // Inside a FormItem without an explicit name, reuse the FormItem id so the outer label's for targets this input
  const formItem = useFormItemContext()
  const formField = useFormItemField()
  const controlId = () => local.name || formItem?.controlId || `ew-field-${autoId}`
  // 显式 value 优先；放在带 name 的 FormItem 里时自动取表单值 / Explicit value wins; inside a named FormItem the form value is used
  const value = () =>
    local.value !== undefined ? local.value : ((formField?.value() as string | number | undefined) ?? '')
  /** 显式 value 表示调用方接管，不再写入表单 / An explicit value means the caller owns it, so the form is not written */
  const bound = () => (local.value === undefined ? formField : undefined)

  /** 清空能力：专用 prop 优先，options.clearable 作为兼容来源 / Clear capability: the dedicated prop wins and options.clearable remains a compatible source */
  const clearable = () => Boolean(local.clearable ?? local.options?.clearable)
  const showClear = () =>
    clearable() && String(value() ?? '') !== '' && !local.disabled && !local.readonly

  /** vendor 选项去掉 clearable：清空按钮统一由本组件渲染，避免同时出现两个 / Strip clearable from the vendor options because this component renders the button, so only one shows */
  const vendorOptions = () => {
    if (!local.options) return {}
    const next = { ...local.options } as Record<string, unknown>
    delete next.clearable
    return next as FieldRawOptions
  }

  let hostEl: HTMLSpanElement | undefined
  let instance: RawInput | undefined
  let inputEl: HTMLInputElement | undefined
  let lastDisabled: boolean | undefined

  const rawSize = () =>
    local.size === 'sm' ? 'small' : local.size === 'lg' ? 'large' : 'default'

  /** vendor 只内建 4 种 type，其余类型在挂载后直接写回 DOM / The vendor only builds in 4 types; others are written back to the DOM after mount */
  const vendorType = () =>
    local.type === 'password' || local.type === 'number' || local.type === 'search'
      ? local.type
      : 'text'

  const buildAttrs = () => ({
    id: controlId(),
    ...(local.inputMode ? { inputmode: local.inputMode } : {}),
    ...(local.step !== undefined ? { step: local.step } : {}),
    ...(local.min !== undefined ? { min: local.min } : {}),
    ...(local.max !== undefined ? { max: local.max } : {}),
    ...(local.maxLength !== undefined ? { maxlength: local.maxLength } : {}),
    ...(local.pattern ? { pattern: local.pattern } : {}),
    ...(local.autocomplete ? { autocomplete: local.autocomplete } : {}),
    ...rest,
  })

  const handleKeydown = (event: KeyboardEvent) => props.onKeyDown?.(event)

  onMount(() => {
    if (!hostEl) return
    // 清掉 SSR 静态输入框，避免与 vendor 实例重复渲染 / Remove the SSR static input so it is not rendered twice alongside the vendor instance
    hostEl.innerHTML = ''
    instance = new RawInput({
      // 使用方传入的底层选项优先，受控项与回调仍由本组件接管
      // Caller options win, while controlled values and callbacks stay owned by this component
      ...vendorOptions(),
      value: String(value() ?? ''),
      placeholder: local.placeholder,
      disabled: local.disabled ?? false,
      readonly: local.readonly ?? false,
      size: rawSize(),
      type: vendorType(),
      name: local.name,
      autocomplete: local.autocomplete,
      maxLength: local.maxLength,
      pattern: local.pattern,
      className: cn('ew-field__input', local.inputClass),
      attrs: buildAttrs(),
      onInput: (value, event) => {
        bound()?.onInput(value)
        local.onInput?.(value, event as Event)
      },
      onChange: (value, event) => {
        local.onChange?.(value, event as Event)
        // onSelect 只是命名兼容别名，与 onChange 同步触发 / onSelect is only a naming alias and fires together with onChange
        local.onSelect?.(value, event as Event)
      },
      onFocus: (_value, event) => local.onFocus?.(event as FocusEvent),
      onBlur: (_value, event) => {
        bound()?.onBlur()
        local.onBlur?.(event as FocusEvent)
      },
    } satisfies InputComponentOptions)
    instance.mount(hostEl)
    inputEl = hostEl.querySelector('input') ?? undefined
    on(inputEl, 'keydown', handleKeydown as EventListener)
    lastDisabled = local.disabled ?? false
  })

  createEffect(() => {
    if (!instance) return
    if (inputEl) inputEl.type = local.type ?? 'text'
    if (instance.getValue() !== String(value() ?? '')) {
      instance.setValue(String(value() ?? ''), false)
    }
    instance.setPlaceholder(local.placeholder ?? '')
    instance.setReadonly(local.readonly ?? false)
    const disabled = local.disabled ?? false
    if (lastDisabled !== disabled) {
      lastDisabled = disabled
      instance.setDisabled(disabled)
      // vendor 会把 false 写成 disabled="false"，仍被浏览器视为禁用 / The vendor writes false as disabled="false", which browsers still treat as disabled
      if (!disabled) inputEl?.removeAttribute('disabled')
    }
    instance.setAttrs(buildAttrs())
  })

  onCleanup(() => {
    off(inputEl, 'keydown', handleKeydown as EventListener)
    instance?.destroy()
    instance = undefined
    inputEl = undefined
  })

  /** 清空：静默写回空值后按输入语义通知调用方，受控模式下由调用方决定 value / Clear: silently write the empty value, then notify callers the way typing would; in controlled mode the caller decides the value */
  const handleClear = (event: MouseEvent) => {
    instance?.setValue('', false)
    const clearEvent = event as unknown as Event
    bound()?.onInput('')
    local.onInput?.('', clearEvent)
    local.onChange?.('', clearEvent)
    local.onSelect?.('', clearEvent)
    local.onClear?.()
    inputEl?.focus()
  }

  return (
    <div
      class={fieldClassName({
        full: local.full,
        size: local.size,
        variant: local.variant,
        error: local.error,
        disabled: local.disabled,
        class: local.class,
      })}
    >
      <Show when={local.label}>
        <label class="ew-field__label" for={controlId()}>
          {local.label}
        </label>
      </Show>
      <div class={cn('ew-field__control', local.controlClass)}>
        <Show when={local.prefix}>
          <span class="ew-field__prefix">{local.prefix}</span>
        </Show>
        <span
          class="ew-field__vendor-input"
          ref={el => {
            hostEl = el
          }}
        >
          {/* 服务端：原生 input 兜底，属性与 vendor 实例共用 buildAttrs，避免两处漂移 / Server side: a native input fallback sharing buildAttrs with the vendor instance so the two cannot drift */}
          <Show when={isServer}>
            <input
              {...(buildAttrs() as Omit<JSX.HTMLAttributes<HTMLInputElement>, 'ref'>)}
              class={cn('ew-field__input', local.inputClass)}
              type={local.type ?? 'text'}
              value={value() ?? ''}
              placeholder={local.placeholder}
              disabled={local.disabled}
              readOnly={local.readonly}
            />
          </Show>
        </span>
        <Show when={showClear()}>
          <Button
            variant="ghost"
            size="sm"
            class="ew-field__clear"
            aria-label={t.field.clear}
            onClick={handleClear}
          >
            <Icon name="close" size="xs" />
          </Button>
        </Show>
        <Show when={local.suffix}>
          <span class="ew-field__suffix">{local.suffix}</span>
        </Show>
      </div>
      <Show when={local.error}>
        <div class="ew-field__feedback ew-field__feedback--error">{local.error}</div>
      </Show>
      <Show when={!local.error && local.hint}>
        <div class="ew-field__feedback ew-field__feedback--hint">{local.hint}</div>
      </Show>
    </div>
  )
}

/** 密码强度：0-4 级 / Password strength: levels 0-4 */
export function getPasswordStrength(value: string | undefined): number {
  if (!value) return 0
  let score = 0
  if (value.length >= 8) score++
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++
  if (/\d/.test(value)) score++
  if (/[^a-zA-Z0-9]/.test(value)) score++
  return Math.min(4, score)
}

export interface PasswordFieldProps extends Omit<InputFieldProps, 'type'> {
  /** 是否显示明/暗切换按钮，默认 true / Whether to show the visibility toggle; defaults to true */
  showToggle?: boolean
  /** 是否显示强度提示，默认 false / Whether to show the strength hint; defaults to false */
  showStrength?: boolean
}

/** 密码输入框：明/暗切换 + 可选强度提示 / Password input: visibility toggle with an optional strength hint */
export function PasswordField(props: PasswordFieldProps) {
  const t = useLocale()
  const [local, rest] = splitProps(props, ['showToggle', 'showStrength', 'value'])
  const [visible, setVisible] = createSignal(false)

  const strength = () => getPasswordStrength(local.value as string | undefined)

  return (
    <div class="ew-password">
      <InputField
        {...(rest as Omit<InputFieldProps, 'type'>)}
        type={visible() ? 'text' : 'password'}
        value={local.value}
        suffix={
          local.showToggle !== false ? (
            <Button
              variant="ghost"
              size="sm"
              class="ew-field__password-toggle"
              title={visible() ? t.password.hide : t.password.show}
              aria-label={visible() ? t.password.hide : t.password.show}
              onClick={() => setVisible(value => !value)}
            >
              <Icon name={visible() ? 'eye-off' : 'eye'} size="sm" />
            </Button>
          ) : (
            props.suffix
          )
        }
      />
      <Show when={local.showStrength}>
        <div class="ew-field__password-strength">
          <For each={[0, 1, 2, 3]}>
            {index => (
              <span
                class="ew-field__strength-bar"
                classList={{ 'ew-field__strength-bar--filled': index < strength() }}
                data-level={index + 1}
              />
            )}
          </For>
          <span class="ew-field__strength-text">{t.password.strength[strength()]}</span>
        </div>
      </Show>
    </div>
  )
}

export interface TextareaFieldProps extends FieldCommonProps {
  rows?: number
  minRows?: number
  maxRows?: number
  /** 内容变化时自动增高，默认 true / Auto-grow as content changes; defaults to true */
  autoResize?: boolean
  /** 拿到原生 textarea 元素，便于聚焦、测量或与第三方库集成
   *  Exposes the native textarea element for focus, measurement or third-party integration */
  ref?: (el: HTMLTextAreaElement) => void
  onInput?: (value: string, event: Event) => void
  onChange?: (value: string, event: Event) => void
  onFocus?: (event: FocusEvent) => void
  onBlur?: (event: FocusEvent) => void
  onKeyDown?: (event: KeyboardEvent) => void
}

/** 多行输入框：默认自动增高，受 maxRows 约束 / Multi-line input: auto-grows by default, bounded by maxRows */
export function TextareaField(props: TextareaFieldProps) {
  const [local, rest] = splitProps(props, [
    'label',
    'placeholder',
    'disabled',
    'readonly',
    'error',
    'hint',
    'prefix',
    'suffix',
    'size',
    'variant',
    'class',
    'controlClass',
    'inputClass',
    'value',
    'full',
    'name',
    'autocomplete',
    'maxLength',
    'rows',
    'minRows',
    'maxRows',
    'autoResize',
    'ref',
    'onInput',
    'onChange',
    'onFocus',
    'onBlur',
    'onKeyDown',
  ])

  const autoId = createUniqueId()
  // 与 InputField 一致：优先 name，其次 FormItem 提供的 id
  // Same as InputField: prefer name, then the id provided by FormItem
  const formItem = useFormItemContext()
  const formField = useFormItemField()
  const controlId = () => local.name || formItem?.controlId || `ew-field-${autoId}`
  const value = () =>
    local.value !== undefined ? local.value : ((formField?.value() as string | undefined) ?? '')
  /** 显式 value 表示调用方接管，不再写入表单 / An explicit value means the caller owns it, so the form is not written */
  const bound = () => (local.value === undefined ? formField : undefined)
  const autoResize = () => local.autoResize !== false
  const minRows = () => local.minRows ?? local.rows ?? 3
  const maxRows = () => local.maxRows ?? 12

  let textareaEl: HTMLTextAreaElement | undefined

  const resize = () => {
    const el = textareaEl
    if (!el) return
    if (!autoResize()) {
      el.style.height = ''
      return
    }
    const computed = getComputedStyle(el)
    const lineHeight = Number.parseFloat(computed.lineHeight) || 22
    const padding = Number.parseFloat(computed.paddingTop) + Number.parseFloat(computed.paddingBottom)
    const minHeight = minRows() * lineHeight + padding
    const maxHeight = maxRows() * lineHeight + padding
    el.style.height = 'auto'
    el.style.height = `${clamp(el.scrollHeight, minHeight, maxHeight)}px`
    el.style.overflowY = el.scrollHeight > maxHeight ? 'auto' : 'hidden'
  }

  createEffect(() => {
    // 受控值变化后重新计算高度 / Recompute the height after the controlled value changes
    void value()
    resize()
  })

  return (
    <div
      class={fieldClassName({
        full: local.full,
        size: local.size,
        variant: local.variant,
        error: local.error,
        disabled: local.disabled,
        class: local.class,
        textarea: true,
      })}
    >
      <Show when={local.label}>
        <label class="ew-field__label" for={controlId()}>
          {local.label}
        </label>
      </Show>
      <div class={cn('ew-field__control', local.controlClass)}>
        {/* vendor 没有 textarea 组件，多行输入保留原生 textarea / The vendor has no textarea component, so the multi-line input keeps a native textarea */}
        <textarea
          {...(rest as Record<string, unknown>)}
          ref={el => {
            textareaEl = el
            queueMicrotask(resize)
            local.ref?.(el)
          }}
          id={controlId()}
          class={cn('ew-field__input', 'ew-field__textarea', local.inputClass)}
          rows={local.rows ?? minRows()}
          value={value() ?? ''}
          placeholder={local.placeholder}
          disabled={local.disabled}
          readOnly={local.readonly}
          name={local.name}
          maxlength={local.maxLength}
          onInput={event => {
            bound()?.onInput(event.currentTarget.value)
            local.onInput?.(event.currentTarget.value, event)
            resize()
          }}
          onChange={event => local.onChange?.(event.currentTarget.value, event)}
          onFocus={local.onFocus}
          onBlur={event => {
            bound()?.onBlur()
            local.onBlur?.(event)
          }}
          onKeyDown={local.onKeyDown}
        />
      </div>
      <Show when={local.error}>
        <div class="ew-field__feedback ew-field__feedback--error">{local.error}</div>
      </Show>
      <Show when={!local.error && (local.hint || local.maxLength)}>
        <div class="ew-field__feedback ew-field__feedback--hint">
          {local.hint}
          <Show when={local.maxLength}>
            <span class="ew-field__maxlen">
              {(local.value as string | undefined)?.length ?? 0} / {local.maxLength}
            </span>
          </Show>
        </div>
      </Show>
    </div>
  )
}
