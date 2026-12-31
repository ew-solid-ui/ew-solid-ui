import type { ComponentProps } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import { DatePicker as RawDatePicker, TimePicker as RawTimePicker } from './DatePicker'
import { formatDate } from '../../utils/date'

// 既有用例都在验证面板内容与交互，统一关掉 portal 让面板留在渲染容器内，
// 否则每个断言都要跑到 document 里查；portal 行为由文件末尾的专项用例覆盖。
// Existing cases assert panel content and interactions, so portal is off to keep the panel inside
// the render container; portal behaviour has dedicated cases at the end of this file.
const DatePicker = (props: ComponentProps<typeof RawDatePicker>) => (
  <RawDatePicker {...props} appendTo={false} />
)
const TimePicker = (props: ComponentProps<typeof RawTimePicker>) => (
  <RawTimePicker {...props} appendTo={false} />
)

const today = () => formatDate(new Date())

describe('DatePicker', () => {
  it('无值时展示占位文案', () => {
    const { getByRole, getByText } = render(() => (
      <DatePicker value="" placeholder="请选择日期" onSelect={() => {}} />
    ))
    expect(getByText('请选择日期')).toBeTruthy()
    expect(getByRole('button', { name: /请选择日期/ }).getAttribute('aria-expanded')).toBe('false')
  })

  it('点击触发器展开面板，再次点击收起', () => {
    const { getByRole, getByText, queryByText } = render(() => (
      <DatePicker value="2026-11-15" onSelect={() => {}} />
    ))
    fireEvent.click(getByRole('button', { name: /2026-11-15/ }))
    expect(getByText('2026年')).toBeTruthy()
    expect(getByRole('button', { name: /2026-11-15/ }).getAttribute('aria-expanded')).toBe('true')
    fireEvent.click(getByRole('button', { name: /2026-11-15/ }))
    expect(queryByText('2026年')).toBeNull()
  })

  it('选择日期后回调 YYYY-MM-DD', () => {
    const onSelect = vi.fn()
    const { getByRole } = render(() => <DatePicker value="2026-11-15" onSelect={onSelect} />)
    fireEvent.click(getByRole('button', { name: /2026-11-15/ }))
    fireEvent.click(getByRole('button', { name: '20' }))
    expect(onSelect).toHaveBeenCalledWith('2026-11-20')
  })

  it('onChange 作为 onSelect 的别名同步触发', () => {
    const onSelect = vi.fn()
    const onChange = vi.fn()
    const { getByRole } = render(() => (
      <DatePicker value="2026-11-15" onSelect={onSelect} onChange={onChange} />
    ))
    fireEvent.click(getByRole('button', { name: /2026-11-15/ }))
    fireEvent.click(getByRole('button', { name: '20' }))

    expect(onSelect).toHaveBeenCalledWith('2026-11-20')
    expect(onChange).toHaveBeenCalledWith('2026-11-20')
  })

  it('点击“今天”回调当天日期', () => {
    const onSelect = vi.fn()
    const { getByRole } = render(() => (
      <DatePicker value="" placeholder="请选择日期" onSelect={onSelect} />
    ))
    fireEvent.click(getByRole('button', { name: /请选择日期/ }))
    fireEvent.click(getByRole('button', { name: '今天' }))
    expect(onSelect).toHaveBeenCalledWith(today())
  })

  it('minDate 之前的日期被禁用', () => {
    const { getByRole, container } = render(() => (
      <DatePicker value="2026-11-15" minDate="2026-11-10" onSelect={() => {}} />
    ))
    fireEvent.click(getByRole('button', { name: /2026-11-15/ }))
    const cells = [...container.querySelectorAll('.ew-date-picker__cell')] as HTMLButtonElement[]
    expect(cells.length).toBe(42)
    expect(cells.filter(cell => cell.disabled).length).toBeGreaterThan(0)
    expect((getByRole('button', { name: '20' }) as HTMLButtonElement).disabled).toBe(false)
  })

  it('id 透传到触发器按钮', () => {
    const { getByRole } = render(() => (
      <DatePicker id="publish-date" value="2026-11-15" onSelect={() => {}} />
    ))
    expect((getByRole('button', { name: /2026-11-15/ }) as HTMLButtonElement).id).toBe('publish-date')
  })

  it('TimePicker 的 id 透传到触发器按钮', () => {
    const { getByRole } = render(() => (
      <TimePicker id="publish-time" value="08:30" onSelect={() => {}} />
    ))
    expect((getByRole('button', { name: /08:30/ }) as HTMLButtonElement).id).toBe('publish-time')
  })
})

describe('面板挂载', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('默认挂到 body，撑出 overflow: hidden 的祖先也不会被裁', () => {
    render(() => (
      <div style={{ overflow: 'hidden' }}>
        <RawDatePicker value="" onSelect={() => {}} />
      </div>
    ))
    fireEvent.click(document.querySelector('[aria-haspopup="dialog"]') as HTMLElement)

    const panel = document.querySelector('.ew-date-picker__panel') as HTMLElement
    expect(panel.parentElement).toBe(document.body)
    expect(panel.classList.contains('ew-date-picker__panel--teleported')).toBe(true)
  })

  it('appendTo={false} 时保持就地定位', () => {
    const { container } = render(() => (
      <RawDatePicker value="" onSelect={() => {}} appendTo={false} />
    ))
    fireEvent.click(document.querySelector('[aria-haspopup="dialog"]') as HTMLElement)

    const panel = container.querySelector('.ew-date-picker__panel') as HTMLElement
    expect(panel).toBeTruthy()
    expect(panel.classList.contains('ew-date-picker__panel--teleported')).toBe(false)
  })

  it('TimePicker 默认也挂到 body', () => {
    render(() => <RawTimePicker value="" onSelect={() => {}} />)
    fireEvent.click(document.querySelector('[aria-haspopup="dialog"]') as HTMLElement)

    const panel = document.querySelector('.ew-time-picker__panel') as HTMLElement
    expect(panel.parentElement).toBe(document.body)
    expect(panel.classList.contains('ew-time-picker__panel--teleported')).toBe(true)
  })
})
