import { Collapse, Tabs } from 'ew-solid-ui'

export const title = '水合回归用例'

/**
 * 对应英文页面的中文版本，保证两种语言下都能构建出同一份面板结构。
 * Chinese counterpart of the English page, so both locales build the same panel markup.
 */
export default function HydrationFixture() {
  return (
    <div class="hydration-fixture">
      <h1>水合回归用例</h1>
      <p>供 Playwright 水合回归测试使用的预渲染面板。</p>
      <Collapse
        items={[
          {
            key: 'collapse',
            label: '折叠面板',
            children: <input class="hydration-input" value="collapse" aria-label="折叠面板输入框" />,
          },
        ]}
        defaultActiveKeys={['collapse']}
      />
      <Tabs
        items={[
          {
            key: 'tab',
            label: '标签一',
            children: <input class="hydration-input" value="tab" aria-label="标签页输入框" />,
          },
          {
            key: 'second',
            label: '标签二',
            children: <span class="hydration-second-panel">第二个面板</span>,
          },
        ]}
      />
    </div>
  )
}
