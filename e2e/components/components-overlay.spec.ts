import { expect, test, type Locator, type Page } from '@playwright/test'
import { firstPreview, openDoc } from './helpers'

/**
 * 把触发器放到视口底部附近，制造“下方空间不足”。
 * 文档页不够长时先在顶部补一段占位，保证元素能被推到视口底部。
 * Places the trigger near the viewport bottom so there is no room below; prepends a spacer
 * when the docs page is too short to scroll the element down there.
 */
async function placeNearBottom(trigger: Locator): Promise<void> {
  await trigger.scrollIntoViewIfNeeded()
  await trigger.evaluate(element => {
    const target =
      window.scrollY + element.getBoundingClientRect().bottom - window.innerHeight + 12
    if (target < 0) {
      const spacer = document.createElement('div')
      spacer.style.height = `${-target + 40}px`
      document.body.prepend(spacer)
    }
    const next = window.scrollY + element.getBoundingClientRect().bottom - window.innerHeight + 12
    window.scrollTo(0, Math.max(next, 0))
  })
}

/** 浮层必须完整落在视口内 / The panel must stay inside the viewport */
async function expectInsideViewport(page: Page, panel: Locator): Promise<void> {
  await expect(panel).toBeVisible()
  const box = await panel.boundingBox()
  const viewport = page.viewportSize()
  expect(box).not.toBeNull()
  expect(viewport).not.toBeNull()
  expect(box!.y).toBeGreaterThanOrEqual(-1)
  expect(box!.y + box!.height).toBeLessThanOrEqual(viewport!.height + 1)
}

test.describe('浮层定位 E2E', () => {
  test('DatePicker：下方空间不足时面板翻到触发器上方', async ({ page }) => {
    await openDoc(page, 'date-picker')
    const root = firstPreview(page).locator('.ew-date-picker').first()
    const trigger = root.locator('.ew-date-picker__trigger')
    await placeNearBottom(trigger)
    await trigger.click()

    // 面板默认挂到 body，不能用 root 查；翻转后仍带上 --top 类，坐标由内联 style 给出
    // The panel mounts on body by default, so it is not inside root; it keeps the --top class
    // while the coordinates come from inline styles
    const panel = page.locator('.ew-date-picker__panel')
    await expect(panel).toHaveClass(/ew-date-picker__panel--top/)
    await expectInsideViewport(page, panel)

    const triggerBox = await trigger.boundingBox()
    const panelBox = await panel.boundingBox()
    expect(panelBox!.y + panelBox!.height).toBeLessThanOrEqual(triggerBox!.y + 1)
  })

  test('Cascader：下方空间不足时面板翻到触发器上方', async ({ page }) => {
    await openDoc(page, 'cascader')
    const root = firstPreview(page).locator('.ew-cascader').first()
    const trigger = root.locator('.ew-cascader__trigger')
    await placeNearBottom(trigger)
    await trigger.click()

    // 面板默认挂到 body，不能用 root 查；翻转后仍带上 --top 类，坐标由内联 style 给出
    // The panel mounts on body by default, so it is not inside root; it keeps the --top class
    // while the coordinates come from inline styles
    const panel = page.locator('.ew-cascader__panel')
    await expect(panel).toHaveClass(/ew-cascader__panel--top/)
    await expectInsideViewport(page, panel)
  })

  test('Cascader：键盘展开后焦点进入面板，Esc 回到触发器', async ({ page }) => {
    await openDoc(page, 'cascader')
    const trigger = firstPreview(page).locator('.ew-cascader__trigger').first()
    await trigger.focus()
    await page.keyboard.press('Enter')

    // 面板挂在 body 末尾，键盘展开要把焦点送进去，否则 Tab 直接跳过 / The panel sits at the end of
    // body, so a keyboard open has to move focus in or Tab skips it
    const panel = page.locator('.ew-cascader__panel')
    await expect(panel.locator('[role="option"]').first()).toBeFocused()

    await page.keyboard.press('Escape')
    await expect(panel).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })

  test('AutoComplete：下方空间不足时面板翻到输入框上方', async ({ page }) => {
    await openDoc(page, 'auto-complete')
    const root = firstPreview(page).locator('.ew-auto-complete').first()
    const input = root.locator('input')
    await placeNearBottom(input)
    await input.click()

    // 同上：面板挂在 body 上，查询要放到 page 作用域
    // Same as above: the panel lives on body, so the lookup moves to page scope
    const panel = page.locator('.ew-auto-complete__panel')
    await expect(panel).toHaveClass(/ew-auto-complete__panel--top/)
    await expectInsideViewport(page, panel)
  })

  test('Dropdown：箭头贴在卡片直边内，不越过圆角', async ({ page }) => {
    await openDoc(page, 'dropdown')
    await firstPreview(page).locator('.ew-dropdown-trigger').first().click()

    const popper = page.locator('.ew-dropdown-popper.ewcp-tooltip--visible')
    await expect(popper).toHaveCount(1)
    const card = popper.locator('.ew-dropdown')
    const arrow = popper.locator('.ewcp-tooltip__arrow')
    await expect(arrow).toBeVisible()

    const cardBox = await card.boundingBox()
    const arrowBox = await arrow.boundingBox()
    // 水平方向完整落在卡片内，竖向贴着卡片边缘
    // Inside the card horizontally and touching its edge vertically
    expect(arrowBox!.x).toBeGreaterThanOrEqual(cardBox!.x)
    expect(arrowBox!.x + arrowBox!.width).toBeLessThanOrEqual(cardBox!.x + cardBox!.width)
    const gap = Math.min(
      Math.abs(arrowBox!.y + arrowBox!.height - cardBox!.y),
      Math.abs(arrowBox!.y - (cardBox!.y + cardBox!.height)),
    )
    // 箭头是旋转 45° 的方块，包围盒会略有外扩，留 8px 容差
    // The arrow is a 45° rotated square, so its box extends slightly; allow 8px
    expect(gap).toBeLessThanOrEqual(8)
  })

  test('Popover：卡片贴合 popper，箭头沿用卡片配色', async ({ page }) => {
    await openDoc(page, 'popover')
    await firstPreview(page).getByRole('button', { name: 'Click to view' }).click()

    const popper = page.locator('.ew-popover-popper.ewcp-tooltip--visible')
    await expect(popper).toHaveCount(1)
    const card = popper.locator('.ew-popover')
    await expect(card).toBeVisible()

    // padding 归零后卡片应与 popper 完全重合 / With the padding reset, the card and the popper share the same box
    const popperBox = await popper.boundingBox()
    const cardBox = await card.boundingBox()
    expect(Math.abs(popperBox!.x - cardBox!.x)).toBeLessThanOrEqual(1)
    expect(Math.abs(popperBox!.y - cardBox!.y)).toBeLessThanOrEqual(1)
    expect(Math.abs(popperBox!.width - cardBox!.width)).toBeLessThanOrEqual(1)
    expect(Math.abs(popperBox!.height - cardBox!.height)).toBeLessThanOrEqual(1)

    const colors = await popper.evaluate(element => {
      const card = element.querySelector('.ew-popover') as HTMLElement
      const arrow = element.querySelector('.ewcp-tooltip__arrow') as HTMLElement | null
      return {
        card: getComputedStyle(card).backgroundColor,
        arrow: arrow ? getComputedStyle(arrow).backgroundColor : null,
      }
    })
    expect(colors.arrow).toBe(colors.card)
  })

  test('Tour：面板越界时仍完整落在视口内', async ({ page }) => {
    await openDoc(page, 'tour')
    const start = page.getByRole('button', { name: 'Start tour', exact: true })
    await placeNearBottom(start)
    await start.click()

    const panel = page.locator('.ew-tour__panel')
    await expect(panel).toBeVisible()
    await expectInsideViewport(page, panel)

    await panel.getByRole('button', { name: 'Next', exact: true }).click()
    await expectInsideViewport(page, panel)
  })

  test('DatePicker：Modal 里的面板盖过遮罩，Tab 能走进日历', async ({ page }) => {
    await openDoc(page, 'date-picker')
    const demo = page.locator('.doc-preview').nth(3)
    await demo.getByRole('button', { name: 'Open dialog' }).click()

    const dialog = page.locator('.ew-modal')
    const trigger = dialog.locator('.ew-date-picker__trigger')
    await trigger.click()

    // 面板挂到 body，不在弹窗 DOM 里 / The panel mounts on body, outside the dialog DOM
    const panel = page.locator('.ew-date-picker__panel')
    await expect(panel).toBeVisible()
    await expect(panel).toHaveAttribute('data-ew-portal-of', /.+/)

    // 层级必须高于遮罩，否则面板被盖住看不见 / The panel has to outrank the overlay or it hides behind the mask
    const [overlayZ, panelZ] = await Promise.all([
      page.locator('.ew-modal-overlay').evaluate(el => Number(getComputedStyle(el).zIndex)),
      panel.evaluate(el => Number(getComputedStyle(el).zIndex)),
    ])
    expect(panelZ).toBeGreaterThan(overlayZ)

    // 面板中心的最上层元素必须落在面板里，直接验证没有被遮罩挡住
    // The topmost element at the panel centre has to be inside it, which proves the mask is behind
    const box = (await panel.boundingBox())!
    const topmost = await page.evaluate(
      ([x, y]) =>
        Boolean(document.elementFromPoint(x, y)?.closest('.ew-date-picker__panel')),
      [box.x + box.width / 2, box.y + box.height / 2],
    )
    expect(topmost).toBe(true)

    // 焦点环接上了：Tab 走完弹窗自己的控件后进入日历，不会停在弹窗末尾出不去
    // The focus loop is spliced: after the dialog's own controls Tab lands in the calendar
    await trigger.focus()
    await page.keyboard.press('Tab')
    await expect(dialog.getByRole('button', { name: 'Done' })).toBeFocused()
    await page.keyboard.press('Tab')
    const inPanel = await page.evaluate(() =>
      Boolean(document.activeElement?.closest('.ew-date-picker__panel')),
    )
    expect(inPanel).toBe(true)
  })

  test('DatePicker：面板挂到 transform 容器里仍贴着触发器', async ({ page }) => {
    await openDoc(page, 'date-picker')
    const demo = page.locator('.doc-preview').nth(4)
    const trigger = demo.locator('.ew-date-picker__trigger')
    await trigger.click()

    const panel = page.locator('.ew-date-picker__panel')
    await expect(panel).toBeVisible()
    // 面板有 0.14s 的 pop-in（translateY + scale 0.98），动画中途量到的 boundingBox 会缩水并偏移，
    // 必须先等动画结束再比几何
    // The panel runs a 0.14s pop-in (translateY + scale 0.98); boundingBox taken mid-flight is
    // scaled and shifted, so the animation has to finish before comparing geometry
    await panel.evaluate(el =>
      Promise.all(el.getAnimations().map(animation => animation.finished.catch(() => undefined))),
    )

    const triggerBox = (await trigger.boundingBox())!
    const panelBox = (await panel.boundingBox())!
    // 容器带 transform 且面板就挂在它里面，坐标要换算成容器坐标系：左边缘对齐，纵向留 6px 间距（翻上翻下都算）
    // The container is transformed and the panel is mounted inside it, so the coordinates convert
    // into its space: left edges align and the gap stays 6px whether it opens down or flips up
    expect(Math.abs(panelBox.x - triggerBox.x)).toBeLessThanOrEqual(1)
    const below = Math.abs(panelBox.y - (triggerBox.y + triggerBox.height) - 6)
    const above = Math.abs(panelBox.y + panelBox.height - triggerBox.y + 6)
    expect(Math.min(below, above)).toBeLessThanOrEqual(1)

    // transform 容器同时是层叠边界，容器没层级时后面的代码块会盖在面板上：中心点必须命中面板
    // A transformed container is also a stacking boundary; without a level on it the code block
    // below paints over the panel, so the panel centre has to hit the panel itself
    const topmost = await page.evaluate(
      ([x, y]) => Boolean(document.elementFromPoint(x, y)?.closest('.ew-date-picker__panel')),
      [panelBox.x + panelBox.width / 2, panelBox.y + panelBox.height / 2],
    )
    expect(topmost).toBe(true)
  })
})