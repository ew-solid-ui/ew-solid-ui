import { expect, type Locator, type Page } from '@playwright/test'

/** 覆盖的组件文档页 id，与 docs/data/*.tsx 的 entry.id 对应 */
export type ComponentId =
  | 'button'
  | 'field'
  | 'tooltip'
  | 'popover'
  | 'dropdown'
  | 'select'
  | 'slider'
  | 'switch'
  | 'tabs'
  | 'date-picker'
  | 'auto-complete'
  | 'cascader'
  | 'tour'
  | 'modal'
  | 'drawer'
  | 'table'
  | 'upload'
  | 'carousel'
  | 'form'
  | 'calendar'
  | 'canvas'
  | 'loading-overlay'
  | 'control-panel'
  | 'rich-text-editor'
  | 'code-editor'
  | 'scrollbar'
  | 'anchor'
  | 'back-top'
  | 'bits'

/** 打开英文文档页，并等待组件章节渲染完成 */
export async function openDoc(page: Page, id: ComponentId): Promise<Locator> {
  await page.goto(`/#/en/${id}`)
  const doc = page.locator('.doc-page')
  await expect(doc).toBeVisible()
  await expect(doc.locator('h1').first()).toBeVisible()
  return doc
}

/** 每个组件页的第一个示例区域，行为断言都收敛在这里 */
export const firstPreview = (page: Page): Locator => page.locator('.doc-preview').first()

/** 切换文档站主题；墨夜是唯一的深色预设 */
export async function switchTheme(page: Page, name: '纸韵' | '墨夜'): Promise<void> {
  await page.getByRole('button', { name, exact: true }).click()
  const html = page.locator('html')
  if (name === '墨夜') await expect(html).toHaveAttribute('data-ew-dark', '')
  else await expect(html).not.toHaveAttribute('data-ew-dark', '')
}

/** 等字体与两帧渲染稳定后再截图，减少视觉快照抖动 */
export async function waitForStableRendering(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise<void>(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    )
  })
}