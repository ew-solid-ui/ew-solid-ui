import { expect, test } from '@playwright/test'
import { firstPreview, openDoc } from './helpers'

test.describe('Pro 组件行为 E2E', () => {
  test('ProCard：切换标签页更新内容，折叠按钮收起正文', async ({ page }) => {
    await openDoc(page, 'pro-card')
    const card = firstPreview(page).locator('.ew-pro-card')
    const body = card.locator('.ew-pro-card__body')
    const tabs = card.getByRole('tab')

    await expect(card.locator('.ew-pro-card__title')).toHaveText('Project Aurora')
    await expect(card.locator('.ew-pro-card__subtitle')).toHaveText('Design tokens · 12 components')
    await expect(tabs).toHaveText(['Overview', 'Members', 'Settings'])
    await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true')
    await expect(body).toContainText('A token-driven card that composes header, tabs and actions.')

    await tabs.nth(1).click()
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
    await expect(body).toHaveText('Members panel content.')

    await tabs.nth(2).click()
    await expect(body).toHaveText('Settings panel content.')
  })

  test('ProCard：折叠按钮隐藏与恢复正文', async ({ page }) => {
    await openDoc(page, 'pro-card')
    const card = firstPreview(page).locator('.ew-pro-card')
    const toggle = card.getByRole('button', { name: 'Collapse', exact: true })

    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(card.locator('.ew-pro-card__body')).toBeVisible()

    await toggle.click()
    await expect(card).toHaveClass(/ew-pro-card--collapsed/)
    await expect(card.locator('.ew-pro-card__body')).toHaveCount(0)

    const expand = card.getByRole('button', { name: 'Expand', exact: true })
    await expect(expand).toHaveAttribute('aria-expanded', 'false')
    await expand.click()
    await expect(card.locator('.ew-pro-card__body')).toContainText('A token-driven card')
  })

  test('ProList：渲染宫格条目并翻页', async ({ page }) => {
    await openDoc(page, 'pro-list')
    const preview = firstPreview(page)
    const items = preview.locator('.ew-pro-list__item')

    await expect(preview.locator('.ew-pro-list__title')).toHaveText('Templates')
    await expect(items).toHaveCount(3)
    await expect(items.first()).toContainText('Analytics dashboard')
    await expect(preview.locator('.ew-list__pagination')).toContainText('4 items · Page 1 of 2')

    await preview.locator('.ew-list__pagination').getByRole('button', { name: '2' }).click()
    await expect(items).toHaveCount(1)
    await expect(items.first()).toContainText('Documentation')
    await expect(preview.locator('.ew-list__pagination')).toContainText('Page 2 of 2')
  })

  test('ProList：关键词过滤标题与标签', async ({ page }) => {
    await openDoc(page, 'pro-list')
    const preview = firstPreview(page)
    const items = preview.locator('.ew-pro-list__item')
    const search = preview.getByPlaceholder('Search templates')

    await search.fill('admin')
    await expect(items).toHaveCount(1)
    await expect(items.first()).toContainText('Admin console')

    // 标签同样参与过滤 / Tags take part in the filter as well
    await search.fill('chart')
    await expect(items).toHaveCount(1)
    await expect(items.first()).toContainText('Analytics dashboard')

    await search.fill('')
    await expect(items).toHaveCount(3)
  })

  test('ProTable：按姓名搜索后行数减少，重置后恢复', async ({ page }) => {
    await openDoc(page, 'pro-table')
    const preview = firstPreview(page)
    const rows = preview.locator('.ew-table tbody tr')
    const actions = preview.locator('.ew-pro-table__query-actions')

    await expect(preview.locator('.ew-table thead th')).toHaveText(['Name', 'Role', 'Status', 'Joined'])
    await expect(rows).toHaveCount(4)
    await expect(rows.first()).toContainText('Ada Lovelace')

    await preview.getByPlaceholder('Search by name').fill('ada')
    await actions.getByRole('button', { name: 'Search', exact: true }).click()
    await expect(rows).toHaveCount(1)
    await expect(rows.first()).toContainText('Ada Lovelace')
    await expect(preview.locator('.ew-pro-table__footer')).toContainText('Page 1 of 1')

    await actions.getByRole('button', { name: 'Reset', exact: true }).click()
    await expect(rows).toHaveCount(4)
    await expect(preview.locator('.ew-pro-table__footer')).toContainText('7 items · Page 1 of 2')
  })

  test('ProTable：底部分页切换到第二页', async ({ page }) => {
    await openDoc(page, 'pro-table')
    const preview = firstPreview(page)
    const rows = preview.locator('.ew-table tbody tr')

    await preview.locator('.ew-pro-table__footer').getByRole('button', { name: 'Next' }).click()
    await expect(rows).toHaveCount(3)
    await expect(rows.first()).toContainText('Linus Torvalds')
    await expect(preview.locator('.ew-pro-table__footer')).toContainText('Page 2 of 2')

    await preview.locator('.ew-pro-table__footer').getByRole('button', { name: 'Previous' }).click()
    await expect(rows).toHaveCount(4)
    await expect(rows.first()).toContainText('Ada Lovelace')
  })

  test('ProForm：空提交触发必填校验，补全后通过', async ({ page }) => {
    await openDoc(page, 'pro-form')
    const preview = firstPreview(page)
    const form = preview.locator('.ew-pro-form')
    const errors = form.locator('.ew-form-item__error')
    const submit = form.getByRole('button', { name: 'Submit', exact: true })

    await submit.click()
    await expect(errors).toHaveCount(2)
    await expect(errors.nth(0)).toHaveText('Name is required')
    await expect(errors.nth(1)).toHaveText('Email is required')

    // 邮箱格式错误时只剩一条错误 / Only the format error remains with an invalid email
    await form.getByPlaceholder('Your name').fill('Ada')
    await form.getByPlaceholder('ada@ew.dev').fill('not-an-email')
    await submit.click()
    await expect(errors).toHaveCount(1)
    await expect(errors.first()).toHaveText('Invalid email')

    await form.getByPlaceholder('ada@ew.dev').fill('ada@ew.dev')
    await submit.click()
    await expect(errors).toHaveCount(0)
  })

  test('ProForm：选择角色与重置回到初始值', async ({ page }) => {
    await openDoc(page, 'pro-form')
    const preview = firstPreview(page)
    const form = preview.locator('.ew-pro-form')
    const roleSelect = form.getByRole('combobox')

    await expect(roleSelect).toContainText('Developer')
    await expect(form.getByRole('switch').first()).toHaveAttribute('aria-checked', 'true')

    await roleSelect.click()
    await page.getByRole('option', { name: 'Designer' }).click()
    await expect(roleSelect).toContainText('Designer')

    await form.getByPlaceholder('Your name').fill('Ada')
    await form.getByRole('button', { name: 'Reset', exact: true }).click()
    await expect(form.getByPlaceholder('Your name')).toHaveValue('')
    await expect(roleSelect).toContainText('Developer')
  })

  test('ProLayout：渲染侧栏导航、面包屑与页脚', async ({ page }) => {
    await openDoc(page, 'pro-layout')
    const layout = firstPreview(page).locator('.ew-pro-layout')

    await expect(layout.locator('.ew-pro-layout__brand-title')).toHaveText('ew-solid')
    await expect(layout.getByRole('menuitem')).toHaveText(['Dashboard', 'Components', 'Settings'])
    await expect(layout.locator('.ew-breadcrumb')).toContainText('Workspace')
    await expect(layout.locator('.ew-breadcrumb')).toContainText('dashboard')
    await expect(layout.locator('.ew-pro-layout__header-extra')).toContainText('Ada')
    await expect(layout.locator('.ew-pro-layout__footer')).toHaveText('Token-driven layout')
  })

  test('ProLayout：点击菜单更新选中项与面包屑', async ({ page }) => {
    await openDoc(page, 'pro-layout')
    const layout = firstPreview(page).locator('.ew-pro-layout')
    const dashboard = layout.getByRole('menuitem', { name: 'Dashboard' })
    const components = layout.getByRole('menuitem', { name: 'Components' })

    await expect(dashboard).toHaveAttribute('aria-current', 'page')

    await components.click()
    await expect(components).toHaveAttribute('aria-current', 'page')
    await expect(dashboard).not.toHaveAttribute('aria-current', 'page')
    await expect(layout.locator('.ew-breadcrumb')).toContainText('components')

    await layout.getByRole('menuitem', { name: 'Settings' }).click()
    await expect(layout.locator('.ew-breadcrumb')).toContainText('settings')
  })

  test('ProDescriptions：渲染字段、自定义标签与空态兜底', async ({ page }) => {
    await openDoc(page, 'pro-descriptions')
    const preview = firstPreview(page)
    const descriptions = preview.locator('.ew-descriptions')

    await expect(descriptions.locator('.ew-descriptions__title')).toHaveText('Profile')
    await expect(descriptions.locator('.ew-descriptions__label')).toHaveText([
      'Name',
      'Email',
      'Role',
      'Status',
      'Joined',
    ])
    await expect(descriptions.locator('.ew-descriptions__value')).toHaveText([
      'Ada Lovelace',
      'ada@ew.dev',
      'Engineer',
      'active',
      '2024-03-18',
    ])
    // status 用自定义 render 渲染成 Tag / status is rendered through a custom Tag renderer
    await expect(descriptions.locator('.ew-descriptions__value .ew-tag--success')).toHaveText('active')
  })

  test('ProDescriptions：切换加载态后骨架屏替换内容', async ({ page }) => {
    await openDoc(page, 'pro-descriptions')
    const preview = firstPreview(page)
    const toggle = preview.getByRole('button', { name: 'Toggle loading' })

    await toggle.click()
    await expect(preview.locator('.ew-pro-descriptions__loading')).toBeVisible()
    await expect(preview.locator('.ew-descriptions')).toHaveCount(0)

    await preview.getByRole('button', { name: 'Show data' }).click()
    await expect(preview.locator('.ew-descriptions')).toHaveCount(1)
    await expect(preview).toContainText('Ada Lovelace')
  })

  test('ProDutyRoster：渲染日期列与值班行，发布按钮从 0 起算', async ({ page }) => {
    await openDoc(page, 'pro-duty-roster')
    const roster = firstPreview(page).locator('.ew-duty-roster')

    await expect(roster.locator('.ew-duty-roster__cell--head')).toHaveCount(10)
    await expect(roster.locator('.ew-duty-roster__cell--user')).toHaveCount(4)
    await expect(roster.locator('.ew-duty-roster__user-name')).toHaveText([
      'Alice',
      'Bob',
      'Carol',
      'Dave',
    ])
    await expect(roster.locator('.ew-duty-roster__block')).toHaveCount(8)
    await expect(roster.getByRole('button', { name: 'Publish (0)' })).toBeVisible()
    await expect(roster.getByRole('button', { name: 'Restore', exact: true })).toBeVisible()
  })

  test('ProDutyRoster：搜索过滤行，无匹配时展示空态', async ({ page }) => {
    await openDoc(page, 'pro-duty-roster')
    const roster = firstPreview(page).locator('.ew-duty-roster')
    const search = roster.getByPlaceholder('Search by user name or email')

    await search.fill('bob')
    await expect(roster.locator('.ew-duty-roster__cell--user')).toHaveCount(1)
    await expect(roster.locator('.ew-duty-roster__user-name')).toHaveText('Bob')

    await search.fill('zzz')
    await expect(roster.locator('.ew-duty-roster__cell--user')).toHaveCount(0)
    await expect(roster.locator('.ew-duty-roster__empty')).toHaveText('No duty data')
  })

  test('ProDutyRoster：编辑已有班次后发布按钮计数增加', async ({ page }) => {
    await openDoc(page, 'pro-duty-roster')
    const roster = firstPreview(page).locator('.ew-duty-roster')

    await roster.locator('.ew-duty-roster__block').first().click()
    const dialog = roster.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog).toHaveAttribute('aria-label', 'Edit shift')
    await expect(dialog).toContainText('Morning shift')

    await dialog.getByRole('button', { name: 'Confirm', exact: true }).click()
    await expect(dialog).toHaveCount(0)
    await expect(roster.getByRole('button', { name: 'Publish (1)' })).toBeVisible()
    await expect(roster.locator('.ew-duty-roster__badge--edit')).toHaveText('Edit')
  })

  test('PcMobData：宽屏渲染勾选列表格与操作列', async ({ page }) => {
    await openDoc(page, 'pc-mob-data')
    const preview = firstPreview(page)
    const desktop = preview.locator('.ew-pc-mob-data__desktop')

    await expect(desktop).toBeVisible()
    await expect(preview.locator('.ew-pc-mob-data__mobile')).toBeHidden()
    await expect(desktop.locator('.ew-table thead th')).toHaveText([
      '',
      'Title',
      'Status',
      'Updated at',
      'Actions',
    ])
    await expect(desktop.locator('.ew-table tbody tr')).toHaveCount(5)
    await expect(desktop.locator('.ew-table tbody tr').first()).toContainText('Sample work 1')
    await expect(desktop.locator('.ew-table tbody tr').first()).toContainText('Public')
    await expect(desktop.getByRole('button', { name: 'Edit' })).toHaveCount(5)
  })

  test('PcMobData：窄屏切换为卡片列表并隐藏 hideOnMobile 列', async ({ page }) => {
    await openDoc(page, 'pc-mob-data')
    const preview = firstPreview(page)

    await page.setViewportSize({ width: 375, height: 800 })
    const cards = preview.locator('.ew-pc-mob-data__card')
    await expect(cards).toHaveCount(5)
    await expect(preview.locator('.ew-pc-mob-data__desktop')).toBeHidden()

    const firstCard = cards.first()
    await expect(firstCard).toContainText('Sample work 1')
    await expect(firstCard).toContainText('Public')
    await expect(firstCard).not.toContainText('Updated at')
    await expect(firstCard.getByRole('button', { name: 'Edit' })).toBeVisible()
  })

  test('Markdown：渲染标题、列表、表格与代码块', async ({ page }) => {
    await openDoc(page, 'markdown')
    const markdown = firstPreview(page).locator('.ew-markdown')

    await expect(markdown.locator('h1')).toHaveText('Markdown 渲染')
    await expect(markdown.locator('strong').first()).toHaveText('加粗')
    await expect(markdown.locator('blockquote')).toContainText('每种节点的渲染都可以替换')
    await expect(markdown.locator('li')).toHaveText(['列表项一', '列表项二'])
    await expect(markdown.locator('.ew-markdown__table thead th')).toHaveText(['能力', '说明'])
    await expect(markdown.locator('.ew-markdown__table tbody tr')).toHaveCount(2)
    await expect(markdown.locator('a[href="https://github.com/ew-solid-ui/ew-solid-ui"]')).toHaveText('链接')

    // code 节点被换成 CodeBlock 做高亮 / The code node is swapped for a highlighting CodeBlock
    await expect(markdown.locator('.ew-code-block')).toContainText('const total = 1 + 1')
    await expect(markdown.locator('.ew-code-block .hljs-keyword')).toHaveText('const')
  })

  test('CodeBlock：渲染代码文本与高亮标记', async ({ page }) => {
    await openDoc(page, 'code-block')
    const block = firstPreview(page).locator('.ew-code-block')

    await expect(block.locator('.ew-code-block__title')).toHaveText('TSX')
    await expect(block.locator('.ew-code-block__code')).toContainText("import { Button } from 'ew-solid-ui'")
    await expect(block.locator('.ew-code-block__code')).toContainText('<Button variant="primary">Save</Button>')
    await expect(block.locator('.hljs-keyword')).toHaveText(['import', 'from'])
    await expect(block.locator('.hljs-string')).toHaveText(["'ew-solid-ui'", '"primary"'])
    await expect(block.locator('.ew-code-block__copy')).toHaveAttribute('aria-label', 'Copy')
  })

  test('ThemeSwitcher：点击主题圆点切换 data-theme 与深色属性', async ({ page }) => {
    await openDoc(page, 'theme-switcher')
    const switcher = firstPreview(page).locator('.ew-theme-switcher')
    const html = page.locator('html')
    const classic = switcher.getByRole('button', { name: '纸韵', exact: true })
    const ink = switcher.getByRole('button', { name: '墨夜', exact: true })

    await expect(switcher).toHaveAttribute('aria-label', 'Theme')
    await expect(classic).toHaveAttribute('aria-pressed', 'true')
    await expect(html).toHaveAttribute('data-theme', 'classic')

    await ink.click()
    await expect(ink).toHaveAttribute('aria-pressed', 'true')
    await expect(html).toHaveAttribute('data-theme', 'ink')
    await expect(html).toHaveAttribute('data-ew-dark', '')

    await classic.click()
    await expect(html).toHaveAttribute('data-theme', 'classic')
    await expect(html).not.toHaveAttribute('data-ew-dark', '')
  })
})
