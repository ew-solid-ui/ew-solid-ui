import { createSignal } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@solidjs/testing-library'
import { Form, FormItem, createForm } from '../form'
import { Select } from './Select'

const OPTIONS = [
  { label: '公开', value: 'public' },
  { label: '登录可见', value: 'login' },
  { label: '归档', value: 'archived', disabled: true },
]

describe('Select', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
  })

  it('带 name 的 FormItem 内一次点击展开、一次点击选中', () => {
    const form = createForm<{ host: string }>({ initialValues: { host: '' } })
    const onSelect = vi.fn()
    render(() => (
      <Form form={form} layout="inline">
        <FormItem name="host" label="主机">
          <Select options={OPTIONS} onSelect={onSelect} />
        </FormItem>
      </Form>
    ))

    const trigger = screen.getByRole('combobox')
    fireEvent.click(trigger)
    expect(trigger.getAttribute('aria-expanded')).toBe('true')

    fireEvent.click(screen.getAllByRole('option')[1])
    expect(onSelect).toHaveBeenCalledWith('login')
    expect(form.values().host).toBe('login')
    expect(trigger.textContent).toContain('登录可见')
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
  })

  it('filterable 下选中选项后回填值而不是被清空', () => {
    const form = createForm<{ host: string }>({ initialValues: { host: '' } })
    const onSelect = vi.fn()
    render(() => (
      <Form form={form}>
        <FormItem name="host" label="主机">
          <Select options={OPTIONS} filterable onSelect={onSelect} />
        </FormItem>
      </Form>
    ))

    const input = screen.getByRole('combobox') as HTMLInputElement
    fireEvent.click(input)
    fireEvent.input(input, { target: { value: '登录' } })
    fireEvent.click(screen.getAllByRole('option')[0])

    expect(onSelect).toHaveBeenCalledWith('login')
    expect(form.values().host).toBe('login')
    expect(input.value).toBe('登录可见')
  })

  it('表单值变化不重建选项节点，避免按下与松开之间节点被替换', () => {
    const form = createForm<{ host: string }>({ initialValues: { host: '' } })
    render(() => (
      <Form form={form}>
        <FormItem name="host" label="主机">
          <Select options={OPTIONS} />
        </FormItem>
      </Form>
    ))

    fireEvent.click(screen.getByRole('combobox'))
    const before = screen.getAllByRole('option')[0]

    // 表单状态刷新（如失焦校验）会重跑同步 effect，选项节点必须保持同一批节点
    // Form state churn (e.g. blur validation) re-runs the sync effect; option nodes must stay the same
    form.setField('host', 'public')

    expect(screen.getAllByRole('option')[0]).toBe(before)
    expect(screen.getByRole('combobox').textContent).toContain('公开')
  })

  it('clearable 时点击清空会同步表单值与回调', () => {
    const form = createForm<{ host: string }>({ initialValues: { host: 'login' } })
    const onSelect = vi.fn()
    const { container } = render(() => (
      <Form form={form}>
        <FormItem name="host" label="主机">
          <Select options={OPTIONS} vendorOptions={{ clearable: true }} onSelect={onSelect} />
        </FormItem>
      </Form>
    ))

    const clear = container.querySelector('.ewcp-select__clear') as HTMLElement
    expect(clear).toBeTruthy()
    fireEvent.click(clear)

    expect(onSelect).toHaveBeenCalledWith('')
    expect(form.values().host).toBe('')
  })

  it('无选中值时展示占位文案', () => {
    render(() => (
      <Select value="" options={OPTIONS} placeholder="请选择可见范围" onSelect={() => {}} />
    ))
    expect(screen.getByText('请选择可见范围')).toBeTruthy()
    expect(screen.getByRole('combobox').getAttribute('aria-expanded')).toBe('false')
  })

  it('点击触发器展开选项，点击选项回调 onSelect 并回显文案', () => {
    const onSelect = vi.fn()
    const [value, setValue] = createSignal('public')
    render(() => (
      <Select
        value={value()}
        options={OPTIONS}
        onSelect={next => {
          setValue(next)
          onSelect(next)
        }}
      />
    ))
    fireEvent.click(screen.getByRole('combobox'))
    expect(screen.getByRole('combobox').getAttribute('aria-expanded')).toBe('true')

    const options = screen.getAllByRole('option')
    expect(options).toHaveLength(3)
    fireEvent.click(options[1])

    expect(onSelect).toHaveBeenCalledWith('login')
    expect(screen.getByRole('combobox').textContent).toContain('登录可见')
    expect(screen.getByRole('combobox').getAttribute('aria-expanded')).toBe('false')
  })

  it('受控 value 变化时同步展示文案', () => {
    const [value, setValue] = createSignal('public')
    render(() => <Select value={value()} options={OPTIONS} onSelect={setValue} />)
    expect(screen.getByRole('combobox').textContent).toContain('公开')
    setValue('login')
    expect(screen.getByRole('combobox').textContent).toContain('登录可见')
  })

  it('onChange 作为 onSelect 的别名同步触发', () => {
    const onSelect = vi.fn()
    const onChange = vi.fn()
    render(() => (
      <Select value="public" options={OPTIONS} onSelect={onSelect} onChange={onChange} />
    ))
    fireEvent.click(screen.getByRole('combobox'))
    fireEvent.click(screen.getAllByRole('option')[1])

    expect(onSelect).toHaveBeenCalledWith('login')
    expect(onChange).toHaveBeenCalledWith('login')
  })

  it('disabled 时触发器不可用且无法展开', () => {
    render(() => <Select value="public" options={OPTIONS} disabled onSelect={() => {}} />)
    const trigger = screen.getByRole('combobox') as HTMLButtonElement
    expect(trigger.disabled).toBe(true)
    fireEvent.click(trigger)
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
  })

  it('disabled 由 true 切回 false 后触发器恢复可用', async () => {
    const [disabled, setDisabled] = createSignal(true)
    render(() => <Select value="public" options={OPTIONS} disabled={disabled()} onSelect={() => {}} />)
    const trigger = screen.getByRole('combobox') as HTMLButtonElement
    expect(trigger.disabled).toBe(true)

    // 2.0.32 起 setDisabled(false) 用 removeAttr，不再残留 disabled="false"
    // Since 2.0.32 setDisabled(false) removes the attribute instead of leaving disabled="false"
    setDisabled(false)
    await vi.waitFor(() => expect(trigger.hasAttribute('disabled')).toBe(false))
    fireEvent.click(trigger)
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
  })

  it('filterable 时按关键词过滤，无匹配展示 locale 文案', () => {
    render(() => <Select value="" options={OPTIONS} filterable onSelect={() => {}} />)
    const input = screen.getByRole('combobox') as HTMLInputElement
    fireEvent.click(input)
    expect(screen.getAllByRole('option')).toHaveLength(3)

    fireEvent.input(input, { target: { value: '归档' } })
    expect(screen.getAllByRole('option')).toHaveLength(1)
    expect(screen.getByText('归档')).toBeTruthy()

    fireEvent.input(input, { target: { value: '不存在' } })
    expect(screen.queryAllByRole('option')).toHaveLength(0)
    expect(screen.getByText('无匹配选项')).toBeTruthy()
  })

  it('无选项时展示 emptyText，loading 时展示加载文案', () => {
    render(() => <Select value="" options={[]} emptyText="没有可选项" onSelect={() => {}} />)
    fireEvent.click(screen.getByRole('combobox'))
    expect(screen.getByText('没有可选项')).toBeTruthy()
  })

  it('loading 时展示 loadingText', () => {
    render(() => (
      <Select value="" options={OPTIONS} loading loadingText="正在加载选项" onSelect={() => {}} />
    ))
    fireEvent.click(screen.getByRole('combobox'))
    expect(screen.getByText('正在加载选项')).toBeTruthy()
  })

  it('id 透传到触发器按钮', () => {
    render(() => <Select id="visibility" value="public" options={OPTIONS} onSelect={() => {}} />)
    expect((screen.getByRole('combobox') as HTMLButtonElement).id).toBe('visibility')
  })

  it('默认把浮层挂到 body，撑出 overflow: hidden 的祖先也不会被裁', () => {
    const { container } = render(() => (
      <div class="probe-card" style={{ overflow: 'hidden' }}>
        <Select value="public" options={OPTIONS} onSelect={() => {}} />
      </div>
    ))

    fireEvent.click(screen.getByRole('combobox'))

    const dropdown = document.querySelector('.ewcp-select__dropdown') as HTMLElement
    expect(dropdown.parentElement).toBe(document.body)
    expect(dropdown.classList.contains('ewcp-select__dropdown--teleported')).toBe(true)
    expect(container.querySelector('.ewcp-select__dropdown')).toBeNull()
  })

  it('appendTo={false} 时保持就地定位', () => {
    const { container } = render(() => (
      <Select value="public" options={OPTIONS} appendTo={false} onSelect={() => {}} />
    ))

    fireEvent.click(screen.getByRole('combobox'))

    const dropdown = container.querySelector('.ewcp-select__dropdown') as HTMLElement
    expect(dropdown).toBeTruthy()
    expect(dropdown.classList.contains('ewcp-select__dropdown--teleported')).toBe(false)
  })

  it('appendTo 支持自定义容器', () => {
    const portal = document.createElement('div')
    portal.className = 'probe-portal'
    document.body.appendChild(portal)

    render(() => (
      <Select value="public" options={OPTIONS} appendTo={portal} onSelect={() => {}} />
    ))

    fireEvent.click(screen.getByRole('combobox'))

    const dropdown = portal.querySelector('.ewcp-select__dropdown') as HTMLElement
    expect(dropdown).toBeTruthy()
    expect(dropdown.classList.contains('ewcp-select__dropdown--teleported')).toBe(true)
  })

  it('切换 appendTo 容器会重新挂载浮层', () => {
    const first = document.createElement('div')
    const second = document.createElement('div')
    document.body.append(first, second)
    const [target, setTarget] = createSignal<HTMLElement>(first)

    render(() => <Select value="public" options={OPTIONS} appendTo={target()} onSelect={() => {}} />)

    fireEvent.click(screen.getByRole('combobox'))
    expect(first.querySelector('.ewcp-select__dropdown')).toBeTruthy()
    fireEvent.click(screen.getByRole('combobox'))
    expect(screen.getByRole('combobox').getAttribute('aria-expanded')).toBe('false')

    setTarget(second)
    fireEvent.click(screen.getByRole('combobox'))

    expect(second.querySelector('.ewcp-select__dropdown')).toBeTruthy()
    expect(first.querySelector('.ewcp-select__dropdown')).toBeNull()
  })

  it('就地定位时把下方可用高度写到 --ew-dropup-max-height，关闭时清除', () => {
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      frames.push(callback)
      return frames.length
    })

    const { container } = render(() => (
      <Select value="public" options={OPTIONS} appendTo={false} onSelect={() => {}} />
    ))
    // happy-dom 没有布局，触发器矩形直接打桩 / happy-dom has no layout, so stub the trigger rect
    const trigger = screen.getByRole('combobox') as HTMLButtonElement
    trigger.getBoundingClientRect = () =>
      ({
        top: 60,
        bottom: 100,
        left: 0,
        right: 240,
        width: 240,
        height: 40,
        x: 0,
        y: 60,
        toJSON: () => ({}),
      }) as DOMRect

    fireEvent.click(trigger)
    frames.forEach(callback => callback(0))

    const root = container.querySelector('.ewcp-select') as HTMLElement
    const viewport = document.documentElement.clientHeight || window.innerHeight
    expect(root.style.getPropertyValue('--ew-dropup-max-height')).toBe(`${viewport - 104}px`)

    fireEvent.click(trigger)
    expect(root.style.getPropertyValue('--ew-dropup-max-height')).toBe('')
  })

  it('就地定位时下方空间不足会向上展开，按上方空间限制高度', () => {
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      frames.push(callback)
      return frames.length
    })

    const { container } = render(() => (
      <Select value="public" options={OPTIONS} appendTo={false} onSelect={() => {}} />
    ))
    const trigger = screen.getByRole('combobox') as HTMLButtonElement
    const viewport = document.documentElement.clientHeight || window.innerHeight
    const anchorTop = viewport - 68
    let rect = {
      top: anchorTop,
      bottom: viewport - 28,
      left: 0,
      right: 240,
      width: 240,
      height: 40,
      x: 0,
      y: anchorTop,
      toJSON: () => ({}),
    }
    trigger.getBoundingClientRect = () => rect as DOMRect

    fireEvent.click(trigger)
    frames.forEach(callback => callback(0))

    const root = container.querySelector('.ewcp-select') as HTMLElement
    expect(root.classList.contains('ewcp-select--dropup')).toBe(true)
    expect(root.style.getPropertyValue('--ew-dropup-max-height')).toBe(`${anchorTop - 4}px`)

    // 页面滚动后重新测量，朝下时移除 dropup / Re-measure on scroll and drop the dropup state when there is room below
    rect = { ...rect, top: 60, bottom: 100, y: 60 }
    window.dispatchEvent(new Event('scroll'))
    expect(root.classList.contains('ewcp-select--dropup')).toBe(false)
    expect(root.style.getPropertyValue('--ew-dropup-max-height')).toBe(`${viewport - 104}px`)
  })
})
