import { expect, test } from '@playwright/test'

/**
 * 水合回归：预渲染出来的面板内容必须被客户端接管，而不是被整段重建。
 * 办法是拦住第一个脚本请求，在脚本执行前读到预渲染 DOM 并给两个面板的输入框打标记，
 * 放行脚本后用「点击折叠标题能收起」作为水合完成的信号，再断言还是同一批节点。
 * 该用例只能跑构建产物：dev server 返回的是客户端外壳，看不到预渲染 HTML。
 * Hydration regression: prerendered panel content must be claimed by the client instead of being
 * rebuilt. The first script request is held so the test can read the prerendered DOM and mark the
 * inputs of both panels; after releasing it, a successful collapse click proves hydration ran, and
 * only then are the node identities asserted. It has to run against the build output: the dev
 * server only returns a client shell.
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
  // after marking the nodes. That makes "did hydration claim these nodes" deterministic instead
  // of depending on a fixed sleep.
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
  const collapseInput = page.locator('.ew-collapse__panel .hydration-input')
  const tabInput = page.locator('.ew-tabs__panel .hydration-input')
  // 脚本还没执行：此时页面上的两个输入框只可能来自预渲染 HTML
  await expect(inputs).toHaveCount(2)

  // 两个面板各打一份标记与输入值，Tabs 的节点重建也要能被测出来
  // Mark both panels with their own marker and value so a Tabs rebuild is caught as well
  await collapseInput.evaluate(element => {
    element.dataset.hydrationMarker = 'kept-collapse'
    ;(element as HTMLInputElement).value = 'typed-collapse'
  })
  await tabInput.evaluate(element => {
    element.dataset.hydrationMarker = 'kept-tab'
    ;(element as HTMLInputElement).value = 'typed-tab'
  })

  releaseScript()
  await page.waitForLoadState('load')

  // 脚本确实被拦过：资源路径变了要报出来，而不是悄悄退化成「水合早已完成」
  expect(delayed).toBe(true)

  // 水合完成的确定信号：点折叠标题能收起，说明事件已经由客户端接管；
  // 先做交互断言，再做节点身份断言，避免在水合完成之前就误判通过
  // A successful collapse click is the signal that hydration ran: assert the interaction first,
  // then check node identity, so the identity check cannot run before hydration finishes
  const item = page.locator('.ew-collapse__item').first()
  await expect(item).toHaveClass(/ew-collapse__item--open/)
  await page.locator('.ew-collapse__header').first().click()
  await expect(item).not.toHaveClass(/ew-collapse__item--open/)

  // 水合完成后仍是同一批节点：标记与输入值都还在，说明没有被重建
  await expect(inputs).toHaveCount(2)
  await expect(collapseInput).toHaveAttribute('data-hydration-marker', 'kept-collapse')
  await expect(collapseInput).toHaveValue('typed-collapse')
  await expect(tabInput).toHaveAttribute('data-hydration-marker', 'kept-tab')
  await expect(tabInput).toHaveValue('typed-tab')
  await expect(page.locator('.hydration-fixture h1')).toHaveCount(1)

  const hydrationErrors = errors.filter(message => /hydrat|mismatch/i.test(message))
  expect(hydrationErrors).toEqual([])
})
