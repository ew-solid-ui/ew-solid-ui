import { expect, test, type Page } from '@playwright/test'
import { COMPONENT_IDS } from './helpers'

/**
 * 全量冒烟：把文档站上每一个组件页都打开一遍，覆盖「路由 / 首屏渲染 / 示例挂载 / 运行时无报错」。
 * 用例由 docs/data 的条目 id 驱动，新增组件会自动纳入，不需要再手写名单。
 * Full smoke pass: opens every component page of the docs site and checks routing,
 * first paint, demo mounting and a clean runtime. The list is derived from docs/data,
 * so new components join automatically.
 */
/** 外部编辑器 iframe 的域名 / Host of the embedded external editor */
const EXTERNAL_EDITOR_HOST = 'ew-code-editor.eveningwater.com'

/** 外部编辑器页面加载失败时的典型报错 / Load-failure shapes of the external editor page */
const EXTERNAL_EDITOR_ERRORS = [/Unexpected token 'export'/, /reading 'addEventListener'/]

/**
 * 判断错误是否来自外部编辑器 iframe。
 * 要求「页面里确实有这个 iframe」且「消息是它加载失败时的典型形态」同时成立，
 * 这样主文档里出现的同名真实错误仍会被报出来。
 * Whether the error comes from the external editor iframe. Both the frame being present and the
 * message matching one of its load-failure shapes must hold, so identical real errors raised by
 * the main document are still reported.
 */
const isExternalFrameError = (page: Page, message: string) => {
  if (!EXTERNAL_EDITOR_ERRORS.some(pattern => pattern.test(message))) return false
  return page.frames().some(frame => frame.url().includes(EXTERNAL_EDITOR_HOST))
}

test.describe('组件冒烟 E2E', () => {  test('组件清单解析完整', () => {
    // 低于 100 通常说明 docs/data 的条目格式变了，正则需要同步调整
    // Fewer than 100 almost always means the entry format changed and the regex needs a look
    expect(COMPONENT_IDS.length).toBeGreaterThanOrEqual(100)
  })

  for (const id of COMPONENT_IDS) {
    test(`${id}：渲染、示例挂载、无控制台报错`, async ({ page }) => {
      const errors: string[] = []
      page.on('console', message => {
        if (message.type() !== 'error') return
        const text = message.text()
        const url = message.location()?.url ?? ''
        // 示例里引用远程图片 / 视频，受限网络下会 403；只要不是本地资源就算环境问题
        // Demos reference remote images and videos, which return 403 on restricted networks;
        // only local resource failures indicate a real regression
        if (text.includes('Failed to load resource') && !url.startsWith('http://localhost')) return
        errors.push(url ? `${text} (${url})` : text)
      })
      page.on('pageerror', error => {
        // 默认适配器把编辑器放在指向外部站点的 iframe 里（ew-code-editor.eveningwater.com）。
        // 外网受限时那个页面会自己抛语法 / 初始化错误，与本仓库代码无关，不能算回归。
        // The default adapter embeds an external editor site in an iframe. On a restricted network
        // that page throws its own syntax / init errors, which are not regressions here.
        if (isExternalFrameError(page, error.message)) return
        errors.push(error.message)
      })

      await page.goto(`/#/en/${id}`)
      const doc = page.locator('.doc-page')
      await expect(doc.locator('h1').first()).toBeVisible()
      // 每个组件页至少应渲染一个示例区（含标题与预览）
      await expect(doc.locator('.doc-demo').first()).toBeVisible()
      await expect(doc.locator('.doc-preview').first()).toBeVisible()

      expect(errors).toEqual([])
    })
  }
})
