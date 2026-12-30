import { expect, test, type Page } from '@playwright/test'
import { firstPreview, openDoc } from './helpers'

/** 浮层挂在 body 上，用 :visible 过滤掉动画残留节点 / Overlays live in body; keep visible nodes only */
const visible = (page: Page, selector: string) => page.locator(`${selector}:visible`)

test.describe('反馈组件行为 E2E', () => {
  test('Alert：点关闭按钮后提示条从页面移除并触发 onClose 回调', async ({ page }) => {
    await openDoc(page, 'alert')
    const preview = firstPreview(page)
    const errorAlert = preview.locator('.ew-alert--error')
    await expect(errorAlert.locator('.ew-alert__message')).toHaveText('Submit failed')

    await errorAlert.getByRole('button', { name: 'Close alert', exact: true }).click()

    await expect(errorAlert).toHaveCount(0)
    await expect(visible(page, '.ew-message').filter({ hasText: 'Alert dismissed' })).toHaveCount(1)
  })

  test('Alert：关闭后可用按钮把提示条重新显示出来', async ({ page }) => {
    await openDoc(page, 'alert')
    const preview = page.locator('.doc-preview').nth(1)
    const alert = preview.locator('.ew-alert')
    await expect(alert.locator('.ew-alert__message')).toHaveText('Closable alert')

    await preview.getByRole('button', { name: 'Close alert', exact: true }).click()
    await expect(alert).toHaveCount(0)

    await preview.getByRole('button', { name: 'Show alert again', exact: true }).click()
    await expect(alert).toHaveCount(1)
    await expect(alert.locator('.ew-alert__message')).toHaveText('Closable alert')
  })

  test('Notification：打开基础通知后可用关闭按钮关闭', async ({ page }) => {
    await openDoc(page, 'notification')
    await firstPreview(page).getByRole('button', { name: 'Basic notification', exact: true }).click()

    const card = visible(page, '.ew-notification').filter({ hasText: 'New message' })
    await expect(card).toHaveCount(1)
    await expect(card.locator('.ew-notification__description')).toHaveText(
      'You have one unread message. Click to view details.',
    )

    await card.getByRole('button', { name: 'Close notification', exact: true }).click()
    await expect(card).toHaveCount(0)
  })

  test('Notification：同 key 的通知重复打开只保留一条，可按 key 关闭', async ({ page }) => {
    await openDoc(page, 'notification')
    const preview = page.locator('.doc-preview').nth(2)
    const open = preview.getByRole('button', { name: 'Start sync', exact: true })

    await open.click()
    await open.click()

    const card = visible(page, '.ew-notification').filter({ hasText: 'Syncing…' })
    await expect(page.locator('.ew-notification')).toHaveCount(1)
    await expect(card.locator('.ew-notification__description')).toHaveText(
      'Clicking again replaces the notification with the same key instead of stacking.',
    )

    await preview.getByRole('button', { name: 'Close by key', exact: true }).click()
    await expect(page.locator('.ew-notification')).toHaveCount(0)
  })

  test('Toast：点击提示本身即可手动关闭', async ({ page }) => {
    await openDoc(page, 'toast')
    await firstPreview(page).getByRole('button', { name: 'success', exact: true }).click()

    const toast = visible(page, '.ew-message').filter({ hasText: 'Operation succeeded' })
    await expect(toast).toHaveCount(1)
    await expect(toast).toContainText('Operation succeeded')

    await toast.click()
    await expect(page.locator('.ew-message')).toHaveCount(0)
  })

  test('Toast：toast.dismiss 只关闭最近一条提示', async ({ page }) => {
    await openDoc(page, 'toast')
    const preview = page.locator('.doc-preview').nth(1)
    await preview.getByRole('button', { name: 'Show toast', exact: true }).click()

    const toast = visible(page, '.ew-message').filter({
      hasText: 'This toast can be dismissed manually',
    })
    await expect(toast).toHaveCount(1)

    await preview.getByRole('button', { name: 'Close latest', exact: true }).click()
    await expect(page.locator('.ew-message')).toHaveCount(0)
  })

  test('Confirm：点确定后弹窗关闭并给出成功提示', async ({ page }) => {
    await openDoc(page, 'confirm')
    await firstPreview(page).getByRole('button', { name: 'Delete confirmation', exact: true }).click()

    const modal = visible(page, '.ew-modal')
    await expect(modal.locator('.ew-modal__title')).toHaveText('Confirm deletion')
    await expect(modal.locator('.ew-confirm__message')).toHaveText('This cannot be undone. Continue?')

    await modal.getByRole('button', { name: 'Delete', exact: true }).click()

    await expect(page.locator('.ew-modal')).toHaveCount(0)
    await expect(visible(page, '.ew-message').filter({ hasText: 'Deleted' })).toHaveCount(1)
  })

  test('Confirm：info 类型是单按钮弹窗，点 OK 关闭', async ({ page }) => {
    await openDoc(page, 'confirm')
    await firstPreview(page).getByRole('button', { name: 'info', exact: true }).click()

    const modal = visible(page, '.ew-modal')
    await expect(modal.locator('.ew-modal__title')).toHaveText('Notice')
    await expect(modal.locator('.ew-confirm__message')).toHaveText(
      'This is a plain informational message.',
    )
    await expect(modal.getByRole('button', { name: 'Cancel', exact: true })).toHaveCount(0)

    await modal.getByRole('button', { name: 'OK', exact: true }).click()
    await expect(page.locator('.ew-modal')).toHaveCount(0)
  })

  test('Spin：切换 loading 时遮罩跟随出现与移除', async ({ page }) => {
    await openDoc(page, 'spin')
    const preview = firstPreview(page)
    const wrapper = preview.locator('.ew-spin__wrapper')

    await expect(preview.locator('.ew-spin--lg .ew-spin__tip')).toHaveText('Loading…')
    await expect(wrapper.locator('.ew-spin__mask')).toHaveCount(1)
    await expect(wrapper.locator('.ew-spin__mask .ew-spin__indicator')).toBeVisible()

    await preview.getByRole('button', { name: 'Toggle loading', exact: true }).click()
    await expect(wrapper.locator('.ew-spin__mask')).toHaveCount(0)
    await expect(wrapper.locator('.ew-card__body')).toContainText('Wrapped content gets a mask')

    await preview.getByRole('button', { name: 'Toggle loading', exact: true }).click()
    await expect(wrapper.locator('.ew-spin__mask')).toHaveCount(1)
  })

  test('Spin：结束加载后遮罩与提示文案一起消失', async ({ page }) => {
    await openDoc(page, 'spin')
    const preview = page.locator('.doc-preview').nth(1)
    const mask = preview.locator('.ew-spin__mask')

    await expect(mask.locator('.ew-spin__tip')).toHaveText('Refreshing list…')
    await expect(mask.locator('.ew-spin__indicator')).toBeVisible()

    await preview.getByRole('button', { name: 'Stop loading', exact: true }).click()

    await expect(mask).toHaveCount(0)
    await expect(preview.getByRole('button', { name: 'Start loading', exact: true })).toBeVisible()
    await expect(preview.locator('.ew-card__body')).toContainText('Views: 12,480')
  })
})
