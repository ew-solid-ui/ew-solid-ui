import { render, fireEvent } from '@solidjs/testing-library'
import { Sender } from './Sender'

const PLACEHOLDER = '输入消息，Enter 发送，Shift + Enter 换行'

describe('Sender', () => {
  it('渲染默认占位文案并在输入时回调', () => {
    const onChange = vi.fn()
    const { getByPlaceholderText } = render(() => <Sender value="" onChange={onChange} />)
    const textarea = getByPlaceholderText(PLACEHOLDER) as HTMLTextAreaElement

    fireEvent.input(textarea, { target: { value: '你好' } })
    expect(onChange.mock.calls[0]?.[0]).toBe('你好')
  })

  it('Enter 发送去除首尾空白后的内容', () => {
    const onSubmit = vi.fn()
    const { getByPlaceholderText } = render(() => (
      <Sender value="  你好  " onChange={() => {}} onSubmit={onSubmit} />
    ))

    fireEvent.keyDown(getByPlaceholderText(PLACEHOLDER), { key: 'Enter' })
    expect(onSubmit).toHaveBeenCalledWith('你好')
  })

  it('Shift + Enter 不触发发送', () => {
    const onSubmit = vi.fn()
    const { getByPlaceholderText } = render(() => (
      <Sender value="你好" onChange={() => {}} onSubmit={onSubmit} />
    ))

    fireEvent.keyDown(getByPlaceholderText(PLACEHOLDER), { key: 'Enter', shiftKey: true })
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('loading 时发送按钮切换为停止并触发 onCancel', () => {
    const onCancel = vi.fn()
    const { getByRole, queryByRole } = render(() => (
      <Sender value="你好" onChange={() => {}} loading onCancel={onCancel} />
    ))

    expect(queryByRole('button', { name: '发送' })).toBeNull()
    fireEvent.click(getByRole('button', { name: '停止生成' }))
    expect(onCancel).toHaveBeenCalledTimes(1)
  })

  it('loadingIcon 为 spinner 时只展示转圈并禁用按钮', () => {
    const onCancel = vi.fn()
    const { getByRole } = render(() => (
      <Sender
        value="你好"
        onChange={() => {}}
        loading
        loadingIcon="spinner"
        onCancel={onCancel}
      />
    ))

    const button = getByRole('button', { name: '停止生成' }) as HTMLButtonElement
    expect(button.disabled).toBe(true)
    expect(button.querySelector('.ew-icon--spin')).toBeTruthy()

    fireEvent.click(button)
    expect(onCancel).not.toHaveBeenCalled()
  })

  it('内容为空时发送按钮不可用', () => {
    const onSubmit = vi.fn()
    const { getByRole } = render(() => <Sender value="   " onChange={() => {}} onSubmit={onSubmit} />)

    fireEvent.click(getByRole('button', { name: '发送' }))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('status 与 footer 渲染在输入区与工具条之间、工具条之后', () => {
    const { container } = render(() => (
      <Sender
        value=""
        onChange={() => {}}
        status={<span>附件 2 个</span>}
        footer={<span>今日剩余 8 次</span>}
      />
    ))

    const root = container.querySelector('.ew-sender') as HTMLElement
    const status = root.querySelector('.ew-sender__status') as HTMLElement
    const footer = root.querySelector('.ew-sender__footer') as HTMLElement
    const extra = root.querySelector('.ew-sender__extra') as HTMLElement

    expect(status.textContent).toContain('附件 2 个')
    expect(extra.textContent).toContain('今日剩余 8 次')
    // 状态行在输入区之后、工具条之前；extra 在工具条之后
    expect(status.compareDocumentPosition(footer) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(footer.compareDocumentPosition(extra) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})
