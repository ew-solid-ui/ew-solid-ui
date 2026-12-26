import { expect, test, type Locator, type Page } from '@playwright/test'
import { firstPreview, openDoc } from './helpers'

/**
 * Anchor / BackTop 的滚动定位 E2E。
 * 示例容器都用内联 `overflow: auto`，因此按示例内的滚动容器断言 scrollTop。
 * Anchor and BackTop demos wrap their scroller in an inline `overflow: auto` box, so assertions read its scrollTop.
 */
const scrollerOf = (preview: Locator): Locator => preview.locator('[style*="overflow"]').first()

/**
 * 按示例标题定位预览区。不能用示例里的说明文案做过滤：
 * onEnd 触发后文案会变化，locator 会随之失配。
 * Scope by the demo heading: the note text changes once onEnd fires, so filtering by it breaks the locator.
 */
const demoPreview = (page: Page, heading: string): Locator =>
  page
    .locator('.doc-demo')
    .filter({ has: page.locator('h2', { hasText: heading }) })
    .locator('.doc-preview')
    .first()

test.describe('滚动定位 E2E', () => {
  test('Anchor：点击锚点后容器滚动到对应区块', async ({ page }) => {
    await openDoc(page, 'anchor')

    const preview = firstPreview(page)
    const box = scrollerOf(preview)
    expect(await box.evaluate(element => element.scrollTop)).toBe(0)

    await preview.getByRole('link', { name: 'Usage', exact: true }).click()

    await expect.poll(() => box.evaluate(element => element.scrollTop)).toBeGreaterThan(100)
  })

  test('Anchor：duration 与 onEnd 在跳转结束时回调', async ({ page }) => {
    await openDoc(page, 'anchor')

    const preview = demoPreview(page, 'Custom duration & end callback')
    await expect(preview.getByText('Click an anchor to start')).toBeVisible()
    const box = scrollerOf(preview)

    await preview.getByRole('link', { name: 'Section 3', exact: true }).click()

    // 600ms 逐帧动画结束后 onEnd 才把徽标换成 Scroll finished
    await expect(preview.getByText('Scroll finished', { exact: true })).toBeVisible()
    expect(await box.evaluate(element => element.scrollTop)).toBeGreaterThan(200)
  })

  test('Anchor：切换跳转时长后依然能定位', async ({ page }) => {
    await openDoc(page, 'anchor')

    const preview = demoPreview(page, 'Adjustable jump duration')
    const box = scrollerOf(preview)

    await preview.getByRole('radio', { name: '1200ms' }).click()
    await preview.getByRole('link', { name: 'Section 3', exact: true }).click()

    await expect
      .poll(() => box.evaluate(element => element.scrollTop), { timeout: 5_000 })
      .toBeGreaterThan(150)
  })

  test('BackTop：窗口滚动超过阈值后出现，点击回到顶部', async ({ page }) => {
    await openDoc(page, 'back-top')

    const preview = firstPreview(page)
    await expect(preview.locator('.ew-back-top')).toHaveCount(0)

    await page.evaluate(() => {
      document.documentElement.scrollTop = 1200
    })
    await expect(preview.locator('.ew-back-top')).toBeVisible()

    await preview.locator('.ew-back-top').click()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  })

  test('BackTop：duration 与 onEnd 在回顶结束时回调', async ({ page }) => {
    await openDoc(page, 'back-top')

    const preview = demoPreview(page, 'Custom duration & end callback')
    const box = scrollerOf(preview)

    await box.evaluate(element => {
      element.scrollTop = 400
    })
    await expect(preview.locator('.ew-back-top')).toBeVisible()

    await preview.locator('.ew-back-top').click()

    await expect(preview.getByText(/onEnd fired once the 600ms animation ended/)).toBeVisible()
    await expect.poll(() => box.evaluate(element => element.scrollTop)).toBeLessThan(5)
  })

  test('BackTop：smooth 为 false 时即时回顶并触发 onEnd', async ({ page }) => {
    await openDoc(page, 'back-top')

    const preview = demoPreview(page, 'Instant back-to-top')
    const box = scrollerOf(preview)

    await box.evaluate(element => {
      element.scrollTop = 400
    })
    await expect(preview.locator('.ew-back-top')).toBeVisible()

    await preview.locator('.ew-back-top').click()

    await expect.poll(() => box.evaluate(element => element.scrollTop)).toBe(0)
    await expect(preview.getByText(/jumped straight to the top and onEnd still fired/)).toBeVisible()
  })
})