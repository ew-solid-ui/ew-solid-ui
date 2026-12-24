import { createSignal } from 'solid-js'
import { Button, Card, Text } from 'ew-solid-ui'

/** page 布局示例（中文侧）：页面里同样先不调用 useDocs()，SSG 下拿不到 provider。 */
export default function LabPage() {
  const [count, setCount] = createSignal(0)

  return (
    <section>
      <h1>page 布局试验页</h1>
      <Card>
        <Text>这一页是文档外壳里的普通 Solid 组件。</Text>
        <Button variant="primary" onClick={() => setCount(value => value + 1)}>
          已点击 {count()} 次
        </Button>
      </Card>
    </section>
  )
}