import { readdirSync, readFileSync } from 'node:fs'
import { expect, type Locator, type Page } from '@playwright/test'

const DOCS_DATA_DIR = new URL('../../docs/data/', import.meta.url)

/**
 * 从文档站数据源解析出全部组件页 id，与 docs/data/*.tsx 的 entry.id 对应。
 * 数据源约定条目对象用 4 个空格缩进的 `id: '...'`，嵌套子项缩进更深，
 * 因此这个正则在新增组件后无需改动，数据驱动的用例会自动覆盖到。
 * Parses every component page id from the docs data sources (the entry.id of
 * docs/data/*.tsx). Entries use a 4-space indented `id: '...'` while nested items
 * sit deeper, so new components are picked up without editing this file.
 */
export function collectComponentIds(): string[] {
  const ids = new Set<string>()
  for (const file of readdirSync(DOCS_DATA_DIR)) {
    if (!file.endsWith('.tsx')) continue
    const source = readFileSync(new URL(file, DOCS_DATA_DIR), 'utf8')
    for (const match of source.matchAll(/^ {4}id: '([^']+)'/gm)) ids.add(match[1])
  }
  return [...ids].sort()
}

/** 全部组件页 id / Every component page id */
export const COMPONENT_IDS = collectComponentIds()

/** 打开组件文档页（英文），并等待章节渲染完成 / Opens the English docs page and waits for the entry */
export async function openDoc(page: Page, id: string): Promise<Locator> {
  await page.goto(`/#/en/${id}`)
  const doc = page.locator('.doc-page')
  await expect(doc).toBeVisible()
  await expect(doc.locator('h1').first()).toBeVisible()
  return doc
}

/** 每个组件页的第一个示例区域，行为断言都收敛在这里 */
export const firstPreview = (page: Page): Locator => page.locator('.doc-preview').first()

/** 切换文档站主题；墨夜是唯一的深色预设。按钮限定在页头，避免命中示例里同名的主题切换器 */
/** Switches the docs theme; 墨夜 is the only dark preset. Scoped to the header so demo switchers with the same labels do not collide */
export async function switchTheme(page: Page, name: '纸韵' | '墨夜'): Promise<void> {
  await page.getByRole('banner').getByRole('button', { name, exact: true }).click()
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
