import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@solidjs/testing-library'
import { ConfirmHost, confirmDialog } from './Confirm'

describe('confirmDialog', () => {
  it('挂载宿主后渲染提示文案，点击确定返回 true', async () => {
    render(() => <ConfirmHost />)

    const result = confirmDialog({
      title: '删除确认',
      message: '删除后不可恢复，确定继续吗？',
      confirmText: '删除',
    })

    await waitFor(() => expect(screen.getByText('删除后不可恢复，确定继续吗？')).toBeTruthy())
    expect(screen.getByText('删除确认')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: '删除' }))

    await expect(result).resolves.toBe(true)
    await waitFor(() => expect(screen.queryByText('删除后不可恢复，确定继续吗？')).toBeNull())
  })

  it('点击取消返回 false', async () => {
    render(() => <ConfirmHost />)

    const result = confirmDialog({ message: '确认退出吗？' })

    await waitFor(() => expect(screen.getByText('确认退出吗？')).toBeTruthy())
    fireEvent.click(screen.getByRole('button', { name: '取消' }))

    await expect(result).resolves.toBe(false)
  })

  it('非 confirm 类型只渲染单个按钮', async () => {
    render(() => <ConfirmHost />)

    const result = confirmDialog({ type: 'success', message: '操作已成功完成。' })

    await waitFor(() => expect(screen.getByText('操作已成功完成。')).toBeTruthy())
    expect(screen.getByText('操作成功')).toBeTruthy()
    expect(screen.queryByRole('button', { name: '取消' })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: '知道了' }))

    await expect(result).resolves.toBe(true)
  })

  it('宿主卸载时结算未完成的确认，返回 false 且不留下旧弹窗', async () => {
    const { unmount } = render(() => <ConfirmHost />)

    const result = confirmDialog({ message: '离开前要删除吗？' })
    await waitFor(() => expect(screen.getByText('离开前要删除吗？')).toBeTruthy())

    // 模拟整页离开：宿主卸载后旧调用必须结算，不能一直挂着
    unmount()
    await expect(result).resolves.toBe(false)

    // 返回该页重新挂载宿主时，不该再弹出已经失效的确认框
    render(() => <ConfirmHost />)
    await Promise.resolve()
    expect(screen.queryByText('离开前要删除吗？')).toBeNull()
  })
})
