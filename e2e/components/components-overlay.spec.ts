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

    const panel = root.locator('.ew-cascader__panel')
    await expect(panel).toHaveClass(/ew-cascader__panel--top/)
    await expectInsideViewport(page, panel)
  })

  test('AutoComplete：下方空间不足时面板翻到输入框上方', async ({ page }) => {
    await openDoc(page, 'auto-complete')
    const root = firstPreview(page).locator('.ew-auto-complete').first()
    const input = root.locator('input')
    await placeNearBottom(input)
    await input.click()

    const panel = root.locator('.ew-auto-complete__panel')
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
})