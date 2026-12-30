import { expect, test, type Page } from '@playwright/test'
import { firstPreview, openDoc } from './helpers'

/** 第 n 个示例区域（0 为默认示例） / The nth demo section, 0 being the default demo */
const demoAt = (page: Page, index: number) => page.locator('.doc-preview').nth(index)

test.describe('AI 与媒体组件行为 E2E', () => {
  test('create-chat：发送消息后追加用户与助手气泡', async ({ page }) => {
    await openDoc(page, 'create-chat')
    const preview = firstPreview(page)
    const bubbles = preview.locator('.ew-bubble')

    await expect(bubbles).toHaveCount(1)
    await expect(bubbles.first()).toContainText(
      'Hi, ask me anything and the answer will stream back character by character.',
    )

    await preview.locator('.ew-sender textarea').fill('hello')
    await preview.locator('.ew-sender textarea').press('Enter')

    await expect(bubbles).toHaveCount(3)
    await expect(bubbles.nth(1)).toContainText('hello')
    await expect(bubbles.nth(2)).toContainText('You asked "hello"', { timeout: 15_000 })
  })

  test('create-chat：清空会话移除全部气泡', async ({ page }) => {
    await openDoc(page, 'create-chat')
    const preview = firstPreview(page)
    const bubbles = preview.locator('.ew-bubble')

    await expect(bubbles).toHaveCount(1)
    await preview.getByRole('button', { name: 'Clear', exact: true }).click()
    await expect(bubbles).toHaveCount(0)
  })

  test('Conversations：分组渲染条目并切换选中项', async ({ page }) => {
    await openDoc(page, 'conversations')
    const preview = firstPreview(page)
    const items = preview.locator('.ew-conversations__item')
    const active = preview.locator('.ew-conversations__item--active')

    await expect(preview.locator('.ew-conversations__group-title')).toHaveText([
      'Today',
      'Yesterday',
    ])
    await expect(items).toHaveCount(4)
    await expect(preview.locator('.ew-conversations__label')).toHaveText([
      'Product copy polish',
      'API naming discussion',
      'Weekly meeting notes',
      'Release checklist',
    ])
    await expect(active.locator('.ew-conversations__label')).toHaveText('Product copy polish')
    await expect(preview.locator('.ew-conversations__more')).toHaveCount(4)
    await expect(preview.getByRole('button', { name: 'Release checklist' })).toBeDisabled()

    await preview.getByRole('button', { name: 'Weekly meeting notes' }).click()
    await expect(active.locator('.ew-conversations__label')).toHaveText('Weekly meeting notes')
  })

  test('Conversations：切换空态后渲染占位并回显选中键', async ({ page }) => {
    await openDoc(page, 'conversations')
    const preview = demoAt(page, 2)

    await expect(preview.locator('.ew-conversations__item')).toHaveCount(3)
    await expect(preview).toContainText(/Selected:\s*c2/)

    await preview.getByRole('button', { name: 'Product copy polish' }).click()
    await expect(preview).toContainText(/Selected:\s*c1/)

    await preview.getByRole('button', { name: 'Toggle empty state' }).click()
    await expect(preview.locator('.ew-empty')).toBeVisible()
    await expect(preview.locator('.ew-conversations__item')).toHaveCount(0)

    await preview.getByRole('button', { name: 'Toggle empty state' }).click()
    await expect(preview.locator('.ew-conversations__item')).toHaveCount(3)
  })

  test('Sender：输入后发送按钮可用并回显已发送文案', async ({ page }) => {
    await openDoc(page, 'sender')
    const preview = firstPreview(page)
    const sender = preview.locator('.ew-sender')
    const field = sender.locator('textarea')
    const send = sender.getByRole('button', { name: 'Send', exact: true })

    await expect(field).toHaveAttribute(
      'placeholder',
      'Type a message, Enter to send, Shift + Enter for a new line',
    )
    await expect(send).toBeDisabled()
    await expect(sender.getByRole('button', { name: 'Attach' })).toBeVisible()

    await field.fill('Hello there')
    await expect(send).toBeEnabled()
    await send.click()

    await expect(field).toHaveValue('')
    await expect(preview).toContainText('Sent:')
    await expect(preview).toContainText('Hello there')
  })

  test('Sender：loading 时发送按钮切换为停止并触发取消', async ({ page }) => {
    await openDoc(page, 'sender')
    const preview = firstPreview(page)
    const sender = preview.locator('.ew-sender')

    await expect(sender.getByRole('button', { name: 'Send', exact: true })).toBeVisible()

    await preview.getByRole('button', { name: 'Toggle loading' }).click()
    const stop = sender.getByRole('button', { name: 'Stop generating' })
    await expect(stop).toBeVisible()
    await expect(sender.getByRole('button', { name: 'Send', exact: true })).toHaveCount(0)

    await stop.click()
    await expect(sender.getByRole('button', { name: 'Send', exact: true })).toBeVisible()
  })

  test('Prompts：渲染分组标题、卡片与纵向形态', async ({ page }) => {
    await openDoc(page, 'prompts')
    const preview = firstPreview(page)
    const groups = preview.locator('.ew-prompts')

    await expect(groups).toHaveCount(2)
    await expect(groups.nth(0).locator('.ew-prompts__title')).toHaveText('Try these')
    await expect(groups.nth(0).locator('.ew-prompts__item')).toHaveCount(3)
    await expect(groups.nth(0).locator('.ew-prompts__label')).toHaveText([
      'Write product copy',
      'Summarize a long text',
      'Generate code',
    ])
    await expect(groups.nth(0).locator('.ew-prompts__description')).toHaveText([
      'Hook users in one sentence',
      'Extract three key points',
      'Turn a description into an implementation',
    ])
    await expect(groups.nth(1)).toHaveClass(/ew-prompts--vertical/)
    await expect(groups.nth(1).locator('.ew-prompts__title')).toHaveText('Vertical layout')
  })

  test('Prompts：点击纯文字卡片回填最近点击项', async ({ page }) => {
    await openDoc(page, 'prompts')
    const preview = demoAt(page, 2)
    const items = preview.locator('.ew-prompts__item')

    await expect(items).toHaveCount(5)
    await expect(items.last()).toBeDisabled()

    await preview.getByRole('button', { name: 'Explain a concept' }).click()
    await expect(preview).toContainText('Last clicked:')
    await expect(preview).toContainText('Explain a concept')
  })

  test('Suggestion：平铺快捷回复并在选中后回显键值', async ({ page }) => {
    await openDoc(page, 'suggestion')
    const preview = firstPreview(page)
    const groups = preview.locator('.ew-suggestion')

    await expect(groups).toHaveCount(2)
    await expect(groups.nth(0).locator('.ew-suggestion__item')).toHaveCount(4)
    await expect(groups.nth(1).locator('.ew-suggestion__item')).toHaveCount(3)
    await expect(groups.nth(1).locator('.ew-suggestion__more')).toHaveText('More')

    await groups.nth(0).getByRole('button', { name: 'Polish this paragraph' }).click()
    await expect(preview).toContainText(/Selected:\s*polish/)
  })

  test('Suggestion：溢出项收进更多浮层，选中后关闭', async ({ page }) => {
    await openDoc(page, 'suggestion')
    const preview = demoAt(page, 1)
    const group = preview.locator('.ew-suggestion')
    const overflow = page.locator('.ew-suggestion__overflow')

    await expect(group.locator('.ew-suggestion__item')).toHaveCount(3)
    await expect(overflow).toBeHidden()

    await group.locator('.ew-suggestion__more').click()
    await expect(overflow).toBeVisible()
    await expect(overflow.locator('.ew-suggestion__item')).toHaveCount(4)

    await overflow.getByRole('button', { name: 'List the key points' }).click()
    await expect(overflow).toBeHidden()
    await expect(preview).toContainText('List the key points')
  })

  test('Welcome：默认文案与自定义标题、扩展区渲染', async ({ page }) => {
    await openDoc(page, 'welcome')
    const preview = firstPreview(page)
    const blocks = preview.locator('.ew-welcome')

    await expect(blocks).toHaveCount(2)
    await expect(blocks.nth(0).locator('.ew-welcome__title')).toHaveText('Hi, I am your AI assistant')
    await expect(blocks.nth(0).locator('.ew-welcome__description')).toHaveText(
      'I can help you write, summarize, translate and answer questions. Try a prompt below.',
    )
    await expect(blocks.nth(0).locator('.ew-welcome__extra')).toHaveCount(0)

    await expect(blocks.nth(1).locator('.ew-welcome__title')).toHaveText(
      'What would you like to talk about?',
    )
    await expect(blocks.nth(1).locator('.ew-welcome__description')).toHaveText(
      'I can summarize documents, generate code, or help you shape product ideas.',
    )
    await expect(blocks.nth(1).locator('.ew-welcome__extra').getByRole('button')).toHaveText([
      'Write some copy',
      'Summarize this article',
    ])
  })

  test('Welcome：扩展区快捷回复选中后展示已选择', async ({ page }) => {
    await openDoc(page, 'welcome')
    const preview = demoAt(page, 2)

    await expect(preview.locator('.ew-welcome__title')).toHaveText('Not sure what to ask?')
    const suggestions = preview.locator('.ew-suggestion__item')
    await expect(suggestions).toHaveCount(3)

    await preview.getByRole('button', { name: 'How do I change the theme color?' }).click()
    await expect(preview).toContainText('Selected:')
    await expect(preview).toContainText('How do I change the theme color?')
  })

  test('Bubble：渲染角色对齐、变体与加载态', async ({ page }) => {
    await openDoc(page, 'bubble')
    const preview = firstPreview(page)
    const bubbles = preview.locator('.ew-bubble')

    await expect(bubbles).toHaveCount(4)

    const user = bubbles.nth(0)
    await expect(user).toHaveAttribute('data-role', 'user')
    await expect(user).toHaveClass(/ew-bubble--end/)
    await expect(user.locator('.ew-bubble__avatar')).toContainText('Me')
    await expect(user.locator('.ew-bubble__content')).toHaveText('Help me write a product slogan.')

    const assistant = bubbles.nth(1)
    await expect(assistant).toHaveClass(/ew-bubble--start/)
    await expect(assistant.locator('.ew-bubble__header')).toHaveText('AI assistant')
    await expect(assistant.locator('.ew-bubble__content')).toContainText('Let every click echo.')

    await expect(bubbles.nth(2).locator('.ew-bubble__loading')).toBeVisible()

    const custom = bubbles.nth(3)
    await expect(custom).toHaveClass(/ew-bubble--outlined/)
    await expect(custom).toHaveClass(/ew-bubble--corner/)
    await expect(custom.locator('.ew-bubble__content')).toContainText(
      'Any JSX content is supported',
    )
  })

  test('Bubble：自定义内容渲染与复制状态切换', async ({ page }) => {
    await openDoc(page, 'bubble')
    const preview = demoAt(page, 2)
    const bubbles = preview.locator('.ew-bubble')

    await expect(bubbles.nth(0)).toHaveAttribute('data-role', 'system')
    await expect(bubbles.nth(0)).toHaveClass(/ew-bubble--borderless/)

    const code = bubbles.nth(1)
    await expect(code.locator('.ew-bubble__content code')).toHaveText('const sum = (a, b) => a + b')
    await expect(code.locator('.ew-bubble__footer')).toContainText(
      'contentRender renders the string as inline code',
    )

    const copy = code.locator('.ew-bubble__copy')
    await expect(copy).toHaveAttribute('aria-label', 'Copy content')
    await copy.click()
    await expect(code.locator('.ew-bubble__copy')).toHaveAttribute('aria-label', 'Copied')
    await expect(code.locator('.ew-bubble__footer')).toContainText('Copied to clipboard')
  })

  test('BubbleList：渲染消息并追加新消息', async ({ page }) => {
    await openDoc(page, 'bubble-list')
    const preview = firstPreview(page)
    const list = preview.locator('.ew-bubble-list')
    const bubbles = list.locator('.ew-bubble')

    await expect(bubbles).toHaveCount(2)
    await expect(bubbles.nth(0)).toHaveClass(/ew-bubble--end/)
    await expect(bubbles.nth(0)).toContainText(
      'Summarize the key points of this requirements doc.',
    )
    await expect(bubbles.nth(1)).toHaveClass(/ew-bubble--start/)
    await expect(bubbles.nth(1)).toContainText(
      'Three key points: target users, core flow and acceptance criteria.',
    )

    await preview.getByRole('button', { name: 'Append message' }).click()
    await expect(bubbles).toHaveCount(3)
    await expect(bubbles.nth(2)).toContainText(
      'Message 3, used to demo auto scroll and back-to-bottom.',
    )
  })

  test('BubbleList：roles 预设统一外观与头像', async ({ page }) => {
    await openDoc(page, 'bubble-list')
    const preview = demoAt(page, 1)
    const bubbles = preview.locator('.ew-bubble')

    await expect(bubbles).toHaveCount(4)
    await expect(bubbles.nth(0)).toHaveClass(/ew-bubble--filled/)
    await expect(bubbles.nth(0)).toHaveClass(/ew-bubble--round/)
    await expect(bubbles.nth(0)).toHaveClass(/ew-bubble--end/)
    await expect(bubbles.nth(1)).toHaveClass(/ew-bubble--outlined/)
    await expect(bubbles.nth(1)).toHaveClass(/ew-bubble--start/)
    await expect(bubbles.nth(0).locator('.ew-bubble__avatar')).toContainText('Me')
    await expect(bubbles.nth(1).locator('.ew-bubble__avatar')).toContainText('AI')
  })

  test('ReadAloud：渲染朗读控件与紧凑形态', async ({ page }) => {
    await openDoc(page, 'read-aloud')
    const preview = firstPreview(page)
    const groups = preview.locator('.ew-read-aloud')

    await expect(groups).toHaveCount(2)
    await expect(groups.nth(0)).toHaveAttribute('role', 'group')
    await expect(groups.nth(0)).toHaveAttribute('aria-label', 'Read aloud')
    await expect(groups.nth(0)).toHaveAttribute('data-state', 'idle')
    await expect(groups.nth(0).locator('.ew-read-aloud__button')).toHaveText('Read aloud')
    // 空闲态不渲染进度条 / No progress bar while idle
    await expect(groups.nth(0).locator('.ew-read-aloud__progress')).toHaveCount(0)

    await expect(groups.nth(1)).toHaveClass(/ew-read-aloud--compact/)
    await expect(preview).toContainText('This paragraph is read by the browser speech engine.')
  })

  test('ReadAloud：点击朗读后进入播放态，无语音引擎时给出失败原因', async ({ page }) => {
    await openDoc(page, 'read-aloud')
    const preview = firstPreview(page)
    const group = preview.locator('.ew-read-aloud').first()

    await expect(group).toHaveAttribute('data-state', 'idle')
    await group.locator('.ew-read-aloud__button').click()

    // 点下去要么进入播放态，要么因为环境没有可用语音（headless CI 没有 voices）直接失败，
    // 两种情况都算预期：失败时组件回到 idle 并把原因写进 title
    // The click either starts playback or fails because no voice is available (headless CI has
    // none). Both are expected: on failure the control stays idle and puts the reason in title
    await expect
      .poll(async () => {
        if ((await group.getAttribute('data-state')) !== 'idle') return 'playing'
        const title = (await group.getAttribute('title')) ?? ''
        return /synthesis-failed|朗读失败/.test(title) ? 'failed' : ''
      })
      .not.toBe('')

    if ((await group.getAttribute('data-state')) === 'idle') return

    await expect(group.getByRole('button', { name: 'Stop' })).toBeVisible()
    await expect(group.locator('.ew-read-aloud__progress')).toBeVisible()

    await group.getByRole('button', { name: 'Stop' }).click()
    await expect(group).toHaveAttribute('data-state', 'idle')
    await expect(group.locator('.ew-read-aloud__button')).toHaveText('Read aloud')
  })

  test('Chart：挂载画布且容器留有尺寸', async ({ page }) => {
    await openDoc(page, 'chart')
    const preview = firstPreview(page)
    const chart = preview.locator('.ew-chart')

    await expect(chart).toHaveAttribute('role', 'img')
    await expect(chart).toHaveAttribute('aria-label', 'Monthly visits and signups')
    await expect(chart.locator('.ew-chart__canvas')).toHaveCount(1)

    const canvas = chart.locator('canvas').first()
    await expect(canvas).toBeVisible()
    const box = await canvas.boundingBox()
    expect(box?.width ?? 0).toBeGreaterThan(0)
    expect(box?.height ?? 0).toBeGreaterThan(0)
  })

  test('Chart：加载与空态覆盖层按开关切换', async ({ page }) => {
    await openDoc(page, 'chart')
    const preview = demoAt(page, 6)
    const chart = preview.locator('.ew-chart')
    const loading = chart.getByRole('status', { name: 'Loading' })
    const empty = chart.getByRole('status', { name: 'No data' })

    await expect(loading).toHaveCount(0)
    await preview.getByRole('button', { name: 'Start loading' }).click()
    await expect(loading).toBeVisible()
    await expect(chart).toHaveAttribute('aria-busy', 'true')

    await preview.getByRole('button', { name: 'Stop loading' }).click()
    await expect(loading).toHaveCount(0)

    await preview.getByRole('button', { name: 'Show empty' }).click()
    await expect(empty).toBeVisible()

    await preview.getByRole('button', { name: 'Back to data' }).click()
    await expect(empty).toHaveCount(0)
  })

  test('BorderBeam：渲染流光根节点、样式变量与关闭态', async ({ page }) => {
    await openDoc(page, 'border-beam')
    const preview = firstPreview(page)
    const beams = preview.locator('.ew-border-beam')

    await expect(beams).toHaveCount(3)
    await expect(preview.locator('.ew-border-beam__ring')).toHaveCount(2)

    await expect(beams.nth(0)).toHaveAttribute('style', /--ew-border-beam-span: 110deg/)
    await expect(beams.nth(0)).toHaveAttribute('style', /--ew-border-beam-duration: 5s/)
    await expect(beams.nth(0).locator('.ew-border-beam__ring')).toHaveCount(1)
    await expect(beams.nth(0).locator('.doc-border-beam__inner')).toHaveText('BorderBeam')

    await expect(beams.nth(1)).toHaveAttribute('style', /--ew-border-beam-color: #2e6fb4/)
    await expect(beams.nth(1)).toHaveAttribute('style', /border-radius: 16px/)

    await expect(beams.nth(2).locator('.ew-border-beam__ring')).toHaveCount(0)
    await expect(beams.nth(2).locator('.doc-border-beam__inner')).toHaveText('Active off')
  })

  test('AutoImage：渲染裁剪容器与图片节点', async ({ page }) => {
    await openDoc(page, 'auto-image')
    const preview = firstPreview(page)
    const hosts = preview.locator('.ew-auto-image')

    await expect(hosts).toHaveCount(2)
    await expect(hosts.nth(0).locator('.ew-auto-image-item-preview')).toHaveCount(1)
    await expect(hosts.nth(0).locator('img')).toHaveCount(2)
    await expect(hosts.nth(0).locator('img').first()).toHaveAttribute('alt', 'Long image')
    await expect(hosts.nth(1).locator('img').first()).toHaveAttribute(
      'alt',
      'Long image (square-ish crop)',
    )
    // 裁剪比例写入内层 padding，scale=2 时高度为宽度的一半 / The ratio becomes the padding of the crop box
    await expect(hosts.nth(1).locator('.ew-auto-image-item-full')).toHaveAttribute(
      'style',
      /padding-bottom:\s*calc\(100% \/ 2\)/,
    )
  })

  test('AutoImage：悬停平移更新进度条与图片偏移', async ({ page }) => {
    await openDoc(page, 'auto-image')
    const preview = demoAt(page, 2)
    const host = preview.locator('.ew-auto-image')
    const progress = host.locator('.ew-auto-image-item-full-long-progress')
    const full = host.locator('.ew-auto-image-item-show > img')

    await host.locator('.ew-auto-image-item-preview').hover()
    await expect(progress).toHaveAttribute('style', /width: \d+%/)
    await expect(full).toHaveAttribute('style', /display: block/)
    await expect(full).toHaveAttribute('style', /object-position: \d+% \d+%/)
  })

  test('VideoPlayer：渲染播放按钮、进度条与音量控件', async ({ page }) => {
    await openDoc(page, 'video-player')
    const preview = firstPreview(page)
    const player = preview.locator('.ew-video-player')

    await expect(player).toHaveCount(1)
    await expect(player.locator('video').first()).toHaveCount(1)
    await expect(player.locator('.ew-video-player-play')).toHaveCount(1)
    await expect(player.locator('.ew-video-player-seek')).toHaveCount(1)
    await expect(player.locator('.ew-video-player-audio-button')).toHaveCount(1)
    await expect(player.locator('.ew-video-player-timer')).toContainText('00:00')
  })

  test('VideoPlayer：点击设置按钮展开与收起菜单', async ({ page }) => {
    await openDoc(page, 'video-player')
    const preview = firstPreview(page)
    const player = preview.locator('.ew-video-player')
    const menu = player.locator('.ew-video-player-settings').first()
    const gear = player.locator('.ew-video-player-gear')

    await expect(menu).not.toHaveClass(/show/)

    // 控制条在悬停时才滑出 / The control bar only slides out on hover
    await player.hover()
    await gear.click()
    await expect(menu).toHaveClass(/show/)
    await expect(menu.locator('.ew-video-player-settings-entry')).toHaveCount(3)

    await gear.click()
    await expect(menu).not.toHaveClass(/show/)
  })

  test('AudioPlayer：渲染曲目标题、进度与播放按钮', async ({ page }) => {
    await openDoc(page, 'audio-player')
    const preview = firstPreview(page)
    const player = preview.locator('.ew-audio-player')

    await expect(player).toHaveCount(1)
    await expect(player.locator('.ew-audio-player-title')).toHaveText('Camp Wellington')
    await expect(player.locator('.ew-audio-player-progress')).toHaveCount(1)
    await expect(player.locator('.ew-audio-player-toggle')).toHaveCount(1)
    await expect(player.locator('.ew-audio-player-lyric-line').first()).toHaveText(
      'Oh, welcome to the camp,',
    )
  })

  test('AudioPlayer：点击播放按钮切换播放态类名', async ({ page }) => {
    await openDoc(page, 'audio-player')
    const preview = firstPreview(page)
    const player = preview.locator('.ew-audio-player')
    const toggle = player.locator('.ew-audio-player-toggle')

    await expect(player).not.toHaveClass(/is-playing/)

    await toggle.click()
    await expect(player).toHaveClass(/is-playing/)

    await toggle.click()
    await expect(player).not.toHaveClass(/is-playing/)
  })

  test('SharePoster：生成海报后在浮层预览画布图片', async ({ page }) => {
    await openDoc(page, 'share-poster')
    const preview = firstPreview(page)
    const poster = preview.locator('.ew-share-poster')

    await expect(poster.getByRole('button', { name: 'Create share poster' })).toBeVisible()
    await poster.getByRole('button', { name: 'Create share poster' }).click()

    const dialog = poster.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog).toHaveAttribute('aria-label', 'Share poster')
    await expect(dialog.locator('.ew-share-poster__preview img')).toHaveAttribute(
      'src',
      /^data:image\/png/,
    )
    await expect(dialog.getByRole('button', { name: 'Download image' })).toBeVisible()

    await dialog.locator('.ew-share-poster__actions').getByRole('button', { name: 'Close' }).click()
    await expect(poster.locator('.ew-share-poster__overlay')).toHaveCount(0)
  })

  test('SharePoster：actions 渲染函数替换默认底部操作', async ({ page }) => {
    await openDoc(page, 'share-poster')
    const preview = demoAt(page, 1)
    const poster = preview.locator('.ew-share-poster')

    await poster.getByRole('button', { name: 'Create share poster' }).click()
    const dialog = poster.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Download PNG' })).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Later' })).toBeVisible()
    await expect(dialog.getByRole('button', { name: 'Download image' })).toHaveCount(0)

    await dialog.getByRole('button', { name: 'Later' }).click()
    await expect(poster.locator('.ew-share-poster__overlay')).toHaveCount(0)
  })
})
