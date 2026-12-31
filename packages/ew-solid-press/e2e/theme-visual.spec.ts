import { expect, test } from '@playwright/test'

/**
 * 视觉基线：主题改用组件库布局之后，文档页整页、页脚、大纲与首页的外观都要锁住。
 * Visual baselines for the ew-solid-ui theme: the rendered page, footer, outline and home page.
 */
const DOC = 'guide/getting-started/'

test('视觉：文档页整页', async ({ page }) => {
  await page.goto(DOC)
  await expect(page).toHaveScreenshot('doc-page.png', { fullPage: true })
})

test('视觉：页脚', async ({ page }) => {
  await page.goto(DOC)
  await expect(page.locator('.ew-doc-footer')).toHaveScreenshot('footer.png')
})

test('视觉：右侧大纲', async ({ page }) => {
  await page.goto(DOC)
  await expect(page.locator('.ew-doc-aside')).toHaveScreenshot('aside.png')
})

test('视觉：首页整页', async ({ page }) => {
  await page.goto('./')
  await expect(page).toHaveScreenshot('home.png', { fullPage: true })
})
