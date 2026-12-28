import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, waitFor } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { Form } from './Form'
import { FormItem } from './FormItem'
import { createForm, type AnyFormInstance } from './useForm'
import { InputField } from '../field'
import { Checkbox } from '../checkbox'
import { Switch } from '../switch'
import { Slider } from '../slider'
import { RadioGroup } from '../radio'
import { DateTimePicker } from '../date-picker'

const renderForm = (form: AnyFormInstance) =>
  render(() => (
    <Form form={form} labelWidth="80px">
      <FormItem label="标题" name="title" required help="展示在个人主页">
        <InputField
          value={form.field('title').value}
          onInput={form.field('title').onInput}
          onBlur={form.field('title').onBlur}
        />
      </FormItem>
    </Form>
  ))

describe('Form', () => {
  it('渲染 label、必填星号与冒号、帮助文案', () => {
    const form = createForm({ initialValues: { title: '' } })
    const { getByText, container } = renderForm(form)
    expect(getByText('标题')).toBeTruthy()
    expect(getByText('*')).toBeTruthy()
    expect(getByText('展示在个人主页')).toBeTruthy()
    expect(container.querySelector('form')?.className).toContain('ew-form--horizontal')
  })

  it('label 的 for 指向内部输入框，未传 name 时复用 FormItem 的 id', () => {
    const form = createForm({ initialValues: { title: '' } })
    const { container } = renderForm(form)
    const label = container.querySelector('.ew-form-item__label') as HTMLLabelElement
    const input = container.querySelector('input') as HTMLInputElement
    expect(label.getAttribute('for')).toBeTruthy()
    expect(label.getAttribute('for')).toBe(input.id)
  })

  it('输入写回 values 并在 blur 后展示必填错误', async () => {
    const form = createForm({
      initialValues: { title: '' },
      rules: {
        title: [{ required: true, message: '标题不能为空', trigger: 'blur' }],
      },
    })
    const { getByRole, getByText } = renderForm(form)
    fireEvent.input(getByRole('textbox'), { target: { value: '你好' } })
    expect(form.values().title).toBe('你好')

    fireEvent.input(getByRole('textbox'), { target: { value: '' } })
    fireEvent.blur(getByRole('textbox'))
    await waitFor(() => expect(getByText('标题不能为空')).toBeTruthy())
    expect(form.errors().title).toBe('标题不能为空')
  })

  it('提交时先校验，通过后调用 onSubmit', async () => {
    const onSubmit = vi.fn()
    const form = createForm({
      initialValues: { title: '可提交' },
      rules: { title: [{ required: true }] },
      onSubmit,
    })
    const { container } = renderForm(form)
    fireEvent.submit(container.querySelector('form') as HTMLFormElement)
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ title: '可提交' }))
  })

  it('FormItem 有 name 时自动绑定输入框、复选框与开关', () => {
    const form = createForm({ initialValues: { title: '', agree: false, notify: true } })
    const { getByRole } = render(() => (
      <Form form={form}>
        <FormItem label="标题" name="title">
          <InputField />
        </FormItem>
        <FormItem label="同意" name="agree">
          <Checkbox label="同意" />
        </FormItem>
        <FormItem label="通知" name="notify">
          <Switch />
        </FormItem>
      </Form>
    ))

    fireEvent.input(getByRole('textbox'), { target: { value: '自动绑定' } })
    expect(form.values().title).toBe('自动绑定')

    fireEvent.click(getByRole('checkbox'))
    expect(form.values().agree).toBe(true)

    fireEvent.click(getByRole('switch'))
    expect(form.values().notify).toBe(false)
  })

  it('自动绑定时 blur 触发校验', async () => {
    const form = createForm({
      initialValues: { title: '' },
      rules: { title: [{ required: true, message: '标题不能为空' }] },
    })
    const { getByRole, getByText } = render(() => (
      <Form form={form}>
        <FormItem label="标题" name="title" required>
          <InputField />
        </FormItem>
      </Form>
    ))

    fireEvent.blur(getByRole('textbox'))
    await waitFor(() => expect(getByText('标题不能为空')).toBeTruthy())
  })

  it('显式 value 优先于 FormItem 绑定', () => {
    const form = createForm({ initialValues: { title: '表单值' } })
    const { getByRole } = render(() => (
      <Form form={form}>
        <FormItem label="标题" name="title">
          <InputField value="外部值" />
        </FormItem>
      </Form>
    ))

    expect((getByRole('textbox') as HTMLInputElement).value).toBe('外部值')
  })

  it('没有 name 的 FormItem 不注入绑定', () => {
    const form = createForm({ initialValues: {} })
    const { getByRole } = render(() => (
      <Form form={form}>
        <FormItem label="标题">
          <InputField />
        </FormItem>
      </Form>
    ))

    fireEvent.input(getByRole('textbox'), { target: { value: '未绑定' } })
    expect(form.values()).toEqual({})
  })

  it('自动绑定单选组与滑块', () => {
    const form = createForm({ initialValues: { role: 'dev', score: 3 } })
    const { getByRole } = render(() => (
      <Form form={form}>
        <FormItem label="角色" name="role">
          <RadioGroup
            options={[
              { label: '开发', value: 'dev' },
              { label: '设计', value: 'design' },
            ]}
          />
        </FormItem>
        <FormItem label="分值" name="score">
          <Slider min={0} max={10} />
        </FormItem>
      </Form>
    ))

    fireEvent.click(getByRole('radio', { name: '设计' }))
    expect(form.values().role).toBe('design')

    fireEvent.input(getByRole('slider'), { target: { value: '8' } })
    expect(form.values().score).toBe(8)
  })

  it('内层无 name 的 FormItem 隔离外层字段绑定', () => {
    const form = createForm({ initialValues: { outer: true } })
    const { getByRole } = render(() => (
      <Form form={form}>
        <FormItem label="外层" name="outer">
          <FormItem label="内层">
            <Switch />
          </FormItem>
        </FormItem>
      </Form>
    ))

    fireEvent.click(getByRole('switch'))
    expect(form.values().outer).toBe(true)
  })

  it('name 变化后绑定跟随新字段', () => {
    const form = createForm({ initialValues: { a: '', b: '' } })
    const [name, setName] = createSignal('a')
    const { getByRole } = render(() => (
      <Form form={form}>
        <FormItem label="字段" name={name()}>
          <InputField />
        </FormItem>
      </Form>
    ))

    fireEvent.input(getByRole('textbox'), { target: { value: '旧值' } })
    expect(form.values().a).toBe('旧值')

    setName('b')
    fireEvent.input(getByRole('textbox'), { target: { value: '新值' } })
    expect(form.values().b).toBe('新值')
    expect(form.values().a).toBe('旧值')
  })

  it('自动绑定的滑块复用 FormItem 的 id，label 可关联', () => {
    const form = createForm({ initialValues: { score: 3 } })
    const { container, getByRole } = render(() => (
      <Form form={form}>
        <FormItem label="评分" name="score">
          <Slider min={0} max={10} />
        </FormItem>
      </Form>
    ))

    const label = container.querySelector('.ew-form-item__label') as HTMLLabelElement
    expect(label.getAttribute('for')).toBe(getByRole('slider').id)
  })

  it('显式 value / checked 由调用方接管，不写回表单', () => {
    const form = createForm({ initialValues: { selected: ['a'] } })
    const { getByRole } = render(() => (
      <Form form={form}>
        <FormItem label="展示" name="selected">
          <InputField value="只读展示" onInput={() => {}} />
        </FormItem>
        <FormItem label="内部勾选" name="selected">
          <Checkbox checked onChange={() => {}} label="内部勾选" />
        </FormItem>
      </Form>
    ))

    fireEvent.input(getByRole('textbox'), { target: { value: '外部输入' } })
    fireEvent.click(getByRole('checkbox'))
    expect(form.values().selected).toEqual(['a'])
  })

  it('绑定的滑块在 reset 后回到 min，不残留上次交互值', () => {
    const form = createForm({ initialValues: {} })
    const { getByRole } = render(() => (
      <Form form={form}>
        <FormItem label="音量" name="volume">
          <Slider min={0} max={100} />
        </FormItem>
      </Form>
    ))

    const slider = getByRole('slider') as HTMLInputElement
    expect(slider.value).toBe('0')

    fireEvent.input(slider, { target: { value: '40' } })
    expect(form.values()).toEqual({ volume: 40 })

    form.reset()
    expect(slider.value).toBe('0')
  })

  it('自动绑定的滑块失焦触发校验', async () => {
    const form = createForm({
      initialValues: { score: 3 },
      rules: {
        score: [{ validator: value => (Number(value) < 4 ? '分值不能低于 4' : undefined) }],
      },
    })
    const { getByRole, getByText } = render(() => (
      <Form form={form}>
        <FormItem label="评分" name="score">
          <Slider min={0} max={10} />
        </FormItem>
      </Form>
    ))

    fireEvent.blur(getByRole('slider'))
    await waitFor(() => expect(getByText('分值不能低于 4')).toBeTruthy())
  })

  it('reset 恢复初始值并清空错误', async () => {
    const form = createForm({
      initialValues: { title: '' },
      rules: { title: [{ required: true, message: '标题不能为空' }] },
    })
    const { getByRole, queryByText } = renderForm(form)
    fireEvent.input(getByRole('textbox'), { target: { value: '临时值' } })
    expect(form.values().title).toBe('临时值')

    fireEvent.input(getByRole('textbox'), { target: { value: '' } })
    await form.validate()
    expect(queryByText('标题不能为空')).toBeTruthy()

    form.reset()
    expect(form.values().title).toBe('')
    expect(form.errors().title).toBeUndefined()
    await waitFor(() => expect(queryByText('标题不能为空')).toBeNull())
  })
})

describe('createForm', () => {
  it('字段校验支持 pattern 与 validator 异步结果', async () => {
    const form = createForm({
      initialValues: { email: 'bad', code: '12' },
      rules: {
        email: [{ type: 'email' }],
        code: [{ validator: value => (String(value).length > 3 ? undefined : '长度不足') }],
      },
    })
    expect(await form.validateField('email')).toBe(false)
    expect(form.errors().email).toBe('邮箱格式不正确')
    expect(await form.validateField('code')).toBe(false)
    expect(form.errors().code).toBe('长度不足')
    expect(await form.validate()).toBe(false)

    form.setValues({ email: 'a@b.com', code: '1234' })
    expect(await form.validate()).toBe(true)
  })

  it('submitting 在提交期间为 true', async () => {
    let finish: (() => void) | undefined
    const form = createForm({
      initialValues: { title: 'x' },
      onSubmit: () =>
        new Promise<void>(done => {
          finish = done
        }),
    })
    expect(form.submitting()).toBe(false)
    form.submit()
    await waitFor(() => expect(finish).toBeDefined())
    expect(form.submitting()).toBe(true)
    finish?.()
    await waitFor(() => expect(form.submitting()).toBe(false))
  })

  it('labelExtra 渲染在标签行右侧，label 的 for 仍指向控件', () => {
    const form = createForm({ initialValues: { title: '' } })
    const onSpeak = vi.fn()
    const { container, getByText } = render(() => (
      <Form form={form}>
        <FormItem
          label="正文"
          labelExtra={
            <button type="button" onClick={onSpeak}>
              朗读
            </button>
          }
        >
          <InputField value="" onInput={() => {}} />
        </FormItem>
      </Form>
    ))

    const row = container.querySelector('.ew-form-item__label-row') as HTMLElement
    const label = container.querySelector('.ew-form-item__label') as HTMLLabelElement
    const extra = container.querySelector('.ew-form-item__label-extra') as HTMLElement
    expect(row.contains(label)).toBe(true)
    expect(row.contains(extra)).toBe(true)
    expect(extra.textContent).toBe('朗读')
    expect(label.getAttribute('for')).toBe((container.querySelector('input') as HTMLInputElement).id)

    fireEvent.click(getByText('朗读'))
    expect(onSpeak).toHaveBeenCalledTimes(1)
  })

  it('labelWidth 以 CSS 变量下发，不让 inline width 挡住布局重置', () => {
    const form = createForm({ initialValues: { title: '' } })
    const { container } = render(() => (
      <Form form={form} labelWidth="80px" layout="vertical">
        <FormItem label="标题" name="title">
          <InputField value="" onInput={() => {}} />
        </FormItem>
      </Form>
    ))

    const row = container.querySelector('.ew-form-item__label-row') as HTMLElement
    expect(row.style.getPropertyValue('--ew-form-label-width')).toBe('80px')
    expect(row.style.width).toBe('')
  })

  it('label 支持 JSX 节点', () => {
    const form = createForm({ initialValues: { title: '' } })
    const { container } = render(() => (
      <Form form={form}>
        <FormItem
          label={
            <span>
              <strong>正</strong>文
            </span>
          }
        >
          <InputField value="" onInput={() => {}} />
        </FormItem>
      </Form>
    ))

    expect(container.querySelector('.ew-form-item__label')?.textContent).toContain('正文')
  })

  it('Checkbox 传显式 id 时 label 的 for 跟随显式 id', async () => {
    const form = createForm({ initialValues: {} })
    const { container } = render(() => (
      <Form form={form}>
        <FormItem label="同意">
          <Checkbox id="agree" checked={false} onChange={() => {}} />
        </FormItem>
      </Form>
    ))

    const label = container.querySelector('.ew-form-item__label') as HTMLLabelElement
    const input = container.querySelector('input') as HTMLInputElement
    expect(input.id).toBe('agree')
    await waitFor(() => expect(label.getAttribute('for')).toBe('agree'))
  })

  it('RadioGroup 的选项 id 唯一，label 关联第一个选项与组容器', () => {
    const form = createForm({ initialValues: {} })
    const { container } = render(() => (
      <Form form={form}>
        <FormItem label="角色">
          <RadioGroup options={['admin', 'user']} value="admin" onChange={() => {}} />
        </FormItem>
      </Form>
    ))

    const label = container.querySelector('.ew-form-item__label') as HTMLLabelElement
    const inputs = Array.from(container.querySelectorAll('input[type="radio"]')) as HTMLInputElement[]
    expect(inputs).toHaveLength(2)
    expect(new Set(inputs.map(input => input.id)).size).toBe(2)
    expect(inputs[0].id).toBe(label.getAttribute('for'))
    expect(
      container.querySelector('[role="radiogroup"]')?.getAttribute('aria-labelledby'),
    ).toBe(label.id)
  })

  it('DateTimePicker 的两个触发器 id 不重复，label 指向日期触发器', () => {
    const form = createForm({ initialValues: {} })
    const { container } = render(() => (
      <Form form={form}>
        <FormItem label="发布时间">
          <DateTimePicker value="" onSelect={() => {}} />
        </FormItem>
      </Form>
    ))

    const label = container.querySelector('.ew-form-item__label') as HTMLLabelElement
    const triggers = Array.from(
      container.querySelectorAll<HTMLButtonElement>('button[id]'),
    )
    expect(triggers).toHaveLength(2)
    expect(new Set(triggers.map(trigger => trigger.id)).size).toBe(2)
    expect(label.getAttribute('for')).toBe(triggers[0].id)
  })

  it('createForm 泛型让字段名与值类型跟随表单结构', () => {
    interface ProfileForm {
      nickname: string
      age: number
    }

    const form = createForm<ProfileForm>({
      initialValues: { nickname: '', age: 18 },
      rules: { age: [{ type: 'number', min: 18 }] },
    })

    // values() 与 field() 都带出泛型，不再需要自己断言
    const nickname: string = form.values().nickname
    expect(nickname).toBe('')
    expect(form.field('age').value).toBe(18)

    form.setField('age', 20)
    expect(form.values().age).toBe(20)

    // @ts-expect-error 未声明的字段名在类型层被拒绝
    form.setField('nickname2', 'x')
  })
})
