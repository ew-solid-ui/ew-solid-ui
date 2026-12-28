import { For, Show, splitProps, type JSX } from 'solid-js'
import {
  Button,
  Form,
  FormItem,
  InputField,
  Select,
  Switch,
  TextareaField,
  cn,
  createForm,
  useLocale,
  type AnyFormInstance,
  type FormInstance,
  type FormLayout,
  type FormRule,
  type FormValues,
  type SelectOption,
} from 'ew-solid-ui'

export type ProFormControl =
  | 'text'
  | 'password'
  | 'email'
  | 'number'
  | 'date'
  | 'textarea'
  | 'select'
  | 'switch'

export interface ProFormRenderContext {
  form: FormInstance
  value: () => unknown
  setValue: (value: unknown) => void
}

export interface ProFormField {
  name: string
  label: string
  /** 控件类型，默认 text */
  control?: ProFormControl
  placeholder?: string
  options?: SelectOption[]
  rules?: FormRule[]
  /** 仅用于展示必填星号，校验规则仍以 rules 为准 */
  required?: boolean
  help?: string
  disabled?: boolean
  /** 栅格占列数，默认 1 */
  span?: number
  /** 根据当前值控制是否渲染 */
  visible?: (values: FormValues) => boolean
  /** 完全自定义控件 */
  render?: (ctx: ProFormRenderContext) => JSX.Element
}

export interface ProFormProps {
  /** 外部表单实例；不传时内部按 fields 的 rules 创建 */
  form?: AnyFormInstance
  fields: ProFormField[]
  initialValues?: FormValues
  rules?: Record<string, FormRule[]>
  onSubmit?: (values: FormValues) => void | Promise<void>
  layout?: FormLayout
  labelWidth?: string
  /** 栅格列数，默认 2 */
  columns?: number
  submitText?: string
  resetText?: string
  /** 是否展示底部操作区，默认 true */
  showActions?: boolean
  onReset?: () => void
  class?: string
}

/** schema 驱动表单：栅格布局 + 可见性 + 内置操作区，控件全部复用主包组件 */
export function ProForm(props: ProFormProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'form',
    'fields',
    'initialValues',
    'rules',
    'onSubmit',
    'layout',
    'labelWidth',
    'columns',
    'submitText',
    'resetText',
    'showActions',
    'onReset',
    'class',
  ])

  const mergedRules = () => {
    const map: Record<string, FormRule[]> = { ...(local.rules ?? {}) }
    for (const field of local.fields) {
      if (!field.rules?.length) continue
      map[field.name] = [...(map[field.name] ?? []), ...field.rules]
    }
    return map
  }

  const internal = createForm({
    initialValues: local.initialValues,
    rules: mergedRules(),
    onSubmit: values => local.onSubmit?.(values),
  })

  const form = () => local.form ?? internal
  const visibleFields = () => local.fields.filter(field => field.visible?.(form().values()) !== false)

  const valueOf = (name: string) => form().values()[name]

  const setValue = (name: string, value: unknown) => form().setField(name, value)

  const inputType = (control: ProFormControl | undefined) => {
    switch (control) {
      case 'password':
      case 'email':
      case 'number':
      case 'date':
        return control
      default:
        return 'text' as const
    }
  }

  const control = (field: ProFormField) => {
    const name = field.name
    const ctx: ProFormRenderContext = {
      form: form(),
      value: () => valueOf(name),
      setValue: value => setValue(name, value),
    }
    if (field.render) return field.render(ctx)

    switch (field.control ?? 'text') {
      case 'textarea':
        return (
          <TextareaField
            placeholder={field.placeholder}
            disabled={field.disabled}
            value={(valueOf(name) as string | undefined) ?? ''}
            onInput={value => form().field(name).onInput(value)}
            onBlur={() => form().field(name).onBlur()}
          />
        )
      case 'select':
        return (
          <Select
            value={(valueOf(name) as string | undefined) ?? ''}
            options={field.options ?? []}
            placeholder={field.placeholder}
            disabled={field.disabled}
            onSelect={value => setValue(name, value)}
          />
        )
      case 'switch':
        return (
          <Switch
            checked={!!valueOf(name)}
            disabled={field.disabled}
            onChange={checked => setValue(name, checked)}
          />
        )
      default:
        return (
          <InputField
            type={inputType(field.control)}
            placeholder={field.placeholder}
            disabled={field.disabled}
            value={(valueOf(name) as string | number | undefined) ?? ''}
            onInput={value => form().field(name).onInput(value)}
            onBlur={() => form().field(name).onBlur()}
          />
        )
    }
  }

  const reset = () => {
    form().reset()
    local.onReset?.()
  }

  return (
    <Form
      form={form()}
      layout={local.layout ?? 'vertical'}
      labelWidth={local.labelWidth}
      class={cn('ew-pro-form', local.class)}
    >
      <div
        class="ew-pro-form__grid"
        style={{ '--ew-pro-form-columns': String(local.columns ?? 2) }}
      >
        <For each={visibleFields()}>
          {field => (
            // 跨度以变量下发，窄屏把它置回 span 1 时不用 !important
            // Span travels as a variable so narrow screens can reset it to span 1 without !important
            <div
              class="ew-pro-form__cell"
              style={{ '--ew-pro-form-span': String(field.span ?? 1) }}
            >
              <FormItem
                label={field.label}
                name={field.name}
                required={field.required || field.rules?.some(rule => rule.required)}
                help={field.help}
              >
                {control(field)}
              </FormItem>
            </div>
          )}
        </For>
      </div>

      <Show when={local.showActions !== false}>
        <div class="ew-pro-form__actions">
          <Button type="submit" variant="primary">
            {local.submitText ?? t.pro.submit}
          </Button>
          <Button onClick={reset}>{local.resetText ?? t.pro.reset}</Button>
        </div>
      </Show>
    </Form>
  )
}
