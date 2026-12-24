import { createEffect, createMemo, onCleanup, onMount, splitProps } from 'solid-js'
import { isServer } from 'solid-js/web'
import {
  InputNumber as RawInputNumber,
  type InputNumberOptions,
} from '@ew-color-picker/input-number'
import { isFunction, isNumber } from '@ew-color-picker/utils'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { UI_PREFIX } from '../../utils/prefix'
import { useFormItemField, useFieldBlur } from '../form/FormItemContext'

export type InputNumberSize = 'small' | 'medium' | 'default' | 'large'
export type InputNumberStatus = 'error' | 'warning'
export type InputNumberVariant = 'outlined' | 'borderless' | 'filled' | 'underlined'
export type InputNumberChangeType = 'up' | 'down' | 'blur' | 'clear' | 'input'

export interface InputNumberChangeInfo {
  type: InputNumberChangeType
}

/** 透传给 @ew-color-picker/input-number 的其余选项 / Extra options forwarded to @ew-color-picker/input-number */
export type NumberInputRawOptions = Omit<
  InputNumberOptions,
  | 'value'
  | 'defaultValue'
  | 'min'
  | 'max'
  | 'step'
  | 'precision'
  | 'disabled'
  | 'readOnly'
  | 'placeholder'
  | 'size'
  | 'prefix'
  | 'prefixContent'
  | 'suffixContent'
  | 'addonBefore'
  | 'addonAfter'
  | 'allowClear'
  | 'controls'
  | 'controlsPosition'
  | 'keyboard'
  | 'changeOnBlur'
  | 'changeOnWheel'
  | 'status'
  | 'variant'
  | 'onChange'
>

/** 与 scripts/vendor-color-picker-css.mjs 的 PREFIX 保持一致，见 src/utils/prefix.ts / Keep in sync with PREFIX in scripts/vendor-color-picker-css.mjs, see src/utils/prefix.ts */
const PREFIX = UI_PREFIX

export interface NumberInputProps {
  /** 受控值；null 表示空 / Controlled value; null means empty */
  value?: number | null
  onChange?: (value: number | null, info: InputNumberChangeInfo) => void
  /** onChange 的兼容别名，与它同步触发 / Compatibility alias for onChange, fired together with it */
  onSelect?: (value: number | null, info: InputNumberChangeInfo) => void
  min?: number
  max?: number
  step?: number
  precision?: number
  disabled?: boolean
  readOnly?: boolean
  placeholder?: string
  size?: InputNumberSize
  /** 悬停/聚焦时展示清除按钮 / Show the clear button on hover / focus */
  allowClear?: boolean
  /** false 隐藏步进按钮 / Pass false to hide the step buttons */
  controls?: boolean
  /** 右侧竖排（默认）或横向 − / ＋ / Vertical stack on the right (default) or horizontal − / ＋ */
  controlsPosition?: 'right' | 'horizontal'
  keyboard?: boolean
  changeOnBlur?: boolean
  changeOnWheel?: boolean
  status?: InputNumberStatus
  variant?: InputNumberVariant
  prefixContent?: string
  suffixContent?: string
  addonBefore?: string
  addonAfter?: string
  /**
   * 透传给 @ew-color-picker/input-number 的其余选项。
   * 例如 formatter / parser / decimalSeparator / stringMode / mode / classNames / styles /
   * attrs / autoFocus / onStep / onClear / onPressEnter。
   * value / min / max 等受控项请用上面的专用属性，它们会在运行时同步。
   * Extra options forwarded to @ew-color-picker/input-number.
   * Use the dedicated props above for controlled values because they sync at runtime.
   */
  options?: NumberInputRawOptions
  /**
   * 输入框的可访问名称；不传时依次回退到 placeholder 与内置文案
   * Accessible name of the input; falls back to placeholder and then the built-in text
   */
  'aria-label'?: string
  class?: string
}

/** 空值/字符串统一成 number | null / Normalize empty values and strings to number | null */
const toNumber = (value: number | string | null): number | null => {
  if (value === null || value === '') return null
  const next = isNumber(value) ? value : Number(value)
  return Number.isNaN(next) ? null : next
}

/**
 * 数字输入：能力由 @ew-color-picker/input-number 提供，
 * Number input: the capabilities come from @ew-color-picker/input-number,
 * 本组件处理 Solid 生命周期、受控同步与主题化。
 * while this component handles the Solid lifecycle, controlled sync and theming.
 */
export function NumberInput(props: NumberInputProps) {
  const [local] = splitProps(props, [
    'value',
    'onChange',
    'onSelect',
    'min',
    'max',
    'step',
    'precision',
    'disabled',
    'readOnly',
    'placeholder',
    'size',
    'allowClear',
    'controls',
    'controlsPosition',
    'keyboard',
    'changeOnBlur',
    'changeOnWheel',
    'status',
    'variant',
    'prefixContent',
    'suffixContent',
    'addonBefore',
    'addonAfter',
    'options',
    'aria-label',
    'class',
  ])

  const t = useLocale()
  const formField = useFormItemField()
  /** 显式 value 优先，其次取 FormItem 字段值 / Explicit value wins, then the FormItem field value */
  const value = () =>
    local.value !== undefined
      ? local.value
      : ((formField?.value() as number | null | undefined) ?? null)
  /** 显式 value 表示调用方接管，不再写入表单 / An explicit value means the caller owns it, so the form is not written */
  const bound = () => (local.value === undefined ? formField : undefined)

  let hostEl: HTMLDivElement | undefined
  let instance: RawInputNumber | undefined
  let syncing = false
  useFieldBlur(() => hostEl, bound)

  const emitValue = (value: number | string | null, info: InputNumberChangeInfo) => {
    if (syncing) return
    const next = toNumber(value)
    bound()?.onInput(next)
    local.onChange?.(next, info)
    // onSelect 只是命名兼容别名，与 onChange 同步触发 / onSelect is only a naming alias and fires with onChange
    local.onSelect?.(next, info)
  }

  /** 底层选项里可序列化的部分，用于判断是否需要重建 / Serializable part of the vendor options, used to decide whether a rebuild is needed */
  const optionsSignature = () =>
    JSON.stringify(local.options ?? {}, (_key, value) =>
      isFunction(value) ? '[fn]' : value,
    )

  /** 构造参数里无法运行时更新的项，变化时重建实例 / Options that cannot be updated at runtime; the instance is rebuilt when they change */
  const initKey = createMemo(() =>
    JSON.stringify([
      local.min,
      local.max,
      local.step,
      local.precision,
      local.readOnly,
      local.placeholder,
      local.size,
      local.allowClear,
      local.controls,
      local.controlsPosition,
      local.keyboard,
      local.changeOnBlur,
      local.changeOnWheel,
      local.status,
      local.variant,
      local.prefixContent,
      local.suffixContent,
      local.addonBefore,
      local.addonAfter,
    ]) + optionsSignature(),
  )

  let lastKey = ''

  /**
   * 输入框的可访问名称：显式 aria-label 优先，其次 placeholder，最后用内置文案；
   * 已有外部 label / aria-labelledby 时不覆盖
   * Accessible name of the input: explicit aria-label first, then placeholder, then the built-in
   * text; fields that are already labelled externally are left alone
   */
  const inputLabel = () => {
    const attrs = local.options?.attrs ?? {}
    if (local['aria-label']) return local['aria-label']
    if (attrs['aria-label'] || attrs['aria-labelledby'] || local.options?.id || attrs.id) {
      return undefined
    }
    return local.placeholder ?? t.numberInput.label
  }

  /** vendor 的步进 / 清除按钮只有图标，挂载后补可访问名称 / The vendor buttons show icons only, so add accessible names after mount */
  const decorateControls = () => {
    if (!hostEl) return
    const names: [string, string][] = [
      ['.ewcp-input-number__button--up', t.numberInput.increase],
      ['.ewcp-input-number__button--down', t.numberInput.decrease],
    ]
    names.forEach(([selector, label]) => {
      hostEl!.querySelectorAll<HTMLElement>(selector).forEach(button => {
        button.setAttribute('aria-label', label)
      })
    })
    const clear = hostEl.querySelector<HTMLElement>('.ewcp-input-number__clear')
    if (clear && !clear.getAttribute('aria-label')) clear.setAttribute('aria-label', t.numberInput.clear)
  }

  /** 运行时实例与 SSR 静态标记共用的参数 / Options shared by the runtime instance and the SSR static markup */
  const buildOptions = (): Record<string, unknown> => {
    const label = inputLabel()
    return {
      // 使用方传入的底层选项优先，受控项与 prefix 仍由本组件接管
      // Caller options win, while controlled values and prefix stay owned by this component
      ...(local.options ?? {}),
      attrs: label
        ? { ...(local.options?.attrs ?? {}), 'aria-label': label }
        : local.options?.attrs,
      prefix: PREFIX,
      value: value(),
      min: local.min,
      max: local.max,
      step: local.step,
      precision: local.precision,
      disabled: local.disabled ?? false,
      readOnly: local.readOnly,
      placeholder: local.placeholder,
      size: local.size,
      allowClear: local.allowClear,
      // vendor 会把 controls 对象里的字符串图标原样拼进静态 HTML，这里只放行布尔值 / The vendor inlines string icons from the controls object into static HTML, so only booleans are passed through
      controls: local.controls === undefined ? undefined : local.controls !== false,
      controlsPosition: local.controlsPosition,
      keyboard: local.keyboard,
      changeOnBlur: local.changeOnBlur,
      changeOnWheel: local.changeOnWheel,
      status: local.status,
      variant: local.variant,
      prefixContent: local.prefixContent,
      suffixContent: local.suffixContent,
      addonBefore: local.addonBefore,
      addonAfter: local.addonAfter,
    }
  }

  /** 去掉 undefined，避免覆盖 ew-color-picker 的默认值 / Drop undefined so ew-color-picker defaults are not overridden */
  const definedOptions = () =>
    Object.fromEntries(Object.entries(buildOptions()).filter(([, value]) => value !== undefined))

  const mount = () => {
    if (!hostEl) return
    instance = new RawInputNumber({
      ...definedOptions(),
      onChange: emitValue,
    } as InputNumberOptions)
    const element = instance.getElement()
    if (element) hostEl.replaceChildren(element)
    decorateControls()
  }

  onMount(() => {
    mount()
    lastKey = initKey()
  })

  createEffect(() => {
    const key = initKey()
    if (!instance || key === lastKey) return
    lastKey = key
    instance.destroy()
    instance = undefined
    mount()
  })

  // 外部 value 变化 → 同步到输入框 / External value change → sync into the input
  createEffect(() => {
    const next = value()
    if (!instance) return
    if (toNumber(instance.getValue()) === next) return
    syncing = true
    instance.setValue(next)
    queueMicrotask(() => {
      syncing = false
    })
  })

  createEffect(() => {
    instance?.setDisabled(local.disabled ?? false)
  })

  createEffect(() => {
    instance?.setReadOnly(local.readOnly ?? false)
  })

  onCleanup(() => {
    instance?.destroy()
    instance = undefined
  })

  // 服务端：输出 vendor 静态标记，首屏即有输入框与数值 / Server: emit the vendor static markup so the input and value exist on first paint
  // 客户端 mount 用 replaceChildren，会一并清掉静态标记 / Client mount uses replaceChildren, which also clears the static markup
  if (isServer) {
    return (
      <div
        class={cn('ew-number-field', local.class)}
        innerHTML={RawInputNumber.renderStatic(definedOptions() as InputNumberOptions)}
      />
    )
  }

  return (
    <div
      ref={el => {
        hostEl = el
      }}
      class={cn('ew-number-field', local.class)}
    />
  )
}
