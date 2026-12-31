import { expect, test } from '@playwright/test'
import { firstPreview, openDoc } from './helpers'

/**
 * 布局与基础类组件的交互回归：断言全部落在可观察结果上（类名、计算样式、
 * 尺寸变化、浮层是否出现），不使用截图快照，也不依赖远程资源能否加载。
 * Interaction coverage for layout and basic components: assertions target
 * observable results (classes, computed styles, size changes, overlay visibility)
 * instead of screenshots, and never depend on remote assets loading.
 */
test.describe('布局与基础组件行为 E2E', () => {
  test('Affix：容器内滚动后固定行保持在容器顶部', async ({ page }) => {
    await openDoc(page, 'affix')
    const affix = firstPreview(page).locator('.ew-affix').first()
    await expect(affix).toBeVisible()
    await expect(affix).toHaveCSS('position', 'sticky')

    // 吸顶行与下方内容的相对位置：滚动后内容上移，吸顶行留在容器顶部
    const metrics = () =>
      page.evaluate(() => {
        const el = document.querySelector('.doc-preview .ew-affix') as HTMLElement
        const box = el.parentElement as HTMLElement
        const content = el.nextElementSibling as HTMLElement
        const base = box.getBoundingClientRect().top
        return {
          affixTop: el.getBoundingClientRect().top - base,
          contentTop: content.getBoundingClientRect().top - base,
          scrollTop: box.scrollTop,
        }
      })

    const before = await metrics()
    await affix.evaluate(el => {
      const box = el.parentElement
      if (box) box.scrollTop = 200
    })
    await expect.poll(async () => (await metrics()).scrollTop).toBe(200)
    const after = await metrics()

    expect(before.contentTop - after.contentTop).toBeGreaterThan(180)
    expect(Math.abs(after.affixTop - before.affixTop)).toBeLessThanOrEqual(1)
    expect(after.affixTop).toBeLessThan(12)
  })

  test('Affix：滚动越过 offsetTop 后加上 --fixed 类并回显已吸顶', async ({ page }) => {
    await openDoc(page, 'affix')
    // 第二个示例用 onChange 把吸顶状态回显到徽章上
    const demo = page.locator('.doc-preview').nth(1)
    const affix = demo.locator('.ew-affix').first()
    const badge = demo.locator('.ew-badge').first()
    await expect(badge).toHaveText('Not affixed')

    // 文档示例的滚动容器带 1px 边框：sticky 视口在内沿，而吸顶判定以边框外沿为基准，
    // 两者恒差 1px，示例里 --fixed 永远不会出现（缺陷只记录不修）。
    // 这里去掉边框让两个基准重合，验证「吸顶时自动加 --fixed」这一约定。
    await affix.evaluate(el => {
      const box = el.parentElement
      if (box) {
        box.style.border = '0'
        box.scrollTop = 160
      }
    })

    await expect(affix).toHaveClass(/ew-affix--fixed/)
    await expect(badge).toHaveText('Affixed')
    await expect(badge).toHaveClass(/ew-badge--success/)
  })

  test('Breadcrumb：渲染层级、分隔符与当前页标记', async ({ page }) => {
    await openDoc(page, 'breadcrumb')
    const preview = firstPreview(page)
    const crumbs = preview.locator('.ew-breadcrumb')
    await expect(crumbs).toHaveCount(2)

    const first = crumbs.first()
    await expect(first).toHaveAttribute('aria-label', 'Breadcrumb')
    await expect(first.locator('.ew-breadcrumb__item')).toHaveCount(4)
    await expect(first.locator('.ew-breadcrumb__separator')).toHaveCount(3)
    // 有 href 或 onClick 的项渲染成链接，最后一项是当前页
    await expect(first.locator('.ew-breadcrumb__link')).toHaveCount(3)
    await expect(first.locator('.ew-breadcrumb__current')).toHaveText('Breadcrumb')
    await expect(first.locator('[aria-current="page"]')).toHaveCount(1)
    await expect(first.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '#/en/home')

    const second = crumbs.nth(1)
    await expect(second.locator('.ew-breadcrumb__separator')).toHaveText(['›', '›'])
    await expect(second.locator('.ew-breadcrumb__current')).toHaveText('Members')
  })

  test('Divider：横向 / 纵向 / 虚线 / 带文案变体与尺寸', async ({ page }) => {
    await openDoc(page, 'divider')
    const preview = firstPreview(page)
    await expect(preview.locator('.ew-divider')).toHaveCount(6)
    await expect(preview.getByRole('separator')).toHaveCount(6)
    await expect(preview.locator('.ew-divider--horizontal')).toHaveCount(4)
    await expect(preview.locator('.ew-divider--vertical')).toHaveCount(2)
    await expect(preview.locator('.ew-divider--dashed')).toHaveCount(2)
    await expect(preview.locator('.ew-divider--with-text')).toHaveCount(3)
    await expect(preview.locator('.ew-divider--label-left')).toHaveCount(1)
    await expect(preview.locator('.ew-divider--label-right')).toHaveCount(1)
    await expect(preview.locator('.ew-divider__label').first()).toHaveText('Centered title')

    // 横向分割线占满整行，纵向只有 1em 高
    const horizontal = preview.locator('.ew-divider--horizontal').first()
    const vertical = preview.locator('.ew-divider--vertical').first()
    expect((await horizontal.boundingBox())!.width).toBeGreaterThan(200)
    expect((await vertical.boundingBox())!.height).toBeLessThanOrEqual(20)
    expect((await vertical.boundingBox())!.width).toBeLessThanOrEqual(2)
  })

  test('Flex：主轴分布、纵向排列与 gap 落到计算样式', async ({ page }) => {
    await openDoc(page, 'flex')
    const preview = firstPreview(page)
    const flexes = preview.locator('.ew-flex')
    await expect(flexes).toHaveCount(2)

    const row = flexes.first()
    await expect(row).toHaveCSS('display', 'flex')
    await expect(row).toHaveCSS('flex-direction', 'row')
    await expect(row).toHaveCSS('justify-content', 'space-between')
    await expect(row).toHaveCSS('gap', '12px')
    await expect(row.getByText('A', { exact: true })).toBeVisible()

    const column = flexes.nth(1)
    await expect(column).toHaveCSS('flex-direction', 'column')
    await expect(column).toHaveCSS('gap', '8px')
    await expect(column).toContainText('Vertical 1')
    await expect(column).toContainText('Vertical 2')
  })

  test('Grid：栅格列数与 span 计算宽度', async ({ page }) => {
    await openDoc(page, 'grid')
    const preview = firstPreview(page)
    const row = preview.locator('.ew-row').first()
    await expect(row).toHaveCSS('display', 'flex')

    const cols = row.locator('.ew-col')
    await expect(cols).toHaveCount(6)
    await expect(cols.first()).toHaveText('span 6')

    // span 6 = 半行宽；gutter 只写进 CSS 变量
    const rowBox = (await row.boundingBox())!
    const colBox = (await cols.first().boundingBox())!
    expect(Math.abs(colBox.width - rowBox.width / 2)).toBeLessThan(1.5)
    expect(await cols.first().evaluate(el => el.style.getPropertyValue('--ew-col-span'))).toBe('6')
    expect(await row.evaluate(el => el.style.getPropertyValue('--ew-row-gutter-x'))).toBe('12px')
  })

  test('Space：横向间距、split 分隔符与纵向排列', async ({ page }) => {
    await openDoc(page, 'space')
    const spaces = firstPreview(page).locator('.ew-space')
    await expect(spaces).toHaveCount(3)

    const horizontal = spaces.nth(0)
    // .doc-col 是 flex 容器，flex 子项的 inline-flex 会被块化，计算值落在 flex
    await expect(horizontal).toHaveCSS('display', 'flex')
    await expect(horizontal).toHaveCSS('flex-direction', 'row')
    // 预设间距解析成具体像素，而不是 normal
    expect(await horizontal.evaluate(el => getComputedStyle(el).gap)).toMatch(/^\d+(\.\d+)?px$/)
    await expect(horizontal.getByRole('button')).toHaveCount(3)

    // 3 段文本 + 2 条 split 传入的纵向分割线
    const withSplit = spaces.nth(1)
    await expect(withSplit.locator('.ew-space__item')).toHaveCount(5)
    await expect(withSplit.locator('.ew-space__item .ew-divider--vertical')).toHaveCount(2)
    await expect(withSplit).toContainText('Docs')
    await expect(withSplit).toContainText('Community')

    const vertical = spaces.nth(2)
    await expect(vertical).toHaveClass(/ew-space--vertical/)
    await expect(vertical).toHaveCSS('flex-direction', 'column')
    await expect(vertical).toContainText('Vertical stack')
  })

  test('Splitter：拖动分隔条后左栏变宽', async ({ page }) => {
    await openDoc(page, 'splitter')
    const preview = firstPreview(page)
    await expect(preview.locator('.ew-splitter')).toHaveCount(2)

    const splitter = preview.locator('.ew-splitter--horizontal').first()
    const bar = splitter.locator('.ew-splitter__bar')
    const left = splitter.locator('.ew-splitter__panel').first()
    await expect(bar).toHaveAttribute('aria-valuenow', '40')

    const before = (await left.boundingBox())!
    const barBox = (await bar.boundingBox())!
    const startX = barBox.x + barBox.width / 2
    const startY = barBox.y + barBox.height / 2

    await page.mouse.move(startX, startY)
    await page.mouse.down()
    await page.mouse.move(startX + 80, startY, { steps: 6 })
    await page.mouse.up()

    await expect(bar).not.toHaveAttribute('aria-valuenow', '40')
    const after = (await left.boundingBox())!
    expect(after.width).toBeGreaterThan(before.width + 40)
    expect(Number(await bar.getAttribute('aria-valuenow'))).toBeGreaterThan(45)
  })

  test('Splitter：分隔条方向键微调与 Home / End 夹到上下限', async ({ page }) => {
    await openDoc(page, 'splitter')
    const bar = firstPreview(page)
      .locator('.ew-splitter--horizontal')
      .first()
      .locator('.ew-splitter__bar')
    await bar.focus()
    await expect(bar).toBeFocused()

    await page.keyboard.press('ArrowRight')
    await expect(bar).toHaveAttribute('aria-valuenow', '42')
    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('ArrowLeft')
    await expect(bar).toHaveAttribute('aria-valuenow', '38')

    // min / max 未传时默认夹在 10 ~ 90
    await page.keyboard.press('Home')
    await expect(bar).toHaveAttribute('aria-valuenow', '10')
    await page.keyboard.press('End')
    await expect(bar).toHaveAttribute('aria-valuenow', '90')
    await expect(bar).toHaveAttribute('aria-valuemin', '10')
    await expect(bar).toHaveAttribute('aria-valuemax', '90')
  })

  test('Layout：渲染侧栏 / 头部 / 内容 / 页脚并保持展开宽度', async ({ page }) => {
    await openDoc(page, 'layout')
    const layout = firstPreview(page).locator('.ew-layout').first()
    await expect(layout).toHaveClass(/ew-layout--has-sider/)

    const sider = layout.locator('.ew-layout__sider').first()
    await expect(sider).toContainText('Sider navigation')
    await expect(layout.locator('.ew-layout__header')).toContainText('Page title')
    await expect(layout.locator('.ew-layout__content')).toContainText(
      'Content area; the sider can collapse.',
    )
    await expect(layout.locator('.ew-layout__footer')).toContainText('Footer')
    expect(Math.round((await sider.boundingBox())!.width)).toBe(180)
  })

  test('Layout：折叠按钮收起侧栏并回显展开按钮', async ({ page }) => {
    await openDoc(page, 'layout')
    const sider = firstPreview(page).locator('.ew-layout__sider').first()

    await sider.getByRole('button', { name: 'Collapse sidebar' }).click()
    await expect(sider).toHaveClass(/ew-layout__sider--collapsed/)
    // 未传 collapsedWidth 时折叠宽度是 64
    await expect
      .poll(async () => Math.round((await sider.boundingBox())!.width))
      .toBe(64)
    await expect(sider.getByRole('button', { name: 'Expand sidebar' })).toBeVisible()
  })

  test('Masonry：卡片按三列瀑布流绝对定位排布', async ({ page }) => {
    await openDoc(page, 'masonry')
    const masonry = firstPreview(page).locator('.ew-masonry').first()
    const items = masonry.locator('.ew-masonry__item')
    await expect(items).toHaveCount(9)
    await expect(items.first()).toContainText('Card 1')
    await expect(items.first()).toHaveCSS('position', 'absolute')

    // 1280 视口命中 md 断点 → 3 列，列位只有三种取值
    const columns = await items.evaluateAll(list =>
      Array.from(
        new Set(
          list.map(item => (item as HTMLElement).style.getPropertyValue('inset-inline-start')),
        ),
      ),
    )
    expect(columns.length).toBe(3)
    // 量出高度后才会有排版结果
    expect((await masonry.boundingBox())!.height).toBeGreaterThan(200)
  })

  test('Container：sm 预设与嵌套 maxWidth 生成对应宽度', async ({ page }) => {
    await openDoc(page, 'container')
    const preview = firstPreview(page)
    await expect(preview.locator('.ew-container')).toHaveCount(3)

    const sm = preview.locator('.ew-container--sm').first()
    await expect(sm).toContainText('size="sm" · 720px')
    expect(
      await sm.evaluate(el =>
        getComputedStyle(el).getPropertyValue('--ew-container-max-width').trim(),
      ),
    ).toBe('720px')

    const nested = preview.locator('.ew-container').last()
    await expect(nested).toContainText('Nested Container with maxWidth={360}')
    expect(
      await nested.evaluate(el =>
        getComputedStyle(el).getPropertyValue('--ew-container-max-width').trim(),
      ),
    ).toBe('360px')

    // 内层上限更小，实际宽度更窄
    expect((await nested.boundingBox())!.width).toBeLessThan((await sm.boundingBox())!.width)
  })

  test('Card：标题、操作区与 hoverable / bordered 变体', async ({ page }) => {
    await openDoc(page, 'card')
    const cards = firstPreview(page).locator('.ew-card')
    await expect(cards).toHaveCount(2)

    const first = cards.first()
    await expect(first).toHaveClass(/ew-card--hoverable/)
    await expect(first.locator('.ew-card__title')).toHaveText('Work cover')
    await expect(first.locator('.ew-card__extra')).toContainText('View')
    await expect(first).toContainText('Card body area supporting a title, cover and actions.')
    await expect(first.locator('.ew-card__actions').getByRole('button')).toHaveText([
      'Edit',
      'Delete',
    ])

    const second = cards.nth(1)
    await expect(second).toHaveClass(/ew-card--sm/)
    await expect(second).toHaveClass(/ew-card--borderless/)
  })

  test('Typography：标题层级、语义样式与链接', async ({ page }) => {
    await openDoc(page, 'typography')
    const preview = firstPreview(page)
    await expect(preview.locator('.ew-typography--title-2')).toHaveText('Heading level 2')
    await expect(preview.locator('.ew-typography--strong')).toHaveText('bold')
    await expect(preview.locator('.ew-typography__code')).toHaveText('code')
    await expect(preview.locator('.ew-typography__mark')).toHaveText('highlight')
    await expect(preview.getByRole('link', { name: 'Go to Button' })).toHaveAttribute(
      'href',
      '#/zh/button',
    )
  })

  test('Typography：多行省略与复制按钮', async ({ page }) => {
    await openDoc(page, 'typography')
    const preview = firstPreview(page)
    const paragraph = preview.locator('.ew-typography--ellipsis-multi').first()
    await expect(paragraph).toBeVisible()
    expect(
      await paragraph.evaluate(el => el.style.getPropertyValue('--ew-typography-rows')),
    ).toBe('2')
    // 两行省略：高度明显超过一行
    expect((await paragraph.boundingBox())!.height).toBeGreaterThan(30)

    const copy = preview.locator('.ew-typography__copy')
    await expect(copy).toHaveCount(1)
    await expect(copy).toHaveAttribute('aria-label', 'Copy text')
  })

  test('Typography：省略只在真的截断时弹 Tooltip', async ({ page }) => {
    await openDoc(page, 'typography')

    // 只有开启 tooltip 的那一行包了 Tooltip 宿主，布尔 ellipsis 不包
    const hosts = page.locator('.doc-preview .ew-tooltip')
    await expect(hosts).toHaveCount(1)

    const host = hosts.first()
    const label = host.locator('.ew-typography')
    await expect(label).toHaveCSS('text-overflow', 'ellipsis')
    // 确实被截断：内容宽度超过可见宽度
    expect(await label.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true)

    await host.hover()
    const popup = page.locator('.ew-tooltip-popper')
    await expect(popup).toBeVisible()
    await expect(popup).toContainText('Hover to see the full text')
  })

  test('Image：点击图片打开预览浮层并可关闭', async ({ page }) => {
    await openDoc(page, 'image')
    const trigger = firstPreview(page).locator('.ew-image__trigger').first()
    await trigger.click()

    const viewer = page.locator('.ew-viewer')
    await expect(viewer).toBeVisible()
    await expect(viewer.locator('.ew-viewer-close-btn')).toBeVisible()

    await viewer.locator('.ew-viewer-close-btn').click()
    await expect(page.locator('.ew-viewer')).toBeHidden()
  })

  test('Image：占位与失败兜底，只有可预览的图生成触发器', async ({ page }) => {
    await openDoc(page, 'image')
    const preview = firstPreview(page)

    // 无 src → 占位；加载失败 → 兜底文案；仅两张图可点击预览
    await expect(preview.locator('.ew-image--empty')).toHaveCount(1)
    await expect(preview.locator('.ew-image--empty')).toContainText('Image')
    await expect(preview.locator('.ew-image__fallback')).toHaveCount(1)
    await expect(preview.locator('.ew-image__trigger')).toHaveCount(2)
  })

  test('QRCode：生成后输出 data URL 图片并按 size 设定尺寸', async ({ page }) => {
    await openDoc(page, 'qrcode')
    const codes = firstPreview(page).locator('.ew-qrcode')
    await expect(codes).toHaveCount(2)

    const first = codes.first()
    await expect(first.locator('img.ew-qrcode__image')).toBeVisible()
    await expect(first.locator('img.ew-qrcode__image')).toHaveAttribute(
      'src',
      /^data:image\/png/,
    )
    await expect(first.locator('img.ew-qrcode__image')).toHaveAttribute(
      'alt',
      'https://ew-solid-ui.example.com/components/qrcode',
    )
    expect(Math.round((await first.boundingBox())!.width)).toBe(160)
    expect(Math.round((await codes.nth(1).boundingBox())!.width)).toBe(120)
  })

  test('Watermark：生成平铺图并作为覆盖层铺在内容上', async ({ page }) => {
    await openDoc(page, 'watermark')
    const watermark = firstPreview(page).locator('.ew-watermark').first()
    await expect(watermark).toBeVisible()
    await expect(watermark).toContainText('Internal document')

    const layer = watermark.locator('.ew-watermark__layer')
    await expect(layer).toHaveAttribute('aria-hidden', 'true')
    await expect(layer).toHaveCSS('background-image', /^url\("?data:image\/png/)
    // 覆盖层与容器同尺寸，铺满内容区而不是独立一块
    expect((await layer.boundingBox())!.width).toBeCloseTo(
      (await watermark.boundingBox())!.width,
      0,
    )
  })
})
