import { Show, createMemo, createSignal, createUniqueId, splitProps, type JSX } from 'solid-js'
import { cn } from '../../utils/cn'
import { useFormContext } from './Form'
import {
  FormItemContext,
  FormItemFieldContext,
  type FormItemField,
} from './FormItemContext'

/**
 * 始终下发 Provider：没有 name 时传 undefined 主动隔离外层绑定，避免嵌套 FormItem 串字段。
 * keyed 让 name 变化时重建 Provider，绑定不会停留在旧字段。
 * Always provide: an undefined value isolates any outer binding, so a nested FormItem cannot leak
 * into the outer field. keyed rebuilds the Provider when the name changes, so bindings never stick
 * to the previous field.
 */
function FieldScope(props: { field?: FormItemField; children: JSX.Element }) {
  return (
    <Show
      keyed
      when={props.field}
      fallback={
        <FormItemFieldContext.Provider value={undefined}>
          {props.children}
        </FormItemFieldContext.Provider>
      }
    >
      {field => (
        <FormItemFieldContext.Provider value={field}>
          {props.children}
        </FormItemFieldContext.Provider>
      )}
    </Show>
  )
}

export interface FormItemProps {
  /** 标签文案；传 JSX 可放富文本，交互按钮请用 labelExtra / Label copy; pass JSX for rich text, and use labelExtra for action buttons */
  label?: string | JSX.Element
  /** 标签行右侧的插槽（如「朗读」按钮），与 label 同一行 / Slot on the right of the label row (e.g. a read-aloud button), sharing the label line */
  labelExtra?: JSX.Element
  /** 字段名：既用于展示 form.rules 的错误，也把值与校验自动绑定给内部受控组件
   *  Field name: shows the form.rules error and auto-binds the value plus validation to the inner control */
  name?: string
  required?: boolean
  /** 常驻帮助文案 / Persistent help text */
  help?: string
  /** 底部补充说明 / Supplementary note below the control */
  extra?: string
  status?: 'error' | 'warning' | 'success'
  labelWidth?: string
  class?: string
  children: JSX.Element
}

/** 表单项：标签 / 必填星号 / 控件 / 错误与帮助文案；传了 name 时通过上下文自动绑定内部控件的值与校验
 *  Form item: label, required asterisk, control, error and help text; with a name it auto-binds the inner control's value and validation through context */
export function FormItem(props: FormItemProps) {
  const [local] = splitProps(props, [
    'label',
    'labelExtra',
    'name',
    'required',
    'help',
    'extra',
    'status',
    'labelWidth',
    'class',
    'children',
  ])
  const ctx = useFormContext()
  // label 的 for 指向这个 id，内部 InputField / TextareaField 未显式传 name 时复用它
  // The label's for points at this id; inner InputField / TextareaField reuse it when no name is given
  const controlId = `ew-form-item-${createUniqueId()}`
  // 内部控件传了显式 id 时，label 的 for 跟随它，避免指向自动生成的 id
  // When an inner control passes an explicit id, the label's for follows it instead of the generated id
  const [registeredIds, setRegisteredIds] = createSignal<string[]>([])
  const registerControlId = (id: string) => {
    setRegisteredIds(ids => [...ids, id])
    return () => setRegisteredIds(ids => ids.filter(item => item !== id))
  }
  const forId = () => registeredIds()[0] ?? controlId

  const error = () => (local.name ? ctx?.form.errors()[local.name] : undefined)
  const labelId = () => (local.label !== undefined ? `${controlId}-label` : undefined)
  /**
   * label 宽度只以 CSS 变量下发，由样式表决定是否生效：纵向布局与窄屏要把它置回 auto，
   * 写成 inline width 就只剩 !important 能压回来。
   * The label width travels as a CSS variable so the stylesheet decides where it applies:
   * vertical and narrow layouts reset it to auto, which an inline width would block.
   */
  const labelWidth = () => local.labelWidth ?? ctx?.labelWidth()

  /**
   * 字段绑定：复用 form.field 的写入与校验时机，value 每次重新取，保证控件拿到的是实时值。
   * Field binding: reuse form.field for writes and validation timing, and re-read value each time
   * so the control always sees the live value.
   */
  const field = createMemo<FormItemField | undefined>(() => {
    const name = local.name
    const form = ctx?.form
    if (!name || !form) return undefined
    return {
      name,
      value: () => form.field(name).value,
      onInput: value => form.field(name).onInput(value),
      onBlur: () => form.field(name).onBlur(),
      error: () => form.errors()[name],
    }
  })

  return (
    <FormItemContext.Provider value={{ controlId, labelId, registerControlId }}>
      <div
        class={cn(
          'ew-form-item',
          local.status && `ew-form-item--${local.status}`,
          error() && 'ew-form-item--error',
          local.class,
        )}
      >
        <Show when={local.label !== undefined || local.labelExtra !== undefined}>
          <div
            class="ew-form-item__label-row"
            style={labelWidth() ? { '--ew-form-label-width': labelWidth()! } : undefined}
          >
            <Show when={local.label !== undefined}>
              <label
                id={labelId()}
                class="ew-form-item__label"
                classList={{ 'ew-form-item__label--colon': ctx?.colon() }}
                for={forId()}
              >
                {local.label}
                <Show when={local.required}>
                  <span class="ew-form-item__required" aria-hidden="true">
                    *
                  </span>
                </Show>
              </label>
            </Show>
            <Show when={local.labelExtra}>
              <div class="ew-form-item__label-extra">{local.labelExtra}</div>
            </Show>
          </div>
        </Show>
        <div class="ew-form-item__control">
          <FieldScope field={field()}>{local.children}</FieldScope>
          <Show when={error()}>
            <div class="ew-form-item__error">{error()}</div>
          </Show>
          <Show when={!error() && local.help}>
            <div class="ew-form-item__help">{local.help}</div>
          </Show>
          <Show when={local.extra}>
            <div class="ew-form-item__extra">{local.extra}</div>
          </Show>
        </div>
      </div>
    </FormItemContext.Provider>
  )
}
