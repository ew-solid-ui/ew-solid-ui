import { expect, test } from '@playwright/test'
import { COMPONENT_IDS, firstPreview, openDoc, switchTheme, waitForStableRendering } from './helpers'

/**
 * 全量视觉回归：110 个组件页 × 明/暗两套主题，各截首个示例区。
 * 名单与冒烟、无障碍用例同源（docs/data 的条目 id），新增组件自动纳入。
 *
 * Full visual regression: every component page in both themes, screenshotting the first demo.
 * The list shares its source with the smoke and a11y specs, so new components join automatically.
 *
 * 含实时内容（画布、视频、iframe、自动播放、逐字输出、远程图片）的节点统一打码：
 * 这些区域每次截图的像素本来就不一样，打码后仍然能校验布局、间距与配色。
 * Nodes with live content (canvas, video, iframes, autoplay, typewriter, remote images) are masked:
 * their pixels differ on every run, while masking still verifies layout, spacing and colors.
 */
const LIVE_CONTENT_MASK =
  'canvas, video, iframe, img[src^="http"], .ew-carousel__track, .ew-typewriter, .ew-chart__canvas'

/** 浮层挂在 body 的组件，需要单独截取浮层本身 / Components whose overlay lives in body need their own target */
const OVERLAY_CASES: Record<string, { open: (page: Parameters<typeof openDoc>[0]) => Promise<void>; target: string }> = {
  modal: {
    open: async page => {
      await firstPreview(page).getByRole('button', { name: 'Open modal' }).click()
      await expect(page.getByRole('dialog')).toBeVisible()
    },
    target: '[role="dialog"]',
  },
  drawer: {
    open: async page => {
      await firstPreview(page).getByRole('button', { name: 'Open drawer' }).click()
      await expect(page.locator('.ew-drawer').first()).toBeVisible()
    },
    target: '.ew-drawer',
  },
}

for (const id of COMPONENT_IDS) {
  for (const theme of ['light', 'dark'] as const) {
    test(`视觉：${id} / ${theme}`, async ({ page }) => {
      await openDoc(page, id)
      if (theme === 'dark') await switchTheme(page, '墨夜')

      const overlay = OVERLAY_CASES[id]
      if (overlay) await overlay.open(page)

      const target = overlay ? page.locator(overlay.target).first() : firstPreview(page)
      await expect(target).toBeVisible()
      await waitForStableRendering(page)
      await expect(target).toHaveScreenshot(`${id}-${theme}.png`, {
        mask: overlay ? [] : [target.locator(LIVE_CONTENT_MASK)],
      })
    })
  }
}
