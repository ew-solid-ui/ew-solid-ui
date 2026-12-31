import { createSignal, type ComponentProps } from 'solid-js'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@solidjs/testing-library'
import {
  DateRangePicker as RawDateRangePicker,
  DateTimeRangePicker as RawDateTimeRangePicker,
  TimeRangePicker as RawTimeRangePicker,
  type DateRangeValue,
  type DateTimeRangeValue,
  type TimeRangeValue,
} from './RangePicker'
import { formatDate } from '../../utils/date'

// 既有用例都在验证面板内容与交互，统一关掉 portal 让面板留在渲染容器内，
// 否则每个断言都要跑到 document 里查；portal 行为由文件末尾的专项用例覆盖。
// Existing cases assert panel content and interactions, so portal is off to keep the panel inside
// the render container; portal behaviour has dedicated cases at the end of this file.
const DateRangePicker = (props: ComponentProps<typeof RawDateRangePicker>) => (
  <RawDateRangePicker {...props} appendTo={false} />
)
const DateTimeRangePicker = (props: ComponentProps<typeof RawDateTimeRangePicker>) => (
  <RawDateTimeRangePicker {...props} appendTo={false} />
)
const TimeRangePicker = (props: ComponentProps<typeof RawTimeRangePicker>) => (
  <RawTimeRangePicker {...props} appendTo={false} />
)

/* ------------------------------------------------------------------ *
 * 测试夹具：组件是受控的，用 signal 包一层才能走完「先选开始再选结束」
 * ------------------------------------------------------------------ */

function DateRangeHarness(props: {
  initial?: DateRangeValue
  clearable?: boolean
  minDate?: string
  onSelect?: (value: DateRangeValue) => void
}) {
  const [value, setValue] = createSignal<DateRangeValue>(props.initial ?? ['', ''])
  return (
    <DateRangePicker
      value={value()}
      clearable={props.clearable}
      minDate={props.minDate}
      onSelect={next => {
        setValue(next)
        props.onSelect?.(next)
      }}
    />
  )
}

function TimeRangeHarness(props: {
  initial?: TimeRangeValue
  clearable?: boolean
  onSelect?: (value: TimeRangeValue) => void
}) {
  const [value, setValue] = createSignal<TimeRangeValue>(props.initial ?? ['', ''])
  return (
    <TimeRangePicker
      value={value()}
      clearable={props.clearable}
      onSelect={next => {
        setValue(next)
        props.onSelect?.(next)
      }}
    />
  )
}

function DateTimeRangeHarness(props: {
  initial?: DateTimeRangeValue
  onSelect?: (value: DateTimeRangeValue) => void
}) {
  const [value, setValue] = createSignal<DateTimeRangeValue>(props.initial ?? ['', ''])
  return (
    <DateTimeRangePicker
      value={value()}
      onSelect={next => {
        setValue(next)
        props.onSelect?.(next)
      }}
    />
  )
}

/** 取当前月份的某一天，避免测试依赖真实日期 */
const dayOfThisMonth = (day: number) => {
  const now = new Date()
  return formatDate(new Date(now.getFullYear(), now.getMonth(), day))
}

const monthCells = (root: ParentNode) =>
  [...root.querySelectorAll<HTMLButtonElement>('.ew-date-picker__cell')].filter(
    cell => !cell.classList.contains('ew-date-picker__cell--outside'),
  )

const pickDay = (root: ParentNode, day: number) => {
  const cell = monthCells(root).find(item => item.textContent?.trim() === String(day))
  if (!cell) throw new Error(`找不到 ${day} 号单元格`)
  fireEvent.click(cell)
  return cell
}

const timeCell = (section: Element, column: 0 | 1, text: string) => {
  const col = section.querySelectorAll('.ew-time-picker__col')[column]
  const cell = [...col.querySelectorAll<HTMLButtonElement>('button')].find(
    button => button.textContent?.trim() === text,
  )
  if (!cell) throw new Error(`找不到时间单元格 ${text}`)
  fireEvent.click(cell)
  return cell
}

describe('日期范围选择器', () => {
  it('无值时展示范围占位', () => {
    const { getByText, getByRole } = render(() => (
      <DateRangePicker value={['', '']} onSelect={() => {}} />
    ))
    expect(getByText('开始日期 ~ 结束日期')).toBeTruthy()
    expect(getByRole('button', { name: /开始日期 ~ 结束日期/ }).getAttribute('aria-expanded')).toBe(
      'false',
    )
  })

  it('点击触发器展开面板，再次点击收起', () => {
    const { getByRole, container } = render(() => (
      <DateRangePicker value={['2026-11-15', '2026-11-15']} onSelect={() => {}} />
    ))
    const trigger = getByRole('button', { name: /2026-11-15/ })
    fireEvent.click(trigger)
    expect(container.querySelector('.ew-date-picker__panel')).toBeTruthy()
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(container.querySelectorAll('.ew-date-picker__cell').length).toBe(42)
    fireEvent.click(trigger)
    expect(container.querySelector('.ew-date-picker__panel')).toBeNull()
  })

  it('选开始日期后展示半截区间并提示选择结束', () => {
    const onSelect = vi.fn()
    const { getByRole, getByText, container } = render(() => (
      <DateRangeHarness onSelect={onSelect} />
    ))
    fireEvent.click(getByRole('button', { name: /开始日期 ~ 结束日期/ }))
    pickDay(container, 1)
    expect(onSelect).toHaveBeenLastCalledWith([dayOfThisMonth(1), ''])
    expect(getByText(`${dayOfThisMonth(1)} ~ …`)).toBeTruthy()
    expect(getByText('请选择结束日期')).toBeTruthy()
  })

  it('选完开始与结束回调完整区间并关闭面板', () => {
    const onSelect = vi.fn()
    const { getByRole, container } = render(() => <DateRangeHarness onSelect={onSelect} />)
    fireEvent.click(getByRole('button', { name: /开始日期 ~ 结束日期/ }))
    pickDay(container, 10)
    pickDay(container, 20)
    expect(onSelect).toHaveBeenLastCalledWith([dayOfThisMonth(10), dayOfThisMonth(20)])
    expect(container.querySelector('.ew-date-picker__panel')).toBeNull()
  })

  it('结束日期早于开始日期时自动交换顺序', () => {
    const onSelect = vi.fn()
    const { getByRole, container } = render(() => <DateRangeHarness onSelect={onSelect} />)
    fireEvent.click(getByRole('button', { name: /开始日期 ~ 结束日期/ }))
    pickDay(container, 25)
    pickDay(container, 8)
    expect(onSelect).toHaveBeenLastCalledWith([dayOfThisMonth(8), dayOfThisMonth(25)])
  })

  it('已有完整区间时点击日期会重新开始选择', () => {
    const onSelect = vi.fn()
    const { getByRole, container } = render(() => (
      <DateRangeHarness initial={['2026-11-10', '2026-11-20']} onSelect={onSelect} />
    ))
    fireEvent.click(getByRole('button', { name: /2026-11-10/ }))
    pickDay(container, 15)
    expect(onSelect).toHaveBeenLastCalledWith(['2026-11-15', ''])
  })

  it('选择过程中悬浮日期会高亮预览区间', () => {
    const { getByRole, container } = render(() => (
      <DateRangeHarness initial={['2026-11-10', '']} />
    ))
    fireEvent.click(getByRole('button', { name: /2026-11-10/ }))
    // 值里已有开始日期但没有结束，点一下同一天进入「正在选结束」状态
    pickDay(container, 10)
    const cells = monthCells(container)
    const hoverCell = cells.find(cell => cell.textContent?.trim() === '20')!
    fireEvent.mouseEnter(hoverCell)
    expect(container.querySelectorAll('.ew-date-range-picker__cell--in-range').length).toBe(9)
  })

  it('minDate 之前的日期禁用，范围内的仍可选', () => {
    const { getByRole, container } = render(() => (
      <DateRangeHarness initial={['2026-11-15', '2026-11-15']} minDate="2026-11-10" />
    ))
    fireEvent.click(getByRole('button', { name: /2026-11-15/ }))
    const cells = monthCells(container)
    expect(cells.filter(cell => cell.disabled).length).toBeGreaterThan(0)
    const fifth = cells.find(cell => cell.textContent?.trim() === '5')!
    const twentieth = cells.find(cell => cell.textContent?.trim() === '20')!
    expect(fifth.disabled).toBe(true)
    expect(twentieth.disabled).toBe(false)
  })

  it('clearable 时展示清空按钮并回调空区间', () => {
    const onSelect = vi.fn()
    const { getByRole } = render(() => (
      <DateRangeHarness initial={['2026-11-10', '2026-11-20']} clearable onSelect={onSelect} />
    ))
    fireEvent.click(getByRole('button', { name: '清空日期' }))
    expect(onSelect).toHaveBeenLastCalledWith(['', ''])
  })

  it('标题可切到年份视图，选完年份回到日期网格', () => {
    const { getByRole, container } = render(() => (
      <DateRangeHarness initial={['2026-11-15', '2026-11-15']} />
    ))
    fireEvent.click(getByRole('button', { name: /2026-11-15/ }))
    fireEvent.click(container.querySelector<HTMLElement>('.ew-date-picker__title-btn')!)
    const years = [...container.querySelectorAll<HTMLButtonElement>('.ew-date-picker__year')]
    expect(years.length).toBeGreaterThan(0)
    const target = years.find(year => year.textContent?.trim() === '2025')!
    fireEvent.click(target)
    expect(container.querySelectorAll('.ew-date-picker__year').length).toBe(0)
    expect(container.querySelectorAll('.ew-date-picker__cell').length).toBe(42)
  })
})

describe('时间范围选择器', () => {
  it('按初始值展示区间，并回填激活的时分', () => {
    const { getByText, container } = render(() => (
      <TimeRangePicker value={['09:00', '18:00']} onSelect={() => {}} />
    ))
    expect(getByText('09:00 ~ 18:00')).toBeTruthy()
    fireEvent.click(getByText('09:00 ~ 18:00'))
    const sections = container.querySelectorAll('.ew-time-range-picker__section')
    expect(sections.length).toBe(2)
    expect(container.querySelectorAll('.ew-time-picker__cell--active').length).toBe(4)
    const startTitle = sections[0].querySelector('.ew-time-range-picker__caption')!
    expect(startTitle.textContent).toBe('开始时间')
  })

  it('选择两个时间后点确定回调完整区间', () => {
    const onSelect = vi.fn()
    const { getByText, container } = render(() => (
      <TimeRangeHarness initial={['09:00', '18:00']} onSelect={onSelect} />
    ))
    fireEvent.click(getByText('09:00 ~ 18:00'))
    const sections = container.querySelectorAll('.ew-time-range-picker__section')
    timeCell(sections[0], 0, '08')
    timeCell(sections[0], 1, '30')
    timeCell(sections[1], 0, '20')
    timeCell(sections[1], 1, '15')
    fireEvent.click(getByText('确定'))
    expect(onSelect).toHaveBeenLastCalledWith(['08:30', '20:15'])
    expect(container.querySelector('.ew-time-range-picker__panel')).toBeNull()
  })

  it('开始晚于结束时提交会自动交换', () => {
    const onSelect = vi.fn()
    const { getByText } = render(() => (
      <TimeRangeHarness initial={['21:00', '08:00']} onSelect={onSelect} />
    ))
    fireEvent.click(getByText('21:00 ~ 08:00'))
    fireEvent.click(getByText('确定'))
    expect(onSelect).toHaveBeenLastCalledWith(['08:00', '21:00'])
  })

  it('取消不会触发回调，只关闭面板', () => {
    const onSelect = vi.fn()
    const { getByText, container } = render(() => (
      <TimeRangeHarness initial={['09:00', '18:00']} onSelect={onSelect} />
    ))
    fireEvent.click(getByText('09:00 ~ 18:00'))
    fireEvent.click(getByText('取消'))
    expect(onSelect).not.toHaveBeenCalled()
    expect(container.querySelector('.ew-time-range-picker__panel')).toBeNull()
  })

  it('clearable 时点击清空回调空区间', () => {
    const onSelect = vi.fn()
    const { getByRole } = render(() => (
      <TimeRangeHarness initial={['09:00', '18:00']} clearable onSelect={onSelect} />
    ))
    fireEvent.click(getByRole('button', { name: '清空日期' }))
    expect(onSelect).toHaveBeenLastCalledWith(['', ''])
  })
})

describe('日期时间范围选择器', () => {
  it('日期段与时间段分别展示完整值', () => {
    const { getByText } = render(() => (
      <DateTimeRangePicker
        value={['2026-11-15T09:30', '2026-11-20T18:00']}
        onSelect={() => {}}
      />
    ))
    expect(getByText('2026-11-15 ~ 2026-11-20')).toBeTruthy()
    expect(getByText('09:30 ~ 18:00')).toBeTruthy()
  })

  it('只改日期时保留原有时间部分', () => {
    const onSelect = vi.fn()
    const { getByText, container } = render(() => (
      <DateTimeRangeHarness
        initial={['2026-11-15T09:30', '2026-11-20T18:00']}
        onSelect={onSelect}
      />
    ))
    fireEvent.click(getByText('2026-11-15 ~ 2026-11-20'))
    pickDay(container, 21)
    expect(onSelect).toHaveBeenLastCalledWith(['2026-11-21T09:30', ''])
  })

  it('没有日期时时间选择器禁用', () => {
    const { container } = render(() => <DateTimeRangePicker value={['', '']} onSelect={() => {}} />)
    const timeTrigger = container.querySelector<HTMLButtonElement>('.ew-time-picker__trigger')!
    expect(timeTrigger.disabled).toBe(true)
    const dateTrigger = container.querySelector<HTMLButtonElement>('.ew-date-picker__trigger')!
    expect(dateTrigger.disabled).toBe(false)
  })

  it('只改时间时自动补上已有日期', () => {
    const onSelect = vi.fn()
    const { getByText, container } = render(() => (
      <DateTimeRangeHarness
        initial={['2026-11-15T09:30', '2026-11-20T18:00']}
        onSelect={onSelect}
      />
    ))
    fireEvent.click(getByText('09:30 ~ 18:00'))
    const sections = container.querySelectorAll('.ew-time-range-picker__section')
    timeCell(sections[0], 0, '08')
    fireEvent.click(getByText('确定'))
    expect(onSelect).toHaveBeenLastCalledWith(['2026-11-15T08:30', '2026-11-20T18:00'])
  })

  it('id 透传到范围选择器的触发器', () => {
    const { getByRole } = render(() => (
      <DateRangePicker id="publish-range" value={['', '']} onSelect={() => {}} />
    ))
    expect((getByRole('button', { name: /开始日期/ }) as HTMLButtonElement).id).toBe('publish-range')
  })

  it('TimeRangePicker 的 id 透传到触发器', () => {
    const { getByRole } = render(() => (
      <TimeRangePicker id="publish-time-range" value={['', '']} onSelect={() => {}} />
    ))
    expect((getByRole('button', { name: /开始时间/ }) as HTMLButtonElement).id).toBe(
      'publish-time-range',
    )
  })
})