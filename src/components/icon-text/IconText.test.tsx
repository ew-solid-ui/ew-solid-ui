import { describe, expect, it } from 'vitest'
import { render } from '@solidjs/testing-library'
import { IconText } from './IconText'

describe('IconText', () => {
  it('渲染图标与文字，图标对读屏隐藏', () => {
    const { container } = render(() => (
      <IconText icon={<span class="probe-icon">★</span>}>已通过</IconText>
    ))
    const root = container.firstElementChild as HTMLElement
    const icon = root.querySelector('.ew-icon-text__icon') as HTMLElement

    expect(root.tagName).toBe('SPAN')
    expect(icon.getAttribute('aria-hidden')).toBe('true')
    expect(icon.querySelector('.probe-icon')).toBeTruthy()
    expect(root.querySelector('.ew-icon-text__label')?.textContent).toBe('已通过')
  })

  it('as 换渲染标签，size 输出字号类名，gap 写入 CSS 变量', () => {
    const { container } = render(() => (
      <IconText as="div" size="lg" gap={10} icon={<span>★</span>} class="probe">
        大号
      </IconText>
    ))
    const root = container.firstElementChild as HTMLElement

    expect(root.tagName).toBe('DIV')
    expect(root.classList.contains('ew-icon-text--lg')).toBe(true)
    expect(root.classList.contains('probe')).toBe(true)
    expect(root.style.getPropertyValue('--ew-icon-text-gap')).toBe('10px')
  })

  it('默认 md 不额外输出尺寸类名', () => {
    const { container } = render(() => <IconText icon={<span>★</span>}>默认</IconText>)
    const root = container.firstElementChild as HTMLElement

    expect(root.classList.contains('ew-icon-text--md')).toBe(false)
  })

  it('ellipsis 把截断落到 label 上，多行写入行数变量', () => {
    const single = render(() => (
      <IconText icon={<span>★</span>} ellipsis>
        长文案
      </IconText>
    ))
    const singleRoot = single.container.firstElementChild as HTMLElement
    expect(singleRoot.classList.contains('ew-icon-text--ellipsis')).toBe(true)

    const multi = render(() => (
      <IconText icon={<span>★</span>} ellipsis={{ rows: 3 }}>
        长文案
      </IconText>
    ))
    const multiRoot = multi.container.firstElementChild as HTMLElement
    expect(multiRoot.classList.contains('ew-icon-text--ellipsis-multi')).toBe(true)
    expect(multiRoot.style.getPropertyValue('--ew-icon-text-rows')).toBe('3')
  })

  it('ellipsis 开启 tooltip 才包 Tooltip 宿主', () => {
    const withTip = render(() => (
      <IconText icon={<span>★</span>} ellipsis={{ tooltip: true }}>
        长文案
      </IconText>
    ))
    const host = withTip.container.firstElementChild as HTMLElement
    expect(host.classList.contains('ew-tooltip')).toBe(true)
    expect(host.querySelector('.ew-icon-text')?.textContent).toBe('★长文案')

    const withoutTip = render(() => (
      <IconText icon={<span>★</span>} ellipsis>
        长文案
      </IconText>
    ))
    expect(
      (withoutTip.container.firstElementChild as HTMLElement).classList.contains('ew-tooltip'),
    ).toBe(false)
  })

  it('trailing 与 dot 渲染为不参与收缩的装饰元素', () => {
    const { container } = render(() => (
      <IconText icon={<span>★</span>} trailing={<span class="probe-tail">›</span>} dot="ok">
        已同步
      </IconText>
    ))
    const root = container.firstElementChild as HTMLElement

    const trailing = root.querySelector('.ew-icon-text__trailing') as HTMLElement
    // 徽标类内容保留在无障碍树里 / Badge-like content stays in the accessibility tree
    expect(trailing.getAttribute('aria-hidden')).toBe(null)
    const dot = root.querySelector('.ew-icon-text__dot') as HTMLElement
    expect(dot.classList.contains('ew-icon-text__dot--ok')).toBe(true)
    expect(dot.getAttribute('aria-hidden')).toBe('true')
  })

  it('description 变成主行 + 说明两行结构', () => {
    const { container } = render(() => (
      <IconText icon={<span>★</span>} description="2 分钟前更新">
        已通过
      </IconText>
    ))
    const root = container.firstElementChild as HTMLElement

    expect(root.classList.contains('ew-icon-text--stacked')).toBe(true)
    expect(root.querySelector('.ew-icon-text__row .ew-icon-text__label')?.textContent).toBe('已通过')
    expect(root.querySelector('.ew-icon-text__desc')?.textContent).toBe('2 分钟前更新')
  })
})