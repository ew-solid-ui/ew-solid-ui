import { createSignal } from 'solid-js'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { Button } from './Button'

describe('Button', () => {
  it('渲染 children 文案', () => {
    const { getByText } = render(() => <Button>Save</Button>)
    expect(getByText('Save')).toBeTruthy()
  })

  it('点击时触发 onClick', () => {
    const onClick = vi.fn()
    const { getByRole } = render(() => <Button onClick={onClick}>Go</Button>)
    fireEvent.click(getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('disabled 时不触发点击', () => {
    const onClick = vi.fn()
    const { getByRole } = render(() => (
      <Button disabled onClick={onClick}>
        Disabled
      </Button>
    ))
    fireEvent.click(getByRole('button'))
    expect(onClick).not.toHaveBeenCalled()
  })

  it('传 href 时渲染为链接并可点击', () => {
    const onClick = vi.fn()
    const { getByRole } = render(() => (
      <Button href="/docs" onClick={onClick}>
        Docs
      </Button>
    ))
    const link = getByRole('link')
    expect(link.getAttribute('href')).toBe('/docs')
    fireEvent.click(link)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('plain 的 style 落原生元素，非 plain 落宿主 span', () => {
    const plain = render(() => (
      <Button variant="plain" style={{ '--cell-size': '40px' }}>
        Cell
      </Button>
    ))
    expect(plain.getByRole('button').style.getPropertyValue('--cell-size')).toBe('40px')
    plain.unmount()

    const host = render(() => <Button style={{ '--cell-size': '40px' }}>Cell</Button>)
    const hostEl = host.container.querySelector('.ew-btn-host') as HTMLElement
    expect(hostEl.style.getPropertyValue('--cell-size')).toBe('40px')
  })

  it('plain 下 ref 指向原生按钮，并可接收指针与滚轮事件', () => {
    const onPointerDown = vi.fn()
    const onWheel = vi.fn()
    let element: HTMLButtonElement | HTMLAnchorElement | undefined
    const { getByRole } = render(() => (
      <Button
        variant="plain"
        ref={el => {
          element = el
        }}
        onPointerDown={onPointerDown}
        onWheel={onWheel}
      >
        Knob
      </Button>
    ))

    const button = getByRole('button')
    expect(element).toBe(button)
    fireEvent.pointerDown(button)
    fireEvent.wheel(button)
    expect(onPointerDown).toHaveBeenCalledTimes(1)
    expect(onWheel).toHaveBeenCalledTimes(1)
  })

  it('非 plain 下 ref 指向内部按钮，事件同样可用', () => {
    const onPointerUp = vi.fn()
    let element: HTMLButtonElement | HTMLAnchorElement | undefined
    const { getByRole } = render(() => (
      <Button
        ref={el => {
          element = el
        }}
        onPointerUp={onPointerUp}
      >
        Emoji
      </Button>
    ))

    const button = getByRole('button')
    expect(element).toBe(button)
    fireEvent.pointerUp(button)
    expect(onPointerUp).toHaveBeenCalledTimes(1)
  })

  it('透传 aria-label 作为可访问名称', () => {
    const { getByRole } = render(() => <Button aria-label="关闭弹窗">×</Button>)
    expect(getByRole('button', { name: '关闭弹窗' })).toBeTruthy()
  })

  it('children 为纯文本时也会跟随 signal 更新', () => {
    const [label, setLabel] = createSignal('初始')
    const { getByRole } = render(() => (
      <Button onClick={() => setLabel('更新后')}>{label()}</Button>
    ))
    fireEvent.click(getByRole('button'))
    expect(getByRole('button').textContent).toContain('更新后')
  })

  it('class 变化时同步到根节点，并保留原有变体类名', async () => {    const [active, setActive] = createSignal(false)
    const { getByRole } = render(() => (
      <Button variant="ghost" class={`nav-link${active() ? ' is-active' : ''}`}>
        Nav
      </Button>
    ))
    const button = getByRole('button')

    expect(button.classList.contains('nav-link')).toBe(true)
    expect(button.classList.contains('is-active')).toBe(false)
    expect(button.classList.contains('ewcp-button--ghost')).toBe(true)

    setActive(true)
    await Promise.resolve()
    expect(button.classList.contains('is-active')).toBe(true)
    expect(button.classList.contains('ewcp-button--ghost')).toBe(true)

    setActive(false)
    await Promise.resolve()
    expect(button.classList.contains('is-active')).toBe(false)
    expect(button.classList.contains('nav-link')).toBe(true)
  })

  it('classList 支持响应式增删类名', async () => {
    const [active, setActive] = createSignal(false)
    const { getByRole } = render(() => (
      <Button variant="ghost" class="nav-link" classList={{ 'is-active': active() }}>
        Nav
      </Button>
    ))
    const button = getByRole('button')

    expect(button.classList.contains('nav-link')).toBe(true)
    expect(button.classList.contains('is-active')).toBe(false)

    setActive(true)
    await Promise.resolve()
    expect(button.classList.contains('is-active')).toBe(true)

    setActive(false)
    await Promise.resolve()
    expect(button.classList.contains('is-active')).toBe(false)
  })

  it('plain 变体的 classList 直接落原生元素', () => {
    const { getByRole } = render(() => (
      <Button variant="plain" classList={{ cell: true, hidden: false }}>
        Cell
      </Button>
    ))
    const button = getByRole('button')

    expect(button.classList.contains('cell')).toBe(true)
    expect(button.classList.contains('hidden')).toBe(false)
  })

  it('透传 mousedown 与 mouseenter 事件', () => {
    const onMouseDown = vi.fn()
    const onMouseEnter = vi.fn()
    const { getByRole } = render(() => (
      <Button onMouseDown={onMouseDown} onMouseEnter={onMouseEnter}>
        Hover
      </Button>
    ))
    const button = getByRole('button')
    fireEvent.mouseDown(button)
    fireEvent.mouseEnter(button)
    expect(onMouseDown).toHaveBeenCalledTimes(1)
    expect(onMouseEnter).toHaveBeenCalledTimes(1)
  })

  it('variant="text" 渲染无外观的文本按钮', () => {
    const { getByRole } = render(() => <Button variant="text">Text</Button>)
    expect(getByRole('button').classList.contains('ewcp-button--text')).toBe(true)
  })

  it('contentClass 作用于非 plain 的内容包裹层', () => {
    const { container } = render(() => <Button contentClass="cta-content">保存</Button>)
    const content = container.querySelector('.ew-btn__content')

    expect(content?.classList.contains('cta-content')).toBe(true)
  })

  it('variant="plain" 直出原生 button，不引入宿主与内容包裹层', () => {
    const onClick = vi.fn()
    const { getByRole, container } = render(() => (
      <Button variant="plain" class="custom-cell" onClick={onClick}>
        Cell
      </Button>
    ))
    const button = getByRole('button', { name: 'Cell' }) as HTMLButtonElement

    expect(button.classList.contains('ew-btn-plain')).toBe(true)
    expect(button.classList.contains('custom-cell')).toBe(true)
    expect(button.getAttribute('type')).toBe('button')
    expect(container.querySelector('.ew-btn-host')).toBeNull()
    expect(container.querySelector('.ew-btn__content')).toBeNull()

    fireEvent.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('variant="plain" 保留禁用、aria 与图标语义', () => {
    const onClick = vi.fn()
    const { getByRole } = render(() => (
      <Button variant="plain" disabled aria-label="关闭" onClick={onClick}>
        ×
      </Button>
    ))
    const button = getByRole('button', { name: '关闭' }) as HTMLButtonElement

    expect(button.disabled).toBe(true)
    fireEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('variant="plain" 传 href 时直出原生链接', () => {
    const { getByRole, container } = render(() => (
      <Button variant="plain" href="/plain" target="_blank">
        Plain link
      </Button>
    ))
    const link = getByRole('link', { name: 'Plain link' })

    expect(link.getAttribute('href')).toBe('/plain')
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.classList.contains('ew-btn-plain')).toBe(true)
    expect(container.querySelector('.ew-btn-host')).toBeNull()
  })

  it('shape="circle" 与 iconOnly 输出形状类名', () => {
    const { getByRole } = render(() => (
      <Button shape="circle" iconOnly aria-label="开始">
        ▶
      </Button>
    ))
    const button = getByRole('button', { name: '开始' })

    expect(button.classList.contains('ew-btn--circle')).toBe(true)
    expect(button.classList.contains('ew-btn--icon')).toBe(true)
  })

  it('plain 与 circle 组合时补上尺寸类', () => {
    const { getByRole } = render(() => (
      <Button variant="plain" shape="circle" size="lg" aria-label="关闭">
        ×
      </Button>
    ))
    const button = getByRole('button', { name: '关闭' })

    expect(button.classList.contains('ew-btn-plain')).toBe(true)
    expect(button.classList.contains('ew-btn--circle')).toBe(true)
    expect(button.classList.contains('ew-btn--lg')).toBe(true)
  })

  it('iconOnly 缺少 aria-label 时在开发期给出提示', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    render(() => <Button iconOnly>·</Button>)
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('aria-label'))

    warn.mockClear()
    render(() => (
      <Button iconOnly aria-label="更多">
        ·</Button>
    ))
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })

  it('loading 时渲染加载图标、标记 aria-busy 并拦截点击', () => {
    const onClick = vi.fn()
    const { container, getByRole } = render(() => (
      <Button loading onClick={onClick}>
        提交
      </Button>
    ))
    const button = getByRole('button')

    expect(button.getAttribute('aria-busy')).toBe('true')
    // 2.0.31 起 loading 由 vendor 写入 ewcp-button--loading / Since 2.0.31 the vendor writes ewcp-button--loading
    expect(button.classList.contains('ewcp-button--loading')).toBe(true)
    expect(container.querySelector('.ew-btn__loading')).toBeTruthy()
    // loading 不写 disabled，避免按钮掉进禁用态灰色 / loading does not set disabled, so the variant colors survive
    expect(button).toHaveProperty('disabled', false)

    fireEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('loading 可响应式切换，恢复后重新可点击', async () => {
    const [loading, setLoading] = createSignal(true)
    const onClick = vi.fn()
    const { container, getByRole } = render(() => (
      <Button loading={loading()} onClick={onClick}>
        保存
      </Button>
    ))
    const button = getByRole('button')
    expect(button.classList.contains('ew-btn--loading')).toBe(true)

    setLoading(false)
    await Promise.resolve()
    expect(button.classList.contains('ew-btn--loading')).toBe(false)
    expect(container.querySelector('.ew-btn__loading')).toBeNull()
    expect(button.getAttribute('aria-busy')).toBeNull()

    fireEvent.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('plain 变体的 loading 同样拦截点击并标记 aria-busy', () => {
    const onClick = vi.fn()
    const { getByRole } = render(() => (
      <Button variant="plain" loading onClick={onClick}>
        Cell
      </Button>
    ))
    const button = getByRole('button')

    expect(button.getAttribute('aria-busy')).toBe('true')
    expect(button.classList.contains('ew-btn--loading')).toBe(true)
    fireEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('hostClass 落宿主 span，class 仍落内层按钮', () => {
    const { container } = render(() => (
      <Button hostClass="host-layout" class="inner-cta">
        保存
      </Button>
    ))
    const host = container.querySelector('.ew-btn-host') as HTMLElement
    const button = container.querySelector('.ewcp-button') as HTMLElement

    expect(host.classList.contains('host-layout')).toBe(true)
    expect(button.classList.contains('inner-cta')).toBe(true)
    expect(button.classList.contains('host-layout')).toBe(false)
  })
})
