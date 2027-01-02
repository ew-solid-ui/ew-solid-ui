import { expect, test } from '@playwright/test'

/**
 * ew-solid-ui 主题的布局回归：主题改用组件库的 Layout / Flex / Container / Text 之后，
 * 这里锁住三件事——地标标签还在、组件的排布真的生效、断点里的媒体查询没有被内联样式压掉。
 * Layout regression for the ew-solid-ui theme: after the theme moved to the library's
 * Layout / Flex / Container / Text, these tests pin down the landmarks, the layouts those
 * components produce, and the breakpoint rules that inline styles must not override.
 */
const DOC = 'guide/getting-started/'
const COMPONENT = 'components/button/'

test.describe('文档页骨架', () => {
  test('地标与裸容器：header / main / aside / footer 都由组件渲染', async ({ page }) => {
    await page.goto(DOC)

    // Container as="header" 仍是 header，且没有 Container 的默认内边距
    const header = page.locator('header.ew-doc-nav')
    await expect(header).toHaveCount(1)
    await expect(header).toHaveClass(/ew-container/)

    // LayoutContent bare：main 地标 + 去掉库默认内边距
    const main = page.locator('main.ew-doc-main')
    await expect(main).toHaveCount(1)
    await expect(main).toHaveClass(/ew-layout__content--bare/)
    await expect(main).toHaveCSS('padding-top', '0px')

    // LayoutSider bare：两个侧栏都是 aside，且不带 sider 的宽度 / 边框
    const sider = page.locator('aside.ew-layout__sider--bare')
    await expect(sider).toHaveCount(2)
    await expect(page.locator('aside.ew-doc-sidebar')).toHaveCount(1)
    await expect(page.locator('aside.ew-doc-aside')).toHaveCount(1)
    await expect(page.locator('aside.ew-doc-aside')).toHaveCSS('width', '220px')

    // LayoutFooter bare：footer 地标保留主题自己的页脚内边距
    const footer = page.locator('footer.ew-doc-footer')
    await expect(footer).toHaveCount(1)
    await expect(footer).toHaveClass(/ew-layout__footer--bare/)
    await expect(footer).toHaveCSS('padding-top', '28px')
    await expect(footer).toHaveCSS('padding-left', '24px')
  })

  test('壳层用 Flex、三栏骨架保持 grid', async ({ page }) => {
    await page.goto(DOC)

    // Flex direction="column" 负责整站纵向排布
    const shell = page.locator('.ew-doc-shell')
    await expect(shell).toHaveCSS('display', 'flex')
    await expect(shell).toHaveCSS('flex-direction', 'column')

    // 三栏必须留在原生 div：Flex 的 align 映射是 flex-start，在 grid 里非法
    const body = page.locator('.ew-doc-body')
    await expect(body).toHaveCSS('display', 'grid')
    await expect(body).toHaveCSS('align-items', 'start')
  })

  test('页脚：文案继承页脚字号，友情链接靠右', async ({ page }) => {
    await page.goto(DOC)

    const inner = page.locator('.ew-doc-footer__inner')
    await expect(inner).toHaveCSS('display', 'flex')
    await expect(inner).toHaveCSS('flex-wrap', 'wrap')
    await expect(inner).toHaveCSS('gap', '16px')
    await expect(inner).toHaveCSS('align-items', 'center')

    // Text inherit：走页脚的 13px，而不是组件库 Text 默认的 14px
    await expect(inner.locator('p').first()).toHaveCSS('font-size', '13px')
    await expect(inner.locator('p').first()).toHaveText(/MIT Licensed|MIT 许可/)

    const links = page.locator('.ew-doc-footer__links')
    await expect(links).toHaveCSS('gap', '8px 16px')
    // 右侧留出 76px 给回到顶部按钮；padding 在 links 内部，所以它的右边缘仍贴住页脚
    // 76px is reserved for the back-top button inside links, so its right edge stays flush
    await expect(links).toHaveCSS('padding-right', '76px')

    const innerBox = await inner.boundingBox()
    const linksBox = await links.boundingBox()
    expect(innerBox && linksBox).toBeTruthy()
    const gapToEdge = innerBox!.x + innerBox!.width - (linksBox!.x + linksBox!.width)
    expect(Math.abs(gapToEdge)).toBeLessThanOrEqual(2)
  })

  test('大纲：标题走主题字号，Anchor 挂在 aside 内', async ({ page }) => {
    await page.goto(DOC)

    const title = page.locator('.ew-doc-aside .ew-doc-aside__title')
    await expect(title).toHaveCount(1)
    await expect(title).not.toBeEmpty()
    // Text 不带 inherit，主题的 12px + 大写仍然生效
    await expect(title).toHaveCSS('font-size', '12px')
    await expect(title).toHaveCSS('text-transform', 'uppercase')
    await expect(page.locator('.ew-doc-aside .ew-doc-toc')).toHaveCount(1)
  })

  test('组件页：标题行、示例卡片与 API 表都正常排布', async ({ page }) => {
    await page.goto(COMPONENT)

    const headline = page.locator('.ew-doc-page__headline')
    await expect(headline).toHaveCSS('display', 'flex')
    await expect(headline).toHaveCSS('gap', '12px')
    await expect(headline).toHaveCSS('align-items', 'center')
    await expect(headline).toHaveCSS('flex-wrap', 'wrap')

    // Container as="section" 不能破坏示例卡片的块级盒
    await expect(page.locator('section.ew-doc-demo').first()).toHaveCSS('display', 'block')
    await expect(page.locator('.ew-doc-demo__head').first()).toHaveCSS('gap', '10px')
    const preview = page.locator('.ew-doc-demo__preview').first()
    await expect(preview).toHaveCSS('display', 'flex')
    await expect(preview).toHaveCSS('flex-wrap', 'wrap')
    await expect(preview).toHaveCSS('gap', '12px')

    await expect(page.locator('section.ew-doc-props')).toHaveCount(1)
    // API 表由组件库的 DataTable 渲染，横向滚动交给它自己的 .ew-table__scroll
    await expect(page.locator('section.ew-doc-props .ew-table .ew-table__table')).toBeVisible()
    // 全边框是主题补的：DataTable 默认只有行分隔线
    const cell = page.locator('section.ew-doc-props .ew-table__td').first()
    await expect(cell).toHaveCSS('border-left-width', '1px')
    await expect(cell).toHaveCSS('border-top-width', '1px')
    // 末行也要有下边框：库里的 .ew-table__row:last-child 会清掉它，主题必须用更高权重补回
    // The last row keeps its bottom border too: the library clears it for .ew-table__row:last-child,
    // so the theme has to outrank that rule
    await expect(
      page.locator('section.ew-doc-props .ew-table__row').last().locator('.ew-table__td').first(),
    ).toHaveCSS('border-bottom-width', '1px')
    // 标题改用 Title 渲染之后，字号仍然由主题的 .ew-doc-page__title 掌控
    await expect(page.locator('.ew-doc-page__title')).toHaveCSS('font-size', '32px')
  })

  test('组件页：目录锚点与翻页跟文档页一致', async ({ page }) => {
    await page.goto(COMPONENT)

    // 目录条目由条目的示例与属性表推导，锚点必须真的落在页面里
    await expect(page.locator('.ew-doc-aside .ew-doc-toc a[href="#props"]')).toHaveCount(1)
    await expect(page.locator('.ew-doc-demo#demo-0')).toHaveCount(1)
    await expect(page.locator('.ew-doc-props#props')).toHaveCount(1)
    // fixture 的 /components/ 侧栏只有一个条目：没有邻居时整块翻页不渲染，
    // 否则会留下一条空的分隔线（有邻居时的翻页顺序由 nav 单测覆盖）
    // The fixture's /components/ sidebar holds a single entry, so the pager is skipped entirely
    // instead of leaving an empty separator; ordering with siblings is covered by the nav tests
    await expect(page.locator('.ew-doc-prevnext')).toHaveCount(0)
  })

  test('桌面端没有横向溢出', async ({ page }) => {
    for (const path of [DOC, COMPONENT]) {
      await page.goto(path)
      // dev server 先返回空壳、客户端再异步挂载正文，等到正文可见再量宽度，否则冷启动会量到空页面
      // The dev server returns an empty shell and the client mounts later, so wait for the body
      // before measuring; otherwise a cold start measures an empty page and passes.
      await expect(page.locator('main.ew-doc-main > *').first()).toBeVisible()
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow, `${path} 出现横向滚动 / horizontal scroll on ${path}`).toBeLessThanOrEqual(1)
    }
  })
})

test.describe('中间宽度', () => {
  test('1000px：大纲收起，侧栏与导航链接仍在', async ({ page }) => {
    // 1180px 才收大纲、820px 才收侧栏与导航链接，单测 1000px 这一档才能区分两个断点
    // The outline collapses at 1180px while the sidebar and nav links collapse at 820px, so only
    // this width tells the two breakpoints apart.
    await page.setViewportSize({ width: 1000, height: 800 })
    await page.goto(DOC)

    // 先确认页面已经挂载：dev server 的空壳阶段任何“隐藏”断言都会假通过
    // Prove the page has mounted first: on the empty shell any "hidden" assertion passes for free.
    await expect(page.locator('main.ew-doc-main > *').first()).toBeVisible()
    await expect(page.locator('.ew-doc-nav__links')).toBeVisible()

    await expect(page.locator('.ew-doc-aside')).toBeHidden()
    await expect(page.locator('.ew-doc-body .ew-doc-sidebar')).toBeVisible()
  })
})
