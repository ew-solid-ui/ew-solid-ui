import { expect, test } from '@playwright/test'
import { firstPreview, openDoc } from './helpers'

test.describe('表单控件行为 E2E', () => {
  test('Checkbox：点击切换选中态并同步 aria-checked', async ({ page }) => {
    await openDoc(page, 'checkbox')
    const preview = firstPreview(page)
    const first = preview.locator('.ewcp-checkbox').first()
    const input = first.locator('input[type="checkbox"]')
    await expect(input).toHaveAttribute('aria-checked', 'true')
    await expect(first).toHaveClass(/ewcp-checkbox--checked/)

    await first.click()
    await expect(input).toHaveAttribute('aria-checked', 'false')
    await expect(first).not.toHaveClass(/ewcp-checkbox--checked/)

    // 半选态输出 aria-checked=mixed，禁用项不接收交互
    await expect(preview.locator('.ewcp-checkbox--indeterminate input')).toHaveAttribute(
      'aria-checked',
      'mixed',
    )
    await expect(preview.locator('.ewcp-checkbox--disabled input')).toBeDisabled()
  })

  test('Checkbox：全选框在半选与全选之间切换', async ({ page }) => {
    await openDoc(page, 'checkbox')
    const preview = page.locator('.doc-preview').nth(1)
    const all = preview.locator('.ewcp-checkbox').first()
    const allInput = all.locator('input[type="checkbox"]')
    await expect(allInput).toHaveAttribute('aria-checked', 'mixed')
    await expect(preview.locator('.doc-note')).toContainText('Selected 1 / 3 items')

    await all.click()
    await expect(allInput).toHaveAttribute('aria-checked', 'true')
    await expect(preview.locator('.doc-note')).toContainText('Selected 3 / 3 items')

    await preview.locator('.ewcp-checkbox').nth(1).click()
    await expect(allInput).toHaveAttribute('aria-checked', 'mixed')
    await expect(preview.locator('.doc-note')).toContainText('Selected 2 / 3 items')
  })

  test('Radio：选中项在共享同值的分组间同步，禁用组只读', async ({ page }) => {
    await openDoc(page, 'radio')
    const preview = firstPreview(page)
    const groups = preview.getByRole('radiogroup')
    await expect(groups).toHaveCount(3)
    await expect(groups.first().locator('.ew-radio--checked')).toHaveText('Public')

    await groups.first().locator('.ew-radio', { hasText: 'Draft' }).click()
    await expect(groups.first().locator('.ew-radio--checked')).toHaveText('Draft')
    // 两个分组共用同一个 value，纵向分组同步回显
    await expect(groups.nth(1).locator('.ew-radio--checked')).toHaveText('Draft')
    await expect(groups.nth(1).getByRole('radio', { name: 'Draft' })).toBeChecked()

    const readonly = groups.nth(2).getByRole('radio')
    await expect(readonly).toBeDisabled()
    await expect(readonly).toBeChecked()
  })

  test('NumberInput：步进按钮改变数值并回写文案', async ({ page }) => {
    await openDoc(page, 'number-input')
    const preview = firstPreview(page)
    const field = preview.locator('.ew-number-field').first()
    const input = field.locator('input')
    await expect(input).toHaveAttribute('aria-valuenow', '3')
    await expect(preview.locator('.doc-note')).toContainText('Current values: 3 / 199')

    await field.getByRole('button', { name: 'Increase value' }).click()
    await expect(input).toHaveAttribute('aria-valuenow', '4')
    await expect(preview.locator('.doc-note')).toContainText('Current values: 4 / 199')
  })

  test('NumberInput：减到下限后停在下界并禁用减号', async ({ page }) => {
    await openDoc(page, 'number-input')
    const preview = firstPreview(page)
    const field = preview.locator('.ew-number-field').first()
    const input = field.locator('input')
    const down = field.getByRole('button', { name: 'Decrease value' })

    await down.click()
    await down.click()
    await down.click()
    await expect(input).toHaveAttribute('aria-valuenow', '0')
    await expect(down).toBeDisabled()
    await expect(preview.locator('.doc-note')).toContainText('Current values: 0 / 199')
  })

  test('Rate：点击星星更新分值，再次点击同一分值清零', async ({ page }) => {
    await openDoc(page, 'rate')
    const rate = firstPreview(page).locator('.ew-rate').first()
    await expect(rate.locator('.ew-rate__value')).toHaveText('3 / 5')

    await rate.getByRole('button', { name: '4 Star' }).click()
    await expect(rate.locator('.ew-rate__value')).toHaveText('4 / 5')
    await expect(rate.locator('.ew-rate__star--full').nth(3)).toHaveAttribute(
      'style',
      /width: 100%/,
    )

    await rate.getByRole('button', { name: '4 Star' }).click()
    await expect(rate.locator('.ew-rate__value')).toHaveText('0 / 5')
    // 移开指针清掉悬停预览，星星填充跟随已提交的分值
    await page.mouse.move(0, 0)
    await expect(rate.locator('.ew-rate__star--full').nth(0)).toHaveAttribute('style', /width: 0%/)
  })

  test('Rate：禁用评分只读且星星不可点击', async ({ page }) => {
    await openDoc(page, 'rate')
    const readonly = firstPreview(page).locator('.ew-rate--disabled')
    await expect(readonly).toHaveCount(1)
    await expect(readonly.locator('.ew-rate__value')).toHaveText('3 / 5')
    await expect(readonly.getByRole('button', { name: '5 Star' })).toBeDisabled()
    await expect(readonly.locator('.ew-rate__star--full').nth(4)).toHaveAttribute(
      'style',
      /width: 0%/,
    )
  })

  test('Segmented：点击切换选项并更新选中态与文案', async ({ page }) => {
    await openDoc(page, 'segmented')
    const preview = firstPreview(page)
    const control = preview.locator('.ew-segmented').first()
    await expect(control.getByRole('radio', { name: 'List' })).toHaveAttribute(
      'aria-checked',
      'true',
    )

    await control.getByRole('radio', { name: 'Card' }).click()
    const card = control.getByRole('radio', { name: 'Card' })
    await expect(card).toHaveAttribute('aria-checked', 'true')
    await expect(card).toHaveClass(/ew-segmented__item--active/)
    await expect(preview.locator('.ew-typography--secondary')).toHaveText(
      'Current view: card / Size: md',
    )
    await expect(control.getByRole('radio', { name: 'Board' })).toBeDisabled()
  })

  test('Segmented：方向键跳过禁用项并循环选中', async ({ page }) => {
    await openDoc(page, 'segmented')
    const preview = firstPreview(page)
    const control = preview.locator('.ew-segmented').first()

    await control.getByRole('radio', { name: 'Card' }).click()
    await control.getByRole('radio', { name: 'Card' }).focus()
    await page.keyboard.press('ArrowRight')

    await expect(control.getByRole('radio', { name: 'List' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    await expect(preview.locator('.ew-typography--secondary')).toHaveText(
      'Current view: list / Size: md',
    )
  })

  test('Transfer：勾选左侧项后右移并更新两侧列表', async ({ page }) => {
    await openDoc(page, 'transfer')
    const transfer = firstPreview(page).locator('.ew-transfer').first()
    const left = transfer.locator('.ew-transfer__panel').first()
    const right = transfer.locator('.ew-transfer__panel').nth(1)
    await expect(left.locator('.ew-transfer__count')).toHaveText('0/3')
    await expect(right.locator('.ew-transfer__list')).toContainText('Option B')

    await transfer.locator('.ewcp-checkbox[aria-label="Option A"]').click()
    await expect(left.locator('.ew-transfer__count')).toHaveText('1/3')

    await transfer.getByRole('button', { name: 'move right' }).click()
    await expect(left.locator('.ew-transfer__list')).not.toContainText('Option A')
    await expect(right.locator('.ew-transfer__list')).toContainText('Option A')
    await expect(left.locator('.ew-transfer__count')).toHaveText('0/2')
    await expect(right.locator('.ew-transfer__count')).toHaveText('0/2')
  })

  test('Transfer：搜索框过滤左侧候选', async ({ page }) => {
    await openDoc(page, 'transfer')
    const transfer = firstPreview(page).locator('.ew-transfer').first()
    const left = transfer.locator('.ew-transfer__panel').first()

    await left.locator('input[type="text"]').fill('Option D')
    await expect(left.locator('.ew-transfer__item')).toHaveCount(1)
    await expect(left.locator('.ew-transfer__list')).toContainText('Option D')
    await expect(left.locator('.ew-transfer__count')).toHaveText('0/1')
  })

  test('TreeSelect：展开面板选中节点后回显并收起', async ({ page }) => {
    await openDoc(page, 'tree-select')
    const preview = firstPreview(page)
    const treeSelect = preview.locator('.ew-tree-select').first()
    const trigger = treeSelect.locator('.ew-tree-select__trigger')
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(treeSelect.locator('.ew-tree-select__value')).toHaveText('Quick start')

    await trigger.click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    // 面板默认挂到 body，不在 root 内，查询放到 page 作用域
    // The panel mounts on body by default, so it is not inside root and gets a page-scoped lookup
    const panel = page.locator('.ew-tree-select__panel')
    await expect(panel).toBeVisible()

    await panel.locator('.ew-tree__row', { hasText: 'Design resources' }).click()
    await expect(panel).toHaveCount(0)
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(treeSelect.locator('.ew-tree-select__value')).toHaveText('Design resources')
    await expect(preview.locator('.ew-typography--secondary')).toContainText(
      'Single: other; checked: 1 items',
    )
  })

  test('TreeSelect：复选模式在面板内勾选即回写', async ({ page }) => {
    await openDoc(page, 'tree-select')
    const preview = firstPreview(page)
    const checkable = preview.locator('.ew-tree-select').nth(1)
    await checkable.locator('.ew-tree-select__trigger').click()
    await expect(checkable.locator('.ew-tree-select__value')).toHaveText('Selected 1')

    // 面板挂在 body 上，勾选框要从 page 作用域的面板里找
    // The panel lives on body, so the checkbox is looked up from a page-scoped panel
    const panel = page.locator('.ew-tree-select__panel')
    await panel.locator('.ewcp-checkbox[aria-label="Component guide"]').click()
    await expect(checkable.locator('.ew-tree-select__value')).toHaveText('Selected 2')
    await expect(preview.locator('.ew-typography--secondary')).toContainText('checked: 2 items')
    // 复选不关闭面板，方便连续勾选
    await expect(panel).toBeVisible()
  })

  test('InputOTP：连续输入 6 位后触发完成文案', async ({ page }) => {
    await openDoc(page, 'input-otp')
    const preview = firstPreview(page)
    const otp = preview.locator('.ew-otp').first()
    await expect(otp.locator('input')).toHaveCount(6)
    await expect(preview.locator('.ew-typography--secondary')).toContainText(
      'Supports pasting a whole code',
    )

    await otp.locator('input').first().click()
    await page.keyboard.type('123456')

    await expect(otp.locator('.ew-otp__cell--filled')).toHaveCount(6)
    await expect(preview.locator('.ew-typography--secondary')).toContainText(
      '6-digit code complete: 123456',
    )
  })

  test('InputOTP：密文格子与非法值异常态', async ({ page }) => {
    await openDoc(page, 'input-otp')
    const masked = firstPreview(page).locator('.ew-otp').nth(1)
    await expect(masked.locator('input').first()).toHaveAttribute('type', 'password')
    await expect(masked.locator('.ew-otp__cell--filled')).toHaveCount(2)
    await expect(masked).not.toHaveClass(/ew-otp--invalid/)

    await masked.locator('input').nth(2).click()
    await page.keyboard.type('99')

    await expect(masked.locator('.ew-otp__cell--filled')).toHaveCount(4)
    await expect(masked).toHaveClass(/ew-otp--invalid/)
  })

  test('ColorPicker：点击预设色板更新色值文案', async ({ page }) => {
    await openDoc(page, 'color-picker')
    const preview = firstPreview(page)
    const picker = preview.locator('.ew-color-field').first()
    await expect(preview.locator('.doc-note')).toContainText('Current color: #9a5b33')

    await picker.locator('.ewcp-color-picker-box').click()
    await picker.locator('.ewcp-color-picker-predefine-color[data-color="#2d8f73"]').click()

    await expect(preview.locator('.doc-note')).toContainText('Current color: #2d8f73')
  })

  test('SliderPro：键盘方向键调整单值并同步区间文案', async ({ page }) => {
    await openDoc(page, 'slider-pro')
    const preview = firstPreview(page)
    const single = preview.locator('.ew-slider-pro').first()
    const handle = single.getByRole('slider')
    await expect(handle).toHaveAttribute('aria-valuenow', '40')

    await handle.focus()
    await page.keyboard.press('ArrowRight')
    await expect(handle).toHaveAttribute('aria-valuenow', '41')
    await expect(preview.locator('.ew-typography--secondary')).toHaveText(
      'Single: 41; range: 20 ~ 60',
    )

    const upper = preview.locator('.ew-slider-pro').nth(1).getByRole('slider').nth(1)
    await upper.focus()
    await page.keyboard.press('ArrowLeft')
    await expect(upper).toHaveAttribute('aria-valuenow', '59')
    await expect(preview.locator('.ew-typography--secondary')).toHaveText(
      'Single: 41; range: 20 ~ 59',
    )
  })

  test('Mentions：输入 @ 唤出候选并点击插入', async ({ page }) => {
    await openDoc(page, 'mentions')
    const preview = firstPreview(page)
    const mentions = preview.locator('.ew-mentions').first()
    const textarea = mentions.locator('textarea')
    await expect(preview.locator('.ew-typography--secondary')).toHaveText(
      'Keep typing after @ to filter, Enter to pick, Esc to close',
    )

    await textarea.click()
    await page.keyboard.type('@')
    // 面板默认挂到 body，候选要从 page 作用域的面板里查
    // The panel mounts on body by default, so the options come from a page-scoped panel
    const options = page.locator('.ew-mentions__panel').getByRole('option')
    await expect(options).toHaveCount(3)
    await expect(options.first()).toHaveAttribute('aria-selected', 'true')
    await expect(options.filter({ hasText: 'Carol' })).toBeDisabled()

    await options.filter({ hasText: 'Bob' }).click()
    await expect(textarea).toHaveValue('@bob ')
    await expect(preview.locator('.ew-typography--secondary')).toHaveText('Picked: bob')
  })

  test('Mentions：输入关键词过滤后回车选择', async ({ page }) => {
    await openDoc(page, 'mentions')
    const preview = firstPreview(page)
    const mentions = preview.locator('.ew-mentions').first()
    const textarea = mentions.locator('textarea')

    await textarea.click()
    await page.keyboard.type('@bo')
    const options = page.locator('.ew-mentions__panel').getByRole('option')
    await expect(options).toHaveCount(1)
    await expect(options.first()).toHaveText('Bob')

    await page.keyboard.press('Enter')
    await expect(textarea).toHaveValue('@bob ')
    await expect(preview.locator('.ew-typography--secondary')).toHaveText('Picked: bob')
  })

  test('AutoComplete：输入过滤候选并点击回填', async ({ page }) => {
    await openDoc(page, 'auto-complete')
    const auto = firstPreview(page).locator('.ew-auto-complete').first()
    const input = auto.locator('input')

    await input.click()
    await page.keyboard.type('Check')
    // 面板默认挂到 body，候选要从 page 作用域的面板里查
    // The panel mounts on body by default, so the options come from a page-scoped panel
    const options = page.locator('.ew-auto-complete__panel').getByRole('option')
    await expect(options).toHaveCount(1)
    await expect(options.first()).toHaveText('Checkbox')

    await options.first().click()
    await expect(input).toHaveValue('Checkbox')
    await expect(page.locator('.ew-auto-complete__panel')).toHaveCount(0)
  })

  test('AutoComplete：方向键加回车选择候选', async ({ page }) => {
    await openDoc(page, 'auto-complete')
    const auto = firstPreview(page).locator('.ew-auto-complete').first()
    const input = auto.locator('input')

    await input.click()
    await page.keyboard.type('Colo')
    const options = page.locator('.ew-auto-complete__panel').getByRole('option')
    await expect(options).toHaveCount(1)
    await expect(options.first()).toHaveText('ColorPicker')

    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await expect(input).toHaveValue('ColorPicker')
  })

  test('DateRangePicker：先选开始再选结束，收起面板并回写区间', async ({ page }) => {
    await openDoc(page, 'date-range-picker')
    const preview = firstPreview(page)
    const picker = preview.locator('.ew-date-range-picker').first()
    const trigger = picker.locator('.ew-date-picker__trigger')
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(picker.locator('.ew-date-picker__value')).toHaveText('Start date ~ End date')

    await trigger.click()
    const panel = page.locator('.ew-date-range-picker__panel')
    await expect(panel).toBeVisible()

    // 只点当月日期格，上/下月的补位格带 --outside
    const days = panel.locator('.ew-date-picker__cell:not(.ew-date-picker__cell--outside)')
    await days.filter({ hasText: /^10$/ }).click()
    await expect(panel).toContainText('Select the end date')
    await days.filter({ hasText: /^20$/ }).click()

    await expect(panel).toHaveCount(0)
    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(picker.locator('.ew-date-picker__value')).toHaveText(
      /^\d{4}-\d{2}-10 ~ \d{4}-\d{2}-20$/,
    )
    await expect(preview.locator('.doc-note')).toContainText(
      /Current range: \d{4}-\d{2}-10 ~ \d{4}-\d{2}-20/,
    )
  })

  test('DateRangePicker：minDate/maxDate 之外的日期禁用', async ({ page }) => {
    await openDoc(page, 'date-range-picker')
    const picker = page
      .locator('.doc-preview')
      .nth(2)
      .locator('.ew-date-range-picker')
      .first()
    await picker.locator('.ew-date-picker__trigger').click()

    const days = page
      .locator('.ew-date-picker__panel')
      .locator('.ew-date-picker__cell:not(.ew-date-picker__cell--outside)')
    await expect(page.locator('.ew-date-picker__title')).toContainText('2026')
    await expect(days.filter({ hasText: /^5$/ })).toBeDisabled()
    await expect(days.filter({ hasText: /^15$/ })).toBeEnabled()
  })

  test('TimeRangePicker：改开始小时并确认后回写区间', async ({ page }) => {
    await openDoc(page, 'time-range-picker')
    const preview = firstPreview(page)
    const picker = preview.locator('.ew-time-range-picker').first()
    const trigger = picker.locator('.ew-time-picker__trigger')
    await expect(picker.locator('.ew-date-picker__value')).toHaveText('09:00 ~ 18:00')

    await trigger.click()
    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await page
      .locator('.ew-time-range-picker__section')
      .first()
      .locator('.ew-time-picker__col')
      .first()
      .getByRole('button', { name: '10', exact: true })
      .click()
    await page
      .locator('.ew-time-picker__panel')
      .getByRole('button', { name: 'Confirm' })
      .click()

    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(picker.locator('.ew-date-picker__value')).toHaveText('10:00 ~ 18:00')
    await expect(preview.locator('.doc-note')).toContainText('Current range: 10:00 ~ 18:00')
  })

  test('TimeRangePicker：清空按钮还原占位文案', async ({ page }) => {
    await openDoc(page, 'time-range-picker')
    const preview = firstPreview(page)
    const picker = preview.locator('.ew-time-range-picker').first()

    await picker.locator('.ew-date-picker__clear').click()
    await expect(picker.locator('.ew-date-picker__value')).toHaveText('Start time ~ End time')
    await expect(preview.locator('.doc-note')).toContainText('Current range: — ~ —')
  })

  test('DateTimeRangePicker：改开始时间并确认后同步完整值', async ({ page }) => {
    await openDoc(page, 'datetime-range-picker')
    const preview = firstPreview(page)
    const picker = preview.locator('.ew-datetime-range-picker').first()
    const timeTrigger = picker.locator('.ew-time-picker__trigger')
    await expect(preview.locator('.doc-note')).toContainText(
      'Current range: 2026-11-01T09:00 ~ 2026-11-30T18:00',
    )

    await timeTrigger.click()
    await page
      .locator('.ew-time-range-picker__section')
      .first()
      .locator('.ew-time-picker__col')
      .first()
      .getByRole('button', { name: '11', exact: true })
      .click()
    await page
      .locator('.ew-time-picker__panel')
      .getByRole('button', { name: 'Confirm' })
      .click()

    await expect(preview.locator('.doc-note')).toContainText(
      'Current range: 2026-11-01T11:00 ~ 2026-11-30T18:00',
    )
  })

  test('DateTimeRangePicker：日期面板改选后同步日期部分', async ({ page }) => {
    await openDoc(page, 'datetime-range-picker')
    const preview = firstPreview(page)
    const picker = preview.locator('.ew-datetime-range-picker').first()

    await picker.locator('.ew-date-picker__trigger').click()
    const days = page
      .locator('.ew-date-range-picker__panel')
      .locator('.ew-date-picker__cell:not(.ew-date-picker__cell--outside)')
    await days.filter({ hasText: /^15$/ }).click()
    await days.filter({ hasText: /^20$/ }).click()

    // 开始日期带回原有时间，结束日期在重新选择时回到回退时间 00:00
    await expect(preview.locator('.doc-note')).toContainText(
      'Current range: 2026-11-15T09:00 ~ 2026-11-20T00:00',
    )
  })
})
