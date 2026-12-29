import { Collapse, Tabs } from 'ew-solid-ui'

export const title = 'Hydration fixture'

/**
 * 水合回归专用示例页：折叠面板与标签页的内容必须出现在预渲染 HTML 里，
 * 客户端水合时才能接管同一批节点，而不是把整段面板内容重新创建一遍。
 * 这里刻意用原生 input 而不是受控组件：受控组件会在水合时把 value 写回去，
 * 盖掉浏览器里已经输入的内容，测不出节点是否被复用。
 * Hydration regression fixture: collapse and tab panel content has to exist in the prerendered
 * HTML so the client claims the same nodes instead of rebuilding them. Native inputs are
 * intentional: a controlled component would write its value back over anything typed in the
 * browser before hydration, which hides whether the node was reused.
 */
export default function HydrationFixture() {
  return (
    <div class="hydration-fixture">
      <h1>Hydration fixture</h1>
      <p>Pre-rendered panels used by the Playwright hydration regression test.</p>
      <Collapse
        items={[
          {
            key: 'collapse',
            label: 'Collapse panel',
            children: <input class="hydration-input" value="collapse" aria-label="Collapse input" />,
          },
        ]}
        defaultActiveKeys={['collapse']}
      />
      <Tabs
        items={[
          {
            key: 'tab',
            label: 'Tab one',
            children: <input class="hydration-input" value="tab" aria-label="Tab input" />,
          },
          {
            key: 'second',
            label: 'Tab two',
            children: <span class="hydration-second-panel">Second panel</span>,
          },
        ]}
      />
    </div>
  )
}
