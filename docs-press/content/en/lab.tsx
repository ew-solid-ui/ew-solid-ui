import { createSignal } from 'solid-js'
import { Button, Card, Text } from 'ew-solid-ui'

/**
 * page 布局示例：任意 Solid 组件都能作为一页，用来验证交互页能否平移到 press。
 * 注意：页面里暂时不要调用 useDocs()，SSG 预渲染时它拿不到 provider（见 docs-press 的说明）。
 * A page-layout sample: any Solid component can be a page, which is how the interactive
 * pages (playground, chat) would move over. Avoid useDocs() here for now: under SSG it
 * cannot see the provider yet.
 */
export default function LabPage() {
  const [count, setCount] = createSignal(0)

  return (
    <section>
      <h1>Page layout lab</h1>
      <Card>
        <Text>This page is a plain Solid component inside the docs shell.</Text>
        <Button variant="primary" onClick={() => setCount(value => value + 1)}>
          Clicked {count()} times
        </Button>
      </Card>
    </section>
  )
}