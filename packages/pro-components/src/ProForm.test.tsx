import { fireEvent, render, waitFor } from '@solidjs/testing-library'
import { describe, expect, it, vi } from 'vitest'
import { createForm } from 'ew-solid-ui'
import { ProForm } from './ProForm'

describe('ProForm', () => {
  it('按 schema 渲染字段与控件', () => {
    const { getByText, container } = render(() => (
      <ProForm
        fields={[
          { name: 'name', label: 'Name' },
          { name: 'bio', label: 'Bio', control: 'textarea' },
          { name: 'note', label: 'Note', control: 'switch' },
        ]}
      />
    ))
    expect(getByText('Name')).toBeTruthy()
    expect(getByText('Bio')).toBeTruthy()
    expect(getByText('Note')).toBeTruthy()
    expect(container.querySelector('textarea')).toBeTruthy()
    expect(container.querySelector('[role="switch"]')).toBeTruthy()
  })

  it('字段跨度以 CSS 变量下发，不让 inline grid-column 挡住窄屏重排', () => {
    const { container } = render(() => (
      <ProForm
        fields={[
          { name: 'name', label: 'Name' },
          { name: 'bio', label: 'Bio', span: 2 },
        ]}
      />
    ))

    const cells = container.querySelectorAll('.ew-pro-form__cell')
    expect((cells[0] as HTMLElement).style.getPropertyValue('--ew-pro-form-span')).toBe('1')
    expect((cells[1] as HTMLElement).style.getPropertyValue('--ew-pro-form-span')).toBe('2')
    expect((cells[1] as HTMLElement).style.gridColumn).toBe('')
  })

  it('必填字段展示星号，提交通过后回调 onSubmit', async () => {
    const onSubmit = vi.fn()
    const { container, getByText } = render(() => (
      <ProForm
        initialValues={{ name: 'Ada' }}
        fields={[{ name: 'name', label: 'Name', rules: [{ required: true }] }]}
        onSubmit={onSubmit}
      />
    ))
    expect(getByText('*')).toBeTruthy()
    fireEvent.submit(container.querySelector('form') as HTMLFormElement)
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith({ name: 'Ada' }))
  })

  it('必填缺失时阻止提交并展示错误', async () => {
    const onSubmit = vi.fn()
    const { container, getByText } = render(() => (
      <ProForm
        fields={[{ name: 'name', label: 'Name', rules: [{ required: true, message: 'Need name' }] }]}
        onSubmit={onSubmit}
      />
    ))
    fireEvent.submit(container.querySelector('form') as HTMLFormElement)
    await waitFor(() => expect(getByText('Need name')).toBeTruthy())
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('visible 为 false 的字段不渲染', () => {
    const { queryByText } = render(() => (
      <ProForm
        fields={[
          { name: 'a', label: 'Visible' },
          { name: 'b', label: 'Hidden', visible: () => false },
        ]}
      />
    ))
    expect(queryByText('Visible')).toBeTruthy()
    expect(queryByText('Hidden')).toBeNull()
  })

  it('重置按钮清空输入值', async () => {
    const onReset = vi.fn()
    const { container } = render(() => (
      <ProForm fields={[{ name: 'name', label: 'Name' }]} onReset={onReset} />
    ))
    const input = container.querySelector('input') as HTMLInputElement
    fireEvent.input(input, { target: { value: 'Bob' } })
    await waitFor(() => expect(input.value).toBe('Bob'))

    const buttons = container.querySelectorAll('.ew-pro-form__actions button')
    fireEvent.click(buttons[1]!)
    await waitFor(() => expect(input.value).toBe(''))
    expect(onReset).toHaveBeenCalled()
  })

  it('columns 写入栅格变量，外部 form 实例可复用', () => {
    const form = createForm({ initialValues: { name: 'Grace' } })
    const { container } = render(() => (
      <ProForm form={form} columns={3} showActions={false} fields={[{ name: 'name', label: 'Name' }]} />
    ))
    const grid = container.querySelector('.ew-pro-form__grid') as HTMLElement
    expect(grid.style.getPropertyValue('--ew-pro-form-columns')).toBe('3')
    expect(container.querySelector('.ew-pro-form__actions')).toBeNull()
  })
})
