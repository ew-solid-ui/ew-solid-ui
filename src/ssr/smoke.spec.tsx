import { describe, expect, it } from 'vitest'
import { renderToString } from 'solid-js/web'
import { Button } from '../components/button'
import { Checkbox } from '../components/checkbox'
import { Collapse } from '../components/collapse'
import { InputField } from '../components/field'
import { List } from '../components/list'
import { NumberInput } from '../components/number-input'
import { Select } from '../components/select'
import { Tabs } from '../components/tabs'
import { DataTable } from '../components/table'
import { useStorage } from '../headless'

/**
 * SSR 基线：任何组件都不许在服务端抛错，
 * 第一档组件必须有文字，P0 控件必须有静态标记。
 */
describe('SSR 冒烟', () => {
  it('第一档组件输出文字与表格结构', () => {
    const html = renderToString(() => (
      <div>
        <List dataSource={['第一项', '第二项']} />
        <DataTable
          columns={[{ key: 'title', title: '标题', field: 'title' }]}
          data={[{ id: '1', title: '第一行' }]}
          rowKey={row => row.id}
        />
      </div>
    ))

    expect(html).toContain('第一项')
    expect(html).toContain('标题')
    expect(html).toContain('第一行')
  })

  it('P0 控件输出静态标记，且带本库前缀', () => {
    const html = renderToString(() => (
      <div>
        <Button variant="primary">确定</Button>
        <InputField value="hello" placeholder="请输入" />
        <Checkbox checked label="同意" onChange={() => {}} />
        <Select
          value="public"
          options={[{ label: '公开', value: 'public' }]}
          onSelect={() => {}}
        />
        <NumberInput value={12} min={0} max={100} />
      </div>
    ))

    expect(html).toContain('确定')
    expect(html).toContain('ewcp-button')
    expect(html).toContain('hello')
    expect(html).toContain('同意')
    expect(html).toContain('公开')
    expect(html).toContain('ewcp-input-number')
    expect(html).toContain('value="12"')
    expect(html).not.toContain('class="ew-button')
  })

  it('面板类组件的面板内容进入预渲染输出，客户端才能接管同一节点', () => {
    const html = renderToString(() => (
      <div>
        <Collapse
          items={[{ key: 'a', label: '面板标题', children: <input value="collapse" /> }]}
          defaultActiveKeys={['a']}
        />
        <Tabs items={[{ key: 'a', label: '标签一', children: <input value="tab" /> }]} />
        <List dataSource={[]} empty={<span>空状态文案</span>} />
      </div>
    ))

    // 面板内容必须已在服务端 HTML 中：水合时才能接管同一节点，输入值也不会丢
    // The panel content has to exist in the server HTML so hydration can claim the same nodes
    expect(html).toContain('value="collapse"')
    expect(html).toContain('value="tab"')
    expect(html).toContain('class="ew-collapse__panel"')
    expect(html).toContain('role="tabpanel"')
    expect(html).toContain('空状态文案')
  })

  it('headless useStorage 在服务端回落初始值', () => {
    const html = renderToString(() => {
      const { value } = useStorage('ew-ssr-storage', 'fallback')
      return <span>{value()}</span>
    })

    expect(html).toContain('fallback')
  })
})