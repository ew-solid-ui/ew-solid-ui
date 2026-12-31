import { expect, test } from '@playwright/test'

/**
 * 移动端的断点回归：Flex 会把 display / flex-direction 写成内联样式，
 * 主题里靠媒体查询隐藏或改间距的那些规则必须仍然赢。
 * Breakpoint regression on mobile: Flex writes display / flex-direction inline, so the theme's
 * media-query rules for hiding blocks and tightening gaps must still win.
 */
const DOC = 'guide/getting-started/'

test('820px 以下：内层间距回到 8px，导航链接与大纲收起', async ({ page }) => {
  await page.goto(DOC)

  // 主题在断点里把 gap 改成 8px；Flex 没有传 gap，内联样式不会覆盖它
  await expect(page.locator('.ew-doc-nav__inner')).toHaveCSS('gap', '8px')
  await expect(page.locator('.ew-doc-nav__links')).toBeHidden()
  await expect(page.locator('.ew-doc-nav__themes')).toBeHidden()
  // 1180px 断点整体隐藏大纲
  await expect(page.locator('.ew-doc-aside')).toBeHidden()
})

test('抽屉里的侧栏：LayoutSider 被断点规则改回 block', async ({ page }) => {
  await page.goto(DOC)
  await page.locator('.ew-doc-nav__menu').click()

  const drawer = page.locator('#ew-doc-mobile-menu')
  await expect(drawer).toBeVisible()

  const sidebar = drawer.locator('.ew-doc-sidebar')
  await expect(sidebar).toBeVisible()
  // .ew-doc-mobile-menu .ew-doc-sidebar 的特异性高于 .ew-layout__sider
  await expect(sidebar).toHaveCSS('display', 'block')
  await expect(sidebar).toHaveCSS('position', 'static')
})

test('移动端页脚换行且没有横向溢出', async ({ page }) => {
  await page.goto(DOC)

  const inner = page.locator('.ew-doc-footer__inner')
  await expect(inner).toHaveCSS('flex-wrap', 'wrap')

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBeLessThanOrEqual(1)
})
