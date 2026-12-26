import { createEffect, onCleanup, onMount, splitProps, type JSX } from 'solid-js'
import { render, isServer } from 'solid-js/web'
import { Checkbox as RawCheckbox, type CheckboxOptions } from '@ew-color-picker/checkbox'
import { useFormItemContext, useFormItemControlId, useFormItemField, useFieldBlur } from '../form/FormItemContext'
import { cn } from '../../utils/cn'
import { UI_PREFIX, withStaticPrefix } from '../../utils/prefix'
import { staticText } from '../../utils/ssr'

export interface CheckboxProps {
  /** 受控选中态；放在带 name 的 FormItem 里时可省略 / Controlled checked state; can be omitted inside a named FormItem */
  checked?: boolean
  onChange?: (checked: boolean) => void
  label?: JSX.Element
  disabled?: boolean
  ariaLabel?: string
  /** 原生 input 的 id；未传时复用 FormItemContext 的 controlId / Native input id; falls back to the FormItemContext controlId */
  id?: string
  /** 表单字段名 / Form field name */
  name?: string
  /** 表单提交值 / Submitted value */
  value?: string
  /** 表单必填标记 / Mark the control as required */
  required?: boolean
  /** 半选态（如表格全选框） / Indeterminate state (e.g. a table select-all box) */
  indeterminate?: boolean
  /**
   * 透传到隐藏 input 的额外属性；`data-*` / `aria-*` 会同时镜像到根节点，
   * `class` / `disabled` 按 vendor 语义分别加到根节点与实例上。
   * Extra attributes for the hidden input; `data-*` / `aria-*` are mirrored onto the root
   * node, while `class` / `disabled` follow the vendor semantics.
   */
  inputProps?: Record<string, string | number | boolean | null | undefined>
  /** 原生 input 引用，便于命令式读写 checked / Native input ref for imperative checked access */
  ref?: (el: HTMLInputElement) => void
  class?: string
}

/**
 * 复选框：三态、label 节点、表单属性全部由 @ew-color-picker/checkbox 提供，
 * 本组件负责把 Solid 的 JSX label 渲染成节点并同步受控状态。
 * Checkbox: the tri-state behavior, label node and form attributes all come from
 * @ew-color-picker/checkbox; this component renders the Solid JSX label into a node
 * and keeps the controlled state in sync.
 */
export function Checkbox(props: CheckboxProps) {
  const [local] = splitProps(props, [
    'checked',
    'onChange',
    'label',
    'disabled',
    'ariaLabel',
    'indeterminate',
    'id',
    'name',
    'value',
    'required',
    'inputProps',
    'ref',
    'class',
  ])
  const formItem = useFormItemContext()
  const formField = useFormItemField()
  /** 显式 checked 优先，其次取 FormItem 的字段值 / Explicit checked wins, then the FormItem field value */
  const checked = () => local.checked ?? !!formField?.value()
  /** 显式 checked 表示调用方接管，不再写入表单 / An explicit checked means the caller owns it, so the form is not written */
  const bound = () => (local.checked === undefined ? formField : undefined)

  let hostEl: HTMLSpanElement | undefined
  let instance: RawCheckbox | undefined
  let labelEl: HTMLSpanElement | undefined
  let disposeLabel: (() => void) | undefined
  // name / value / required / id 没有对应 setter，变化时需要重建实例 / No setters for name, value, required or id, so the instance is rebuilt on change
  let signature = ''
  useFieldBlur(() => hostEl, bound)

  const controlId = () => local.id ?? formItem?.controlId

  // 显式 id 同步给 FormItem 的 label for / Forward an explicit id to the FormItem label for
  useFormItemControlId(() => local.id)

  const buildAttrs = () => {
    // 透传属性在前，aria-label / id 这类显式 props 优先覆盖
    // Pass-through attrs first, explicit props such as aria-label / id win
    const attrs: Record<string, string | number | boolean | null | undefined> = {
      ...local.inputProps,
    }
    if (local.ariaLabel) attrs['aria-label'] = local.ariaLabel
    const id = controlId()
    if (id) attrs.id = id
    return Object.keys(attrs).length > 0 ? attrs : undefined
  }

  // 逐字段序列化，保留 undefined 与空串的差异，也避免分隔符碰撞 / Serialize per field so undefined and '' stay distinct and delimiters cannot collide
  const currentSignature = () =>
    JSON.stringify([
      local.name ?? null,
      local.value === undefined ? null : local.value,
      !!local.required,
      local.class ?? null,
      controlId() ?? null,
    ])

  const createInstance = () => {
    if (!hostEl) return
    signature = currentSignature()
    instance = new RawCheckbox({
      checked: checked(),
      indeterminate: local.indeterminate ?? false,
      label: local.label ? labelEl : undefined,
      disabled: local.disabled ?? false,
      name: local.name,
      value: local.value,
      required: local.required ?? false,
      prefix: UI_PREFIX,
      className: cn('ew-checkbox', local.class),
      attrs: buildAttrs(),
      onChange: next => {
        bound()?.onInput(next)
        local.onChange?.(next)
      },
    } satisfies CheckboxOptions)
    instance.mount(hostEl)
    // 把 vendor 创建出来的原生 input 交给调用方；实例重建时会再次回调
    // Hand the native input created by the vendor to the caller; it fires again after a rebuild
    const input = hostEl.querySelector('input')
    if (input) local.ref?.(input as HTMLInputElement)
  }

  onMount(() => {
    if (!hostEl) return
    // 清掉 SSR 静态标记，避免与 vendor 实例重复渲染 / Clear the SSR static markup so it does not duplicate the vendor instance
    hostEl.innerHTML = ''
    labelEl = document.createElement('span')
    labelEl.className = 'ew-checkbox__label-content'
    disposeLabel = render(() => local.label, labelEl)
    createInstance()
  })

  createEffect(() => {
    if (!instance) return
    if (currentSignature() !== signature) {
      instance.destroy()
      instance = undefined
      if (hostEl) hostEl.innerHTML = ''
      createInstance()
      return
    }
    const next = checked()
    if (instance.isChecked() !== next) instance.setChecked(next, false)
    const indeterminate = local.indeterminate ?? false
    if (instance.isIndeterminate() !== indeterminate) instance.setIndeterminate(indeterminate)
    instance.setDisabled(local.disabled ?? false)
    instance.setLabel(local.label ? (labelEl as HTMLSpanElement) : '')
    instance.setAttrs(buildAttrs())
  })

  onCleanup(() => {
    instance?.destroy()
    instance = undefined
    disposeLabel?.()
    disposeLabel = undefined
    labelEl = undefined
  })

  // 服务端：输出静态复选框，label 仅支持纯文本 / Server side: emit a static checkbox, the label only supports plain text
  if (isServer) {
    const html = RawCheckbox.renderStatic(
      withStaticPrefix({
        checked: checked(),
        indeterminate: local.indeterminate ?? false,
        disabled: local.disabled ?? false,
        label: staticText(local.label) || undefined,
        name: local.name,
        value: local.value,
        required: local.required ?? false,
        className: cn('ew-checkbox', local.class),
        attrs: buildAttrs(),
      } satisfies CheckboxOptions),
    )
    return (
      <span
        class="ew-checkbox-host"
        // vendor 的静态序列化会丢掉空字符串属性，显式 value="" 需要补回，否则默认提交值为 on
        // The vendor serializer drops empty attributes; restore an explicit value="" so the default submitted value is not "on"
        innerHTML={local.value === '' && !html.includes('value=') ? html.replace('<input ', '<input value="" ') : html}
      />
    )
  }

  return (
    <span
      class="ew-checkbox-host"
      ref={el => {
        hostEl = el
      }}
    />
  )
}
