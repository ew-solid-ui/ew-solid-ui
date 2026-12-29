import { expect, test } from '@playwright/test'

/**
 * 水合回归：预渲染出来的面板内容必须被客户端接管，而不是被整段重建。
 * 办法是延迟第一个脚本请求，在脚本执行前读到预渲染 DOM，改动节点后再等水合完成，
 * 断言还是同一个节点、标记与输入值都还在，并且没有水合报错。
 * 该用例只能跑构建产物：dev server 返回的是客户端外壳，看不到预渲染 HTML。
 * Hydration regression: prerendered panel content must be claimed by the client instead of being
 * rebuilt. The first script request is delayed so the test can read the prerendered DOM, mutate a
 * node, then assert the same node survives hydration with its marker and value intact and without
 * hydration errors. It has to run against the build output: the dev server returns a client shell.
 */
test('预渲染节点在水合后被接管，节点、标记与输入值都保留', async ({ page }) => {
  const errors: string[] = []
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', error => errors.push(error.message))

  // 拦住首个脚本请求：脚本没执行时页面上只有预渲染 HTML，标记打好再放行。
  // 这样「水合是否接管同一批节点」是确定可断言的，不用依赖固定 sleep。
  // Hold the first script request so only the prerendered HTML is on the page, then release it
  // after marking a node. That makes "did hydration claim these nodes" deterministic instead of
  // depending on a fixed sleep.
  let releaseScript = (): void => {}
  const scriptHeld = new Promise<void>(resolve => {
    releaseScript = resolve
  })
  let delayed = false
  await page.route(/\/assets\/.*\.js$/, async route => {
    if (!delayed) {
      delayed = true
      await scriptHeld
    }
    await route.continue()
  })

  await page.goto('guide/hydration/', { waitUntil: 'commit' })

  const inputs = page.locator('.hydration-fixture .hydration-input')
  // 脚本还没执行：此时页面上的两个输入框只可能来自预渲染 HTML
  await expect(inputs).toHaveCount(2)

  const collapseInput = inputs.first()
  await collapseInput.evaluate(element => {
    element.dataset.hydrationMarker = 'kept'
    ;(element as HTMLInputElement).value = 'typed-before-hydration'
  })

  releaseScript()
  await page.waitForLoadState('load')

  // 脚本确实被拦过：资源路径变了要报出来，而不是悄悄退化成「水合早已完成」
  expect(delayed).toBe(true)

  // 水合完成后仍是同一批节点：标记与输入值都还在，说明没有被重建
  await expect(inputs).toHaveCount(2)
  await expect(collapseInput).toHaveAttribute('data-hydration-marker', 'kept')
  await expect(collapseInput).toHaveValue('typed-before-hydration')
  await expect(page.locator('.ew-collapse__panel .hydration-input')).toHaveCount(1)
  await expect(page.locator('.ew-tabs__panel .hydration-input')).toHaveCount(1)
  await expect(page.locator('.hydration-fixture h1')).toHaveCount(1)

  // 水合完成后交互要能生效：点折叠面板标题可以收起（没水合时点击不会有反应）
  const item = page.locator('.ew-collapse__item').first()
  await expect(item).toHaveClass(/ew-collapse__item--open/)
  await page.locator('.ew-collapse__header').first().click()
  await expect(item).not.toHaveClass(/ew-collapse__item--open/)

  const hydrationErrors = errors.filter(message => /hydrat|mismatch/i.test(message))
  expect(hydrationErrors).toEqual([])
})
