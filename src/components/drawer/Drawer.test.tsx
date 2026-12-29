import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@solidjs/testing-library'
import { Drawer } from './Drawer'

describe('Drawer', () => {
  it('open 时渲染标题与内容', () => {
    render(() => (
      <Drawer open title="抽屉标题" onClose={() => {}}>
        <p>抽屉内容</p>
      </Drawer>
    ))

    const dialog = screen.getByRole('dialog')
    expect(dialog.textContent).toContain('抽屉标题')
    expect(dialog.getAttribute('aria-modal')).toBe('true')
    screen.getByText('抽屉内容')
  })

  it('open 为 false 时不渲染', () => {
    render(() => (
      <Drawer open={false} title="抽屉标题" onClose={() => {}}>
        <p>抽屉内容</p>
      </Drawer>
    ))

    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('按 Esc 与点击关闭按钮都会触发 onClose', () => {
    const onClose = vi.fn()
    render(() => (
      <Drawer open title="抽屉标题" onClose={onClose}>
        <p>抽屉内容</p>
      </Drawer>
    ))

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('button', { name: '关闭' }))
    expect(onClose).toHaveBeenCalledTimes(2)
  })

  it('closeOnMask=false 时点击遮罩不关闭，默认可关闭', () => {
    const onClose = vi.fn()
    const first = render(() => (
      <Drawer open title="抽屉标题" onClose={onClose} closeOnMask={false}>
        <p>抽屉内容</p>
      </Drawer>
    ))

    const overlay = screen.getByRole('dialog').parentElement as HTMLElement
    fireEvent.pointerDown(overlay)
    fireEvent.click(overlay)
    expect(onClose).not.toHaveBeenCalled()
    first.unmount()

    const onClose2 = vi.fn()
    render(() => (
      <Drawer open title="抽屉标题" onClose={onClose2}>
        <p>抽屉内容</p>
      </Drawer>
    ))
    const overlay2 = screen.getByRole('dialog').parentElement as HTMLElement
    fireEvent.pointerDown(overlay2)
    fireEvent.click(overlay2)
    expect(onClose2).toHaveBeenCalledTimes(1)
  })

  it('抽屉内按下、遮罩上松开时不关闭', () => {
    const onClose = vi.fn()
    render(() => (
      <Drawer open title="抽屉标题" onClose={onClose}>
        <p>抽屉内容</p>
      </Drawer>
    ))

    const dialog = screen.getByRole('dialog')
    fireEvent.pointerDown(dialog)
    fireEvent.click(dialog.parentElement as HTMLElement)
    expect(onClose).not.toHaveBeenCalled()
  })

  it('title 支持节点：图标与富文本一起渲染，并作为抽屉名称', () => {
    render(() => (
      <Drawer open title={<><span class="probe-title-icon">★</span>抽屉标题</>} onClose={() => {}}>
        <p>抽屉内容</p>
      </Drawer>
    ))

    const dialog = screen.getByRole('dialog')
    const heading = dialog.querySelector('.ew-drawer__title') as HTMLElement
    expect(heading.querySelector('.probe-title-icon')).toBeTruthy()
    expect(heading.textContent).toBe('★抽屉标题')
    expect(dialog.getAttribute('aria-labelledby')).toBe(heading.id)
  })
})
