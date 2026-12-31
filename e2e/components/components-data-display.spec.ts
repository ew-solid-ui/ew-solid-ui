import { expect, test, type Locator, type Page } from '@playwright/test'
import { firstPreview, openDoc } from './helpers'

/** 第 index 个示例区域，0 就是「基础用法」 / The demo section at index; 0 is the basic usage */
const nthPreview = (page: Page, index: number): Locator => page.locator('.doc-preview').nth(index)

test.describe('数据展示行为 E2E', () => {
  test('Pagination：翻页后当前页与统计同步', async ({ page }) => {
    await openDoc(page, 'pagination')
    const preview = firstPreview(page)
    const nav = preview.locator('nav.ew-pagination').first()
    const info = nav.locator('.ew-pagination__info')

    await expect(info).toHaveText('186 items · Page 2 of 19')
    await expect(nav.locator('.ew-pagination__ellipsis')).toHaveCount(1)
    await expect(nav.locator('[aria-current="page"]')).toHaveText('2')

    await nav.getByRole('button', { name: 'Next', exact: true }).click()
    await expect(info).toHaveText('186 items · Page 3 of 19')
    await expect(nav.locator('[aria-current="page"]')).toHaveText('3')

    await nav.getByRole('button', { name: '1', exact: true }).click()
    await expect(info).toHaveText('186 items · Page 1 of 19')
    await expect(nav.getByRole('button', { name: 'Previous', exact: true })).toBeDisabled()

    // showInfo={false} 的第二个分页只保留翻页控件
    await expect(preview.locator('nav.ew-pagination').nth(1).locator('.ew-pagination__info')).toHaveCount(0)
  })

  test('Pagination：快速跳页输入框跳到目标页', async ({ page }) => {
    await openDoc(page, 'pagination')
    const nav = nthPreview(page, 3).locator('nav.ew-pagination')
    const info = nav.locator('.ew-pagination__info')

    await expect(info).toHaveText('Total 186 items · 21-30')
    const jump = nav.locator('.ew-pagination__jump-input input')
    await jump.fill('7')
    await jump.press('Enter')

    await expect(info).toHaveText('Total 186 items · 61-70')
    await expect(nav.locator('[aria-current="page"]')).toHaveText('7')
  })

  test('Tree：展开与收起节点后子节点随之增减', async ({ page }) => {
    await openDoc(page, 'tree')
    const preview = firstPreview(page)
    const tree = preview.getByRole('tree')
    const rows = tree.locator('.ew-tree__row')

    // 根节点默认展开：根 + 两个子节点 + 同级节点
    await expect(rows).toHaveCount(4)
    await expect(rows.filter({ hasText: 'Quick start' })).toHaveCount(1)
    await expect(tree.getByRole('treeitem').first()).toHaveAttribute('aria-expanded', 'true')

    const guide = rows.filter({ hasText: 'Component guide' })
    await guide.getByRole('button', { name: 'expand' }).click()
    await expect(rows).toHaveCount(5)
    await expect(rows.filter({ hasText: 'Button' })).toHaveCount(1)

    // 收起根节点后其子节点不再渲染
    await rows.filter({ hasText: 'Product docs' }).getByRole('button', { name: 'collapse' }).click()
    await expect(rows).toHaveCount(2)
    await expect(tree.getByRole('treeitem').first()).toHaveAttribute('aria-expanded', 'false')
    await expect(preview).toContainText('Product docs')
  })

  test('Tree：点击节点回写选中，方向键展开子节点', async ({ page }) => {
    await openDoc(page, 'tree')
    const preview = firstPreview(page)
    const tree = preview.getByRole('tree')
    const rows = tree.locator('.ew-tree__row')

    await expect(rows.filter({ hasText: 'Quick start' })).toHaveClass(/ew-tree__row--selected/)

    await rows.filter({ hasText: 'Design resources' }).click()
    await expect(rows.filter({ hasText: 'Design resources' })).toHaveClass(/ew-tree__row--selected/)
    await expect(preview).toContainText('Selected: other')

    // 再次点击已选中节点即取消选中
    await rows.filter({ hasText: 'Design resources' }).click()
    await expect(preview).toContainText('Selected: none')

    await rows.filter({ hasText: 'Component guide' }).press('ArrowRight')
    await expect(rows).toHaveCount(5)
    await rows.filter({ hasText: 'Component guide' }).press('ArrowLeft')
    await expect(rows).toHaveCount(4)
  })

  test('Collapse：展开第二个面板、收起第一个面板', async ({ page }) => {
    await openDoc(page, 'collapse')
    const preview = firstPreview(page)
    const collapse = preview.locator('.ew-collapse').first()
    const headers = collapse.locator('.ew-collapse__header')
    await expect(headers).toHaveCount(3)

    const basic = headers.filter({ hasText: 'Basic usage' })
    const nested = headers.filter({ hasText: 'Nested content' })
    const panels = collapse.locator('.ew-collapse__panel')

    await expect(basic).toHaveAttribute('aria-expanded', 'true')
    await expect(collapse.locator('.ew-collapse__panel-wrap').first()).toHaveClass(/is-open/)
    await expect(panels.first()).toContainText('Panel content expanded by default.')
    await expect(panels.first()).not.toHaveAttribute('aria-hidden', 'true')
    await expect(panels.first()).toHaveCSS('opacity', '1')

    await nested.click()
    await expect(nested).toHaveAttribute('aria-expanded', 'true')
    await expect(panels.nth(1)).toContainText('List item one')
    await expect(panels.nth(1)).not.toHaveAttribute('aria-hidden', 'true')
    await expect(panels.nth(1)).toHaveCSS('opacity', '1')

    // 收起后面板内容对读屏隐藏且透明
    await basic.click()
    await expect(basic).toHaveAttribute('aria-expanded', 'false')
    await expect(collapse.locator('.ew-collapse__panel-wrap').first()).not.toHaveClass(/is-open/)
    await expect(panels.first()).toHaveAttribute('aria-hidden', 'true')
    await expect(panels.first()).toHaveCSS('opacity', '0')

    await expect(headers.filter({ hasText: 'Disabled panel' })).toBeDisabled()
  })

  test('Collapse：手风琴模式同时只展开一个面板', async ({ page }) => {
    await openDoc(page, 'collapse')
    const accordion = firstPreview(page).locator('.ew-collapse').nth(1)
    await expect(accordion).toHaveClass(/ew-collapse--borderless/)

    const headers = accordion.locator('.ew-collapse__header')
    const a = headers.filter({ hasText: 'Accordion A' })
    const b = headers.filter({ hasText: 'Accordion B' })

    const panels = accordion.locator('.ew-collapse__panel')

    await a.click()
    await expect(a).toHaveAttribute('aria-expanded', 'true')
    await expect(panels.nth(0)).toContainText('Only one panel is open at a time.')
    await expect(panels.nth(0)).toHaveCSS('opacity', '1')

    await b.click()
    await expect(b).toHaveAttribute('aria-expanded', 'true')
    await expect(a).toHaveAttribute('aria-expanded', 'false')
    await expect(panels.nth(0)).toHaveCSS('opacity', '0')
    await expect(panels.nth(1)).toContainText('Expanding B collapses A.')
    await expect(panels.nth(1)).toHaveCSS('opacity', '1')
  })

  test('Descriptions：标题、条目与跨列布局', async ({ page }) => {
    await openDoc(page, 'descriptions')
    const preview = firstPreview(page)
    const first = preview.locator('.ew-descriptions').first()

    await expect(first.locator('.ew-descriptions__title')).toHaveText('User info')
    await expect(first.locator('.ew-descriptions__extra').getByRole('button', { name: 'Edit' })).toBeVisible()
    await expect(first.locator('.ew-descriptions__label')).toHaveText(['Name', 'Age', 'City', 'Email', 'Role'])
    await expect(first.locator('.ew-descriptions__value')).toHaveText([
      'Zhang San',
      '28',
      'Hangzhou',
      'zhangsan@example.com',
      'Frontend engineer',
    ])

    // Email 跨两列，宽度接近单项的两倍
    const items = first.locator('.ew-descriptions__item')
    await expect(items.nth(3)).toHaveAttribute('style', /span 2/)
    const single = await items.nth(0).boundingBox()
    const spanned = await items.nth(3).boundingBox()
    expect(spanned!.width).toBeGreaterThan(single!.width * 1.8)

    const bordered = preview.locator('.ew-descriptions').nth(1)
    await expect(bordered).toHaveClass(/ew-descriptions--bordered/)
    await expect(bordered.locator('.ew-badge')).toHaveText('Completed')
  })

  test('List：分页只渲染当前页条目', async ({ page }) => {
    await openDoc(page, 'list')
    const preview = firstPreview(page)
    const list = preview.locator('.ew-list').first()

    await expect(list.locator('.ew-list__header')).toHaveText('Team members')
    await expect(list.locator('.ew-list__item')).toHaveCount(3)
    await expect(list.locator('.ew-list__title')).toHaveText(['Zhang San', 'Li Si', 'Wang Wu'])
    const info = list.locator('.ew-list__pagination .ew-pagination__info')
    await expect(info).toHaveText('5 items · Page 1 of 2')

    await list.getByRole('button', { name: 'Next', exact: true }).click()
    await expect(list.locator('.ew-list__item')).toHaveCount(2)
    await expect(list.locator('.ew-list__title')).toHaveText(['Zhao Liu', 'Qian Qi'])
    await expect(info).toHaveText('5 items · Page 2 of 2')
    await expect(list.getByRole('button', { name: 'Next', exact: true })).toBeDisabled()
    await expect(list.locator('.ew-list__footer')).toContainText('5 members in total')
  })

  test('List：栅格布局与空状态', async ({ page }) => {
    await openDoc(page, 'list')
    const preview = firstPreview(page)
    const grid = preview.locator('.ew-list').nth(1)

    await expect(grid).toHaveClass(/ew-list--grid/)
    await expect(grid.locator('.ew-card')).toHaveCount(3)

    const empty = preview.locator('.ew-list').nth(2)
    await expect(empty.locator('.ew-list__empty')).toHaveText('No data')
    await expect(empty.locator('.ew-list__item')).toHaveCount(0)
  })

  test('Timeline：节点时间、标题与语义色', async ({ page }) => {
    await openDoc(page, 'timeline')
    const timeline = firstPreview(page).locator('.ew-timeline').first()
    const items = timeline.locator('.ew-timeline__item')

    await expect(items).toHaveCount(3)
    await expect(items.nth(0).locator('.ew-timeline__time')).toHaveText('2026-11-29 16:20')
    await expect(items.nth(0).locator('.ew-timeline__title')).toHaveText('Release 1.0.0')
    await expect(items.nth(0).locator('.ew-timeline__body')).toHaveText('Shipped the first stable version')
    await expect(items.nth(0).locator('.ew-timeline__dot')).toHaveClass(/ew-timeline__dot--success/)
    await expect(items.nth(1).locator('.ew-timeline__dot')).toHaveClass(/ew-timeline__dot--warning/)
    // 未设置 color 的节点不带语义色修饰类
    await expect(items.nth(2).locator('.ew-timeline__dot')).not.toHaveClass(/ew-timeline__dot--/)
  })

  test('Timeline：alternate 模式节点左右交替', async ({ page }) => {
    await openDoc(page, 'timeline')
    const timeline = firstPreview(page).locator('.ew-timeline').nth(1)

    await expect(timeline).toHaveClass(/ew-timeline--alternate/)
    const items = timeline.locator('.ew-timeline__item')
    await expect(items).toHaveCount(3)
    await expect(items.nth(0).locator('.ew-timeline__title')).toHaveText('Standup')

    const firstContent = await items.nth(0).locator('.ew-timeline__content').boundingBox()
    const firstAxis = await items.nth(0).locator('.ew-timeline__axis').boundingBox()
    const secondContent = await items.nth(1).locator('.ew-timeline__content').boundingBox()
    const secondAxis = await items.nth(1).locator('.ew-timeline__axis').boundingBox()

    // 奇数项内容在轴线右侧，偶数项在左侧
    expect(firstContent!.x).toBeGreaterThan(firstAxis!.x)
    expect(secondContent!.x).toBeLessThan(secondAxis!.x)
  })

  test('Statistic：千分位、精度、前后缀与加载骨架', async ({ page }) => {
    await openDoc(page, 'statistic')
    const stats = firstPreview(page).locator('.ew-statistic')
    await expect(stats).toHaveCount(4)

    const sales = stats.nth(0)
    await expect(sales.locator('.ew-statistic__title')).toHaveText('Total sales')
    await expect(sales.locator('.ew-statistic__prefix')).toHaveText('¥')
    await expect(sales.locator('.ew-statistic__number')).toHaveText('1,280,432.50')

    await expect(stats.nth(1).locator('.ew-statistic__number')).toHaveText('8,642')
    await expect(stats.nth(1).locator('.ew-statistic__suffix')).toHaveText('orders')
    await expect(stats.nth(2).locator('.ew-statistic__number')).toHaveText('+18.6%')

    // loading 只渲染骨架，不渲染数值
    await expect(stats.nth(3).locator('.ew-skeleton')).toHaveCount(1)
    await expect(stats.nth(3).locator('.ew-statistic__value')).toHaveCount(0)
  })

  test('Progress：线性进度按 percent 输出宽度与文案', async ({ page }) => {
    await openDoc(page, 'progress')
    const bars = firstPreview(page).getByRole('progressbar')
    await expect(bars).toHaveCount(7)

    const first = bars.nth(0)
    await expect(first).toHaveAttribute('aria-valuenow', '30')
    await expect(first.locator('.ew-progress__info')).toHaveText('30%')
    const track = await first.locator('.ew-progress__track').boundingBox()
    const fill = await first.locator('.ew-progress__fill').boundingBox()
    expect(Math.abs(fill!.width / track!.width - 0.3)).toBeLessThan(0.02)

    const done = bars.nth(1)
    await expect(done).toHaveClass(/ew-progress--success/)
    await expect(done.locator('.ew-progress__info')).toHaveText('100%')
    const doneTrack = await done.locator('.ew-progress__track').boundingBox()
    const doneFill = await done.locator('.ew-progress__fill').boundingBox()
    expect(Math.abs(doneFill!.width - doneTrack!.width)).toBeLessThan(1)

    const failed = bars.nth(2)
    await expect(failed).toHaveClass(/ew-progress--error/)
    await expect(failed).toHaveClass(/ew-progress--lg/)
    await expect(bars.nth(3)).toHaveClass(/ew-progress--active/)

    // 环形进度用 progress-ring 图标承载，不画线性轨道
    await expect(firstPreview(page).locator('.ew-progress--circle')).toHaveCount(3)
    await expect(bars.nth(4).locator('.ew-progress__ring')).toHaveCount(1)
    await expect(bars.nth(4).locator('.ew-progress__circle-info')).toHaveText('72%')
    await expect(bars.nth(5).locator('.ew-progress__circle-info')).toHaveText('100%')
    await expect(bars.nth(6).locator('.ew-progress__circle-info')).toHaveText('36%')
  })

  test('Progress：受控 percent 与按钮联动', async ({ page }) => {
    await openDoc(page, 'progress')
    const preview = nthPreview(page, 1)
    const bars = preview.getByRole('progressbar')

    await expect(bars.nth(0)).toHaveAttribute('aria-valuenow', '40')
    await expect(bars.nth(1)).toHaveAttribute('aria-valuenow', '40')
    await expect(preview).toContainText('Current 40%')

    await preview.getByRole('button', { name: '+10', exact: true }).click()
    await expect(bars.nth(0)).toHaveAttribute('aria-valuenow', '50')
    await expect(bars.nth(1)).toHaveAttribute('aria-valuenow', '50')
    await expect(preview).toContainText('Current 50%')

    await preview.getByRole('button', { name: 'Reset', exact: true }).click()
    await expect(bars.nth(0)).toHaveAttribute('aria-valuenow', '0')
    await expect(bars.nth(0).locator('.ew-progress__info')).toHaveText('0%')
  })

  test('Badge：六种语义色调渲染', async ({ page }) => {
    await openDoc(page, 'badge')
    const badges = firstPreview(page).locator('.ew-badge')

    await expect(badges).toHaveCount(6)
    await expect(badges).toHaveText(['default', 'muted', 'primary', 'success', 'warning', 'danger'])
    await expect(badges.nth(0)).toHaveClass(/ew-badge--default/)
    await expect(badges.nth(3)).toHaveClass(/ew-badge--success/)
    await expect(badges.nth(5)).toHaveClass(/ew-badge--danger/)
  })

  test('Badge：children 内可放图标', async ({ page }) => {
    await openDoc(page, 'badge')
    const badges = nthPreview(page, 1).locator('.ew-badge')

    await expect(badges).toHaveCount(3)
    await expect(badges.nth(0)).toContainText('Approved')
    await expect(badges.nth(0).locator('svg')).toHaveCount(1)
    await expect(badges.nth(2)).toHaveClass(/ew-badge--danger/)
    await expect(badges.nth(2)).toHaveText('Rejected')
  })

  test('Avatar：尺寸、形状与图标兜底', async ({ page }) => {
    await openDoc(page, 'avatar')
    const avatars = firstPreview(page).locator('.ew-avatar')
    await expect(avatars).toHaveCount(5)

    await expect(avatars.nth(0)).toHaveText('EW')
    await expect(avatars.nth(0)).toHaveCSS('width', '32px')
    await expect(avatars.nth(1)).toHaveText('S')
    await expect(avatars.nth(1)).toHaveCSS('width', '24px')

    // lg + square：40px 方形
    await expect(avatars.nth(2)).toHaveClass(/ew-avatar--square/)
    await expect(avatars.nth(2)).toHaveText('Sq')
    await expect(avatars.nth(2)).toHaveCSS('width', '40px')

    // size 传像素值 + 图标兜底
    await expect(avatars.nth(3)).toHaveCSS('width', '48px')
    await expect(avatars.nth(3).locator('svg')).toHaveCount(1)
  })

  test('Avatar：空 src 与 children 依次兜底', async ({ page }) => {
    await openDoc(page, 'avatar')
    const avatars = nthPreview(page, 2).locator('.ew-avatar')
    await expect(avatars).toHaveCount(5)

    // text 只取前两个字符
    await expect(avatars.nth(0)).toHaveText('Zh')
    await expect(avatars.nth(1)).toHaveClass(/ew-avatar--square/)
    await expect(avatars.nth(2).locator('svg')).toHaveCount(1)

    // src 为空时不渲染 img，直接回退到 text
    await expect(avatars.nth(3)).toHaveText('Em')
    await expect(avatars.nth(3).locator('img')).toHaveCount(0)

    await expect(avatars.nth(4)).toHaveText('Me')
  })

  test('Tag：可关闭标签移除后消失，preventDefault 的标签保留', async ({ page }) => {
    await openDoc(page, 'tag')
    const preview = firstPreview(page)
    await expect(preview.locator('.ew-tag')).toHaveCount(9)

    const closable = preview.locator('.ew-tag').filter({ hasText: 'Closable' })
    await expect(closable).toHaveCount(1)
    await closable.getByRole('button', { name: 'Remove tag' }).click()
    await expect(preview.locator('.ew-tag')).toHaveCount(8)
    await expect(preview.locator('.ew-tag').filter({ hasText: 'Closable' })).toHaveCount(0)

    const unremovable = preview.locator('.ew-tag').filter({ hasText: 'Unremovable' })
    await unremovable.getByRole('button', { name: 'Remove tag' }).click()
    await expect(unremovable).toBeVisible()
    await expect(preview.locator('.ew-tag')).toHaveCount(8)
  })

  test('Tag：可选中标签点击与空格切换选中态', async ({ page }) => {
    await openDoc(page, 'tag')
    const checkable = firstPreview(page).locator('.ew-tag--checkable')

    await expect(checkable).toHaveAttribute('aria-checked', 'true')
    await expect(checkable).toHaveClass(/ew-tag--checked/)

    await checkable.click()
    await expect(checkable).toHaveAttribute('aria-checked', 'false')
    await expect(checkable).not.toHaveClass(/ew-tag--checked/)

    await checkable.press('Space')
    await expect(checkable).toHaveAttribute('aria-checked', 'true')
  })

  test('Chip：点击切换选中项，禁用项不可选', async ({ page }) => {
    await openDoc(page, 'chip')
    const preview = firstPreview(page)
    const group = preview.getByRole('tablist').first()
    const chips = group.getByRole('tab')

    await expect(chips).toHaveCount(4)
    await expect(group.locator('.ew-chip__count')).toHaveText(['42', '18', '15', '0'])
    await expect(chips.nth(0)).toHaveAttribute('aria-selected', 'true')

    await chips.nth(1).click()
    await expect(chips.nth(1)).toHaveAttribute('aria-selected', 'true')
    await expect(chips.nth(0)).toHaveAttribute('aria-selected', 'false')
    await expect(chips.nth(1)).toHaveClass(/ew-chip--active/)

    await expect(chips.nth(3)).toBeDisabled()
    await expect(chips.nth(3)).toHaveAttribute('aria-selected', 'false')
  })

  test('Kbd：单个按键与默认 + 分隔的组合键', async ({ page }) => {
    await openDoc(page, 'kbd')
    const preview = firstPreview(page)

    await expect(preview.locator('kbd.ew-kbd__key').first()).toHaveText('Esc')

    const groups = preview.getByRole('group')
    await expect(groups).toHaveCount(2)
    await expect(groups.nth(0)).toHaveAttribute('aria-label', '⌘ + K')
    await expect(groups.nth(0).locator('kbd')).toHaveText(['⌘', 'K'])
    await expect(groups.nth(0).locator('.ew-kbd__sep')).toHaveText('+')

    await expect(groups.nth(1)).toHaveAttribute('aria-label', 'Ctrl + Shift + P')
    await expect(groups.nth(1).locator('kbd')).toHaveText(['Ctrl', 'Shift', 'P'])
    await expect(groups.nth(1).locator('.ew-kbd__sep')).toHaveText(['+', '+'])
  })

  test('Kbd：自定义分隔符与 aria-label', async ({ page }) => {
    await openDoc(page, 'kbd')
    const preview = nthPreview(page, 1)

    const wasd = preview.getByRole('group', { name: 'WASD keys' })
    await expect(wasd.locator('kbd')).toHaveText(['W', 'A', 'S', 'D'])
    await expect(wasd.locator('.ew-kbd__sep')).toHaveText(['/', '/', '/'])

    const arrows = preview.getByRole('group', { name: 'Arrow keys' })
    await expect(arrows.locator('kbd')).toHaveText(['↑', '↓', '←', '→'])

    await expect(preview.getByRole('group', { name: 'Hold Command or Control and drag' })).toBeVisible()
  })

  test('Skeleton：加载态渲染占位，切换后展示真实内容', async ({ page }) => {
    await openDoc(page, 'skeleton')
    const preview = firstPreview(page)
    const skeleton = preview.locator('.ew-skeleton')

    await expect(skeleton).toHaveCount(1)
    await expect(skeleton).toHaveAttribute('aria-busy', 'true')
    await expect(skeleton.locator('.ew-skeleton__avatar')).toHaveCount(1)
    await expect(skeleton.locator('.ew-skeleton__title')).toHaveCount(1)
    await expect(skeleton.locator('.ew-skeleton__line')).toHaveCount(3)
    await expect(preview).not.toContainText('Real content shown after loading.')

    await preview.getByRole('button', { name: 'Toggle skeleton' }).click()
    await expect(preview.locator('.ew-skeleton')).toHaveCount(0)
    await expect(preview).toContainText('Real content shown after loading.')

    await preview.getByRole('button', { name: 'Toggle skeleton' }).click()
    await expect(preview.locator('.ew-skeleton')).toHaveCount(1)
  })

  test('Empty：内置插图、描述与操作区', async ({ page }) => {
    await openDoc(page, 'empty')
    const preview = firstPreview(page)
    const empties = preview.locator('.ew-empty')
    await expect(empties).toHaveCount(2)

    await expect(empties.nth(0).locator('.ew-empty__image svg')).toHaveCount(1)
    await expect(empties.nth(0).locator('.ew-empty__description')).toHaveText('No data')
    await expect(empties.nth(0).getByRole('button', { name: 'New work' })).toBeVisible()

    await expect(empties.nth(1)).toHaveClass(/ew-empty--sm/)
    await expect(empties.nth(1).locator('.ew-empty__description')).toHaveText('No matching results')
    await expect(empties.nth(1).locator('.ew-empty__actions')).toHaveCount(0)
  })

  test('Result：状态图标、标题与操作区', async ({ page }) => {
    await openDoc(page, 'result')
    const preview = firstPreview(page)
    const results = preview.locator('.ew-result')
    await expect(results).toHaveCount(2)

    const success = results.nth(0)
    await expect(success).toHaveClass(/ew-result--success/)
    await expect(success.locator('.ew-result__icon svg')).toHaveCount(1)
    await expect(success.locator('.ew-result__title')).toHaveText('Submitted')
    await expect(success.locator('.ew-result__subtitle')).toContainText('The ticket has been created')
    await expect(success.getByRole('button', { name: 'View ticket' })).toBeVisible()

    const notFound = results.nth(1)
    await expect(notFound).toHaveClass(/ew-result--404/)
    await expect(notFound.locator('.ew-result__code')).toHaveText('404')
    await expect(notFound.locator('.ew-result__title')).toHaveText('Page not found')
  })

  test('FloatButton：固定在右下角，点击累加回调次数', async ({ page }) => {
    await openDoc(page, 'float-button')
    const preview = firstPreview(page)
    const host = preview.locator('.ew-float-button').first()

    await expect(host).toHaveCSS('position', 'fixed')
    await expect(host).toHaveCSS('bottom', '32px')
    await expect(host).toHaveCSS('right', '32px')

    const button = preview.getByRole('button', { name: 'New' })
    await expect(button).toBeVisible()
    await expect(preview).toContainText('Clicks: 0')
    await button.click()
    await expect(preview).toContainText('Clicks: 1')
  })

  test('Icon：图标墙逐格渲染 svg 且默认对读屏隐藏', async ({ page }) => {
    await openDoc(page, 'icon')
    const grid = firstPreview(page).locator('.doc-icon-grid')
    const cells = grid.locator('.doc-icon-cell')
    const count = await cells.count()

    expect(count).toBeGreaterThan(100)
    await expect(grid.locator('.ew-icon')).toHaveCount(count)

    const firstIcon = cells.first().locator('svg')
    await expect(firstIcon).toHaveAttribute('viewBox', '0 0 24 24')
    await expect(firstIcon).toHaveAttribute('stroke', 'currentColor')
    await expect(firstIcon).toHaveAttribute('aria-hidden', 'true')
    expect(await firstIcon.locator('path').count()).toBeGreaterThan(0)
  })

  test('Icon：ariaLabel 提供可访问名称，spin 带旋转类', async ({ page }) => {
    await openDoc(page, 'icon')
    const preview = nthPreview(page, 2)

    await expect(preview.getByRole('img', { name: 'Loading' })).toHaveClass(/ew-icon--spin/)
    await expect(preview.getByRole('img', { name: 'Refreshing' })).toHaveClass(/ew-icon--spin/)
    await expect(preview.getByRole('img', { name: 'User avatar' })).toHaveCount(1)
    await expect(preview.getByRole('img', { name: 'Expand' })).toHaveCount(1)

    // 未传 ariaLabel 的两个图标对读屏隐藏
    await expect(preview.locator('svg[aria-hidden="true"]')).toHaveCount(2)
  })

  test('IconText：图标与文字对齐、尺寸与 gap', async ({ page }) => {
    await openDoc(page, 'icon-text')
    const texts = firstPreview(page).locator('.ew-icon-text')
    await expect(texts).toHaveCount(7)

    const passed = texts.nth(0)
    await expect(passed.locator('.ew-icon-text__label')).toHaveText('Passed')
    await expect(passed.locator('.ew-icon-text__icon')).toHaveAttribute('aria-hidden', 'true')
    await expect(passed.locator('.ew-icon-text__icon svg')).toHaveCount(1)
    await expect(passed).toHaveCSS('display', /flex/)
    await expect(passed).toHaveCSS('align-items', 'center')
    await expect(passed).toHaveCSS('gap', '6px')

    await expect(texts.nth(1)).toHaveClass(/ew-icon-text--sm/)
    await expect(texts.nth(2)).toHaveClass(/ew-icon-text--lg/)

    // as="p" 换渲染标签，gap={10} 覆盖默认间距
    const block = texts.nth(3)
    await expect(block).toHaveJSProperty('tagName', 'P')
    await expect(block).toHaveCSS('gap', '10px')
  })

  test('IconText：长文案截断后悬停看全文，图标不收缩', async ({ page }) => {
    await openDoc(page, 'icon-text')
    const truncating = firstPreview(page).locator('.ew-icon-text--ellipsis')
    await expect(truncating).toHaveCount(1)

    const label = truncating.locator('.ew-icon-text__label')
    await expect(label).toHaveCSS('text-overflow', 'ellipsis')
    expect(await label.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true)

    // 图标固定宽度，不参与收缩
    await expect(truncating.locator('.ew-icon-text__icon')).toHaveCSS('flex-shrink', '0')

    await truncating.hover()
    const popup = page.locator('.ew-tooltip-popper')
    await expect(popup).toBeVisible()
    await expect(popup).toContainText('A very long folder name')
  })
})
