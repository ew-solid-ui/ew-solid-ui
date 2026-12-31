import { describe, expect, it, vi } from 'vitest'
import { createSignal } from 'solid-js'
import { fireEvent, render, screen } from '@solidjs/testing-library'
import { Modal } from './Modal'
import { DatePicker } from '../date-picker'

describe('Modal', () => {
  it('open 时渲染标题、内容与页脚', () => {
    render(() => (
      <Modal open title="新建作品" onClose={() => {}} footer={<button>保存</button>}>
        <p>弹窗正文</p>
      </Modal>
    ))

    const dialog = screen.getByRole('dialog')
    expect(dialog.textContent).toContain('新建作品')
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    screen.getByText('弹窗正文')
    screen.getByRole('button', { name: '保存' })
  })

  it('open 为 false 时不渲染', () => {
    render(() => (
      <Modal open={false} title="新建作品" onClose={() => {}}>
        <p>弹窗正文</p>
      </Modal>
    ))

    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('按 Esc 与点击关闭按钮都会触发 onClose', () => {
    const onClose = vi.fn()
    render(() => (
      <Modal open title="新建作品" onClose={onClose}>
        <p>弹窗正文</p>
      </Modal>
    ))

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('button', { name: '关闭' }))
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('点击遮罩关闭，closeOnMask=false 时不关闭', () => {
    const onClose = vi.fn()
    const first = render(() => (
      <Modal open title="新建作品" onClose={onClose} closeOnMask={false}>
        <p>弹窗正文</p>
      </Modal>
    ))

    const overlay = screen.getByRole('dialog').parentElement as HTMLElement
    fireEvent.pointerDown(overlay)
    fireEvent.click(overlay)
    expect(onClose).not.toHaveBeenCalled()
    first.unmount()

    const onClose2 = vi.fn()
    render(() => (
      <Modal open title="新建作品" onClose={onClose2}>
        <p>弹窗正文</p>
      </Modal>
    ))
    const overlay2 = screen.getByRole('dialog').parentElement as HTMLElement
    fireEvent.pointerDown(overlay2)
    fireEvent.click(overlay2)
    expect(onClose2).toHaveBeenCalledTimes(1)
  })

  it('弹窗内按下、遮罩上松开时不关闭', () => {
    const onClose = vi.fn()
    render(() => (
      <Modal open title="新建作品" onClose={onClose}>
        <p>弹窗正文</p>
      </Modal>
    ))

    const dialog = screen.getByRole('dialog')
    const overlay = dialog.parentElement as HTMLElement

    // 浏览器在按下与松开目标不一致时，会把 click 派发到共同祖先（遮罩）
    // When pointerdown and pointerup hit different targets, the browser dispatches click on the common ancestor (the overlay)
    fireEvent.pointerDown(dialog)
    fireEvent.click(overlay)
    expect(onClose).not.toHaveBeenCalled()
  })

  it('按下与松开都在遮罩上才关闭，首次点击有效', () => {
    const onClose = vi.fn()
    render(() => (
      <Modal open title="新建作品" onClose={onClose}>
        <p>弹窗正文</p>
      </Modal>
    ))

    const dialog = screen.getByRole('dialog')
    const overlay = dialog.parentElement as HTMLElement

    // 起点不成立后，不能污染下一次真实点击
    // A rejected gesture must not poison the next genuine overlay click
    fireEvent.pointerDown(dialog)
    fireEvent.click(overlay)
    expect(onClose).not.toHaveBeenCalled()

    fireEvent.pointerDown(overlay)
    fireEvent.click(overlay)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('嵌套弹层只有最上层响应 Esc', async () => {
    const outerClose = vi.fn()
    const innerClose = vi.fn()
    const [innerOpen, setInnerOpen] = createSignal(true)

    render(() => (
      <>
        <Modal open title="外层" onClose={outerClose}>
          <p>外层正文</p>
        </Modal>
        <Modal
          open={innerOpen()}
          title="内层"
          onClose={() => {
            innerClose()
            setInnerOpen(false)
          }}
        >
          <p>内层正文</p>
        </Modal>
      </>
    ))

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(innerClose).toHaveBeenCalledTimes(1)
    expect(outerClose).not.toHaveBeenCalled()

    await new Promise(resolve => setTimeout(resolve, 0))
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(outerClose).toHaveBeenCalledTimes(1)
  })

  it('先挂载后打开时，一次 Esc 只关闭最上层', async () => {
    const firstClose = vi.fn()
    const secondClose = vi.fn()
    const [firstOpen, setFirstOpen] = createSignal(false)
    const [secondOpen, setSecondOpen] = createSignal(false)

    render(() => (
      <>
        <Modal
          open={firstOpen()}
          title="先挂载"
          onClose={() => {
            firstClose()
            setFirstOpen(false)
          }}
        >
          <p>先挂载正文</p>
        </Modal>
        <Modal
          open={secondOpen()}
          title="后挂载"
          onClose={() => {
            secondClose()
            setSecondOpen(false)
          }}
        >
          <p>后挂载正文</p>
        </Modal>
      </>
    ))

    // 后挂载的先打开，先挂载的后打开，栈顶是「先挂载」的弹层
    // The later-mounted modal opens first, so the earlier-mounted one is on top
    setSecondOpen(true)
    await new Promise(resolve => setTimeout(resolve, 0))
    setFirstOpen(true)
    await new Promise(resolve => setTimeout(resolve, 0))

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(firstClose).toHaveBeenCalledTimes(1)
    expect(secondClose).not.toHaveBeenCalled()
  })

  it('隐藏输入不参与焦点环', async () => {
    render(() => (
      <Modal open title="焦点环" onClose={() => {}}>
        <button>第一个</button>
        <button>第二个</button>
        <input type="hidden" value="hidden" />
      </Modal>
    ))
    await new Promise(resolve => setTimeout(resolve, 0))

    const first = screen.getAllByRole('button')[0]
    const secondButton = screen.getByRole('button', { name: '第二个' })
    secondButton.focus()
    fireEvent.keyDown(document, { key: 'Tab' })

    expect(document.activeElement).toBe(first)
  })

  it('Tab 与 Shift+Tab 在弹层内循环', async () => {
    render(() => (
      <Modal open title="焦点环" onClose={() => {}}>
        <button>第一个</button>
        <button>第二个</button>
      </Modal>
    ))
    await new Promise(resolve => setTimeout(resolve, 0))

    const buttons = screen.getAllByRole('button')
    const first = buttons[0]
    const last = buttons[buttons.length - 1]

    last.focus()
    fireEvent.keyDown(document, { key: 'Tab' })
    expect(document.activeElement).toBe(first)

    first.focus()
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(last)
  })

  it('传送到 body 的日期面板仍在焦点环内', async () => {
    render(() => (
      <Modal open title="选日期" onClose={() => {}}>
        <DatePicker value="" onSelect={() => {}} />
      </Modal>
    ))
    await new Promise(resolve => setTimeout(resolve, 0))

    const dialog = screen.getByRole('dialog')
    fireEvent.click(dialog.querySelector('.ew-date-picker__trigger') as HTMLElement)
    await new Promise(resolve => setTimeout(resolve, 0))

    // 面板默认挂到 body，已经不在弹窗 DOM 里 / The panel is portalled to body by default
    const panel = document.body.querySelector('.ew-date-picker__panel') as HTMLElement
    expect(panel.parentElement).toBe(document.body)

    // 面板接在弹窗控件之后：Tab 走到最后一格会回到弹窗开头，Shift+Tab 从开头会落到面板末尾
    // The panel follows the dialog's controls, so Tab at its last cell wraps to the dialog start
    // and Shift+Tab from the start lands on the panel's last cell
    const panelButtons = panel.querySelectorAll('button')
    const lastPanelButton = panelButtons[panelButtons.length - 1] as HTMLElement
    const closeButton = dialog.querySelector('.ew-modal__close') as HTMLElement

    lastPanelButton.focus()
    fireEvent.keyDown(document, { key: 'Tab' })
    expect(document.activeElement).toBe(closeButton)

    closeButton.focus()
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(lastPanelButton)

    // 焦点在面板里时 Shift+Tab 不能被当成「跑到弹窗外面」而弹回弹窗控件
    // Shift+Tab inside the panel must not count as focus escaping the dialog
    lastPanelButton.focus()
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(lastPanelButton)
  })

  it('title 支持节点：图标与富文本一起渲染，并作为对话框名称', () => {
    render(() => (
      <Modal open title={<><span class="probe-title-icon">★</span>新建作品</>} onClose={() => {}}>
        <p>弹窗正文</p>
      </Modal>
    ))

    const dialog = screen.getByRole('dialog')
    const heading = dialog.querySelector('.ew-modal__title') as HTMLElement
    expect(heading.querySelector('.probe-title-icon')).toBeTruthy()
    expect(heading.textContent).toBe('★新建作品')
    expect(dialog.getAttribute('aria-labelledby')).toBe(heading.id)
  })
})
