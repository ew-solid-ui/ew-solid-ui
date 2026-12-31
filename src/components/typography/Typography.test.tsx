import { fireEvent, render, waitFor } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { Link, Paragraph, Text, Title, Typography } from './Typography'

describe('Typography', () => {
  it('Text 渲染文本内容并支持装饰属性', () => {
    const { getByText } = render(() => (
      <Text strong italic underline>
        一段正文
      </Text>
    ))
    const node = getByText('一段正文')
    expect(node.tagName).toBe('SPAN')
  })

  it('Text 支持前置图标：装饰图标 aria-hidden，文案单独包一层以便省略', () => {
    const { container, getByText } = render(() => (
      <Text icon={<span class="probe-icon">★</span>} ellipsis>
        一段带图标的正文
      </Text>
    ))

    const host = container.firstElementChild as HTMLElement
    expect(host.classList.contains('ew-typography--with-icon')).toBe(true)
    expect(host.querySelector('.ew-typography__icon')?.getAttribute('aria-hidden')).toBe('true')
    expect(host.querySelector('.ew-typography__label')?.textContent).toBe('一段带图标的正文')
    expect(getByText('一段带图标的正文')).toBeTruthy()
  })

  it('没有 icon 时不额外包 label，DOM 与之前一致', () => {
    const { container } = render(() => <Text>纯文本</Text>)

    const host = container.firstElementChild as HTMLElement
    expect(host.classList.contains('ew-typography--with-icon')).toBe(false)
    expect(container.querySelector('.ew-typography__label')).toBeNull()
    expect(host.textContent).toBe('纯文本')
  })

  it('Title 与 Paragraph 同样支持 icon', () => {
    const { container } = render(() => (
      <>
        <Title level={2} icon={<span class="probe-icon">★</span>}>
          带图标的标题
        </Title>
        <Paragraph icon={<span class="probe-icon">◆</span>}>带图标的段落</Paragraph>
      </>
    ))

    const [title, paragraph] = Array.from(container.children) as HTMLElement[]
    expect(title.classList.contains('ew-typography--with-icon')).toBe(true)
    expect(title.querySelector('.ew-typography__label')?.textContent).toBe('带图标的标题')
    expect(paragraph.classList.contains('ew-typography--with-icon')).toBe(true)
    expect(paragraph.querySelector('.ew-typography__label')?.textContent).toBe('带图标的段落')
  })

  it('id 与 data-* 透传到 Typography 根元素', () => {
    const { container } = render(() => (
      <Text id="lab-title" data-role="title">
        标题
      </Text>
    ))
    const node = container.firstElementChild as HTMLElement

    expect(node.id).toBe('lab-title')
    expect(node.getAttribute('data-role')).toBe('title')
  })

  it('原生属性透传：style / aria-hidden / onClick', () => {
    const onClick = vi.fn()
    const { getByText } = render(() => (
      <Text style={{ 'margin-right': '8px' }} aria-hidden="true" onClick={onClick}>
        ▶
      </Text>
    ))
    const node = getByText('▶') as HTMLElement

    expect(node.getAttribute('aria-hidden')).toBe('true')
    expect(node.style.marginRight).toBe('8px')

    fireEvent.click(node)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('as 可切换渲染标签', () => {
    const block = render(() => <Text as="div">块级文案</Text>)
    expect((block.container.firstElementChild as HTMLElement).tagName).toBe('DIV')

    const heading = render(() => (
      <Title level={2} as="span">
        行内标题
      </Title>
    ))
    expect((heading.container.firstElementChild as HTMLElement).tagName).toBe('SPAN')
  })

  it('inherit 时颜色、字号、字族与行高全部继承父级', () => {
    const { getByText } = render(() => <Title inherit>继承标题</Title>)
    const node = getByText('继承标题') as HTMLElement

    expect(node.style.color).toBe('inherit')
    expect(node.style.fontSize).toBe('inherit')
    expect(node.style.fontFamily).toBe('inherit')
    expect(node.style.lineHeight).toBe('inherit')
  })

  it('未传 inherit 时不写内联颜色，保持主题默认', () => {
    const { getByText } = render(() => <Text>默认文案</Text>)
    const node = getByText('默认文案') as HTMLElement

    expect(node.style.color).toBe('')
    expect(node.style.fontSize).toBe('')
  })

  it('classList 支持两态类名切换', () => {
    const [active, setActive] = createSignal(true)
    const { getByText } = render(() => (
      <Text classList={{ 'is-active': active(), 'is-idle': !active() }}>
        状态文案
      </Text>
    ))
    const node = getByText('状态文案') as HTMLElement

    expect(node.classList.contains('is-active')).toBe(true)
    expect(node.classList.contains('is-idle')).toBe(false)

    setActive(false)
    expect(node.classList.contains('is-active')).toBe(false)
    expect(node.classList.contains('is-idle')).toBe(true)
  })

  it('Title 按 level 渲染对应标题标签', () => {
    const { getByRole } = render(() => <Title level={3}>章节标题</Title>)
    const heading = getByRole('heading', { level: 3 })
    expect(heading.textContent).toBe('章节标题')
  })

  it('Paragraph 渲染为 p 标签', () => {
    const { container } = render(() => <Paragraph>段落内容</Paragraph>)
    const p = container.querySelector('p')
    expect(p?.textContent).toContain('段落内容')
  })

  it('Link 有 href 时渲染为链接并可点击', () => {
    const onClick = vi.fn()
    const { getByText } = render(() => (
      <Link href="/docs" onClick={onClick}>
        查看文档
      </Link>
    ))
    const anchor = getByText('查看文档').closest('a') as HTMLAnchorElement
    expect(anchor).toBeTruthy()
    expect(anchor.getAttribute('href')).toBe('/docs')
    fireEvent.click(anchor)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('bare 时直出原生链接，不带 Button 外观类', () => {
    const { container, getByText } = render(() => (
      <Link bare href="/work/1" class="day">
        <span>作品卡片</span>
      </Link>
    ))
    const anchor = container.querySelector('a') as HTMLAnchorElement
    expect(anchor).toBeTruthy()
    expect(anchor.className).toContain('ew-typography--link-bare')
    expect(anchor.classList.contains('ew-typography')).toBe(false)
    expect(anchor.classList.contains('ew-typography--link')).toBe(false)
    expect(anchor.classList.contains('ewcp-button')).toBe(false)
    expect(anchor.getAttribute('href')).toBe('/work/1')
    expect(getByText('作品卡片')).toBeTruthy()
  })

  it('copyable 时渲染复制按钮，点击后提示已复制', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })
    const { getByRole } = render(() => <Text copyable>复制这段文字</Text>)
    fireEvent.click(getByRole('button', { name: '复制文本' }))
    await waitFor(() => expect(writeText).toHaveBeenCalledWith('复制这段文字'))
    await waitFor(() => expect(getByRole('button', { name: '已复制' })).toBeTruthy())
  })

  it('命名空间方式导出 Text / Title / Paragraph / Link', () => {
    expect(Typography.Text).toBe(Text)
    expect(Typography.Title).toBe(Title)
    expect(Typography.Paragraph).toBe(Paragraph)
    expect(Typography.Link).toBe(Link)
  })

  it('Text 与 Paragraph 的 size 输出对应字号类名', () => {
    const text = render(() => <Text size="sm">小字</Text>)
    expect(
      (text.getByText('小字') as HTMLElement).classList.contains('ew-typography--size-sm'),
    ).toBe(true)

    const paragraph = render(() => <Paragraph size="lg">大字段落</Paragraph>)
    expect(
      (paragraph.container.querySelector('p') as HTMLElement).classList.contains(
        'ew-typography--size-lg',
      ),
    ).toBe(true)
  })

  it('ellipsis 开启 tooltip 才包 Tooltip 宿主', () => {
    const withTip = render(() => <Text ellipsis={{ tooltip: true }}>很长很长的文案</Text>)
    const host = withTip.container.firstElementChild as HTMLElement
    expect(host.classList.contains('ew-tooltip')).toBe(true)
    expect(host.querySelector('.ew-typography')?.textContent).toBe('很长很长的文案')

    const withoutTip = render(() => <Text ellipsis>很长很长的文案</Text>)
    expect(
      (withoutTip.container.firstElementChild as HTMLElement).classList.contains('ew-tooltip'),
    ).toBe(false)
  })

  it('多行省略的 Tooltip 宿主改成块级，避免 line-clamp 宽度被压扁', () => {
    const { container } = render(() => (
      <Text ellipsis={{ rows: 2, tooltip: true }}>多行文案</Text>
    ))
    const host = container.firstElementChild as HTMLElement

    expect(host.classList.contains('ew-tooltip')).toBe(true)
    expect(host.style.display).toBe('block')
  })

  it('单行 Paragraph 的 Tooltip 宿主也保持块级，并接管段落间距', () => {
    const { container } = render(() => (
      <Paragraph ellipsis={{ tooltip: true }}>单行段落</Paragraph>
    ))
    const host = container.firstElementChild as HTMLElement

    // 段落本身是 p，宿主不能退化成 inline-flex；间距挪到宿主上，:last-child 才不会失效
    // A paragraph is block by nature, so the host must not fall back to inline-flex; spacing
    // moves onto the host so :last-child keeps working.
    expect(host.style.display).toBe('block')
    expect(host.classList.contains('ew-typography__tooltip-host')).toBe(true)
  })
})
