import { For, Show, createMemo, createSignal, splitProps } from 'solid-js'
import { isServer } from 'solid-js/web'
import { Button } from '../button'
import { Icon } from '../icon'
import { useDismiss } from '../../headless/useDismiss'
import { useLocale } from '../../locale'
import {
  buildCalendar,
  buildYearOptions,
  formatDate,
  formatTime,
  isSameDay,
  parseDate,
  parseDateTime,
  parseTime,
  shiftMonth,
  yearPageStart,
} from '../../utils/date'
import { cn } from '../../utils/cn'
import { useDropUp } from '../../headless/useDropUp'
import { useFormItemContext, useFormItemControlId } from '../form/FormItemContext'

/** 范围值：[开始, 结束]，未选择时为空字符串 / Range value: [start, end]; empty strings when nothing is selected */
export type DateRangeValue = [string, string]
export type TimeRangeValue = [string, string]
export type DateTimeRangeValue = [string, string]

type RangeTuple = [string, string]

const emptyRange = (): RangeTuple => ['', '']

const rangePlaceholder = (start: string, end: string) => `${start} ~ ${end}`

/* ------------------------------------------------------------------ *
 * 日期范围 / Date range
 * ------------------------------------------------------------------ */

export interface DateRangePickerProps {
  /** 值格式 [YYYY-MM-DD, YYYY-MM-DD] / Value format [YYYY-MM-DD, YYYY-MM-DD] */
  value: DateRangeValue
  onSelect: (value: DateRangeValue) => void
  /** 触发器按钮的 id；未传时复用 FormItemContext 的 controlId / Trigger button id; falls back to the FormItemContext controlId */
  id?: string
  disabled?: boolean
  /** [开始占位, 结束占位] / [start placeholder, end placeholder] */
  placeholder?: [string, string]
  /** 最小可选日期 YYYY-MM-DD / Earliest selectable date YYYY-MM-DD */
  minDate?: string
  /** 最大可选日期 YYYY-MM-DD / Latest selectable date YYYY-MM-DD */
  maxDate?: string
  /** 是否可清空，默认 false / Whether the value can be cleared, defaults to false */
  clearable?: boolean
  /** 面板对齐方式 / Panel alignment */
  placement?: 'bottom-left' | 'bottom-right'
  /** 面板挂载节点，默认 `document.body`；传 `false` 就地定位 / Where the panel mounts, defaults to document.body; pass false to keep it in place */
  appendTo?: HTMLElement | string | false
  class?: string
}

/** 日期范围：先点开始、再点结束，区间内高亮，支持悬停预览与年份跳转 / Date range: pick the start then the end; the range is highlighted, with hover preview and year jumps */
export function DateRangePicker(props: DateRangePickerProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'value',
    'onSelect',
    'id',
    'disabled',
    'placeholder',
    'minDate',
    'maxDate',
    'clearable',
    'placement',
    'appendTo',
    'class',
  ])
  const formItem = useFormItemContext()
  const controlId = () => local.id ?? formItem?.controlId
  useFormItemControlId(() => local.id)

  const start = () => local.value?.[0] ?? ''
  const end = () => local.value?.[1] ?? ''

  const [open, setOpen] = createSignal(false)
  const [selecting, setSelecting] = createSignal(false)
  const [hover, setHover] = createSignal('')
  const [viewMode, setViewMode] = createSignal<'day' | 'year'>('day')
  const [viewYear, setViewYear] = createSignal(parseDate(start())?.getFullYear() ?? new Date().getFullYear())
  const [viewMonth, setViewMonth] = createSignal(parseDate(start())?.getMonth() ?? new Date().getMonth())

  const weeks = createMemo(() => buildCalendar(viewYear(), viewMonth()))
  const yearStart = createMemo(() => yearPageStart(viewYear()))
  const yearOptions = createMemo(() => buildYearOptions(viewYear()))

  const { setRootRef } = useDismiss({
    enabled: open,
    onDismiss: () => close(),
    ignoreSelector: '[data-ew-popover]',
  })

  const isDisabledDate = (date: Date): boolean => {
    const min = local.minDate ? parseDate(local.minDate) : null
    const max = local.maxDate ? parseDate(local.maxDate) : null
    if (min && date.getTime() < min.getTime()) return true
    if (max && date.getTime() > max.getTime()) return true
    return false
  }

  const close = () => {
    setOpen(false)
    setSelecting(false)
    setHover('')
  }

  const openPanel = () => {
    if (local.disabled) return
    const base = parseDate(start() || end())
    setViewYear(base?.getFullYear() ?? new Date().getFullYear())
    setViewMonth(base?.getMonth() ?? new Date().getMonth())
    setViewMode('day')
    setOpen(true)
  }

  const toggle = () => (open() ? close() : openPanel())

  const pick = (date: Date) => {
    if (isDisabledDate(date)) return
    const value = formatDate(date)
    // 已选完整区间，或尚未开始 -> 重新选择开始日期 / A full range is selected or nothing started yet -> start picking the start date again
    if (!selecting() || !start() || end()) {
      setSelecting(true)
      local.onSelect([value, ''])
      return
    }
    const from = start()
    local.onSelect(value < from ? [value, from] : [from, value])
    close()
  }

  const bounds = createMemo<[string, string] | null>(() => {
    const from = start()
    const to = end() || (selecting() ? hover() : '')
    if (!from || !to) return null
    return from <= to ? [from, to] : [to, from]
  })

  const isInRange = (date: Date) => {
    const range = bounds()
    if (!range) return false
    const value = formatDate(date)
    return value > range[0] && value < range[1]
  }

  const isRangeEdge = (date: Date) => {
    const range = bounds()
    if (!range) return false
    const value = formatDate(date)
    return value === range[0] || value === range[1]
  }

  const clear = () => {
    local.onSelect(emptyRange())
    close()
  }

  const display = () => {
    if (!start() && !end()) {
      return rangePlaceholder(
        local.placeholder?.[0] ?? t.datePicker.startDate,
        local.placeholder?.[1] ?? t.datePicker.endDate,
      )
    }
    return rangePlaceholder(start() || t.datePicker.startDate, end() || '…')
  }

  const prev = () => {
    if (viewMode() === 'year') {
      setViewYear(yearStart() - 12)
      return
    }
    const next = shiftMonth(viewYear(), viewMonth(), -1)
    setViewYear(next.year)
    setViewMonth(next.month)
  }

  const next = () => {
    if (viewMode() === 'year') {
      setViewYear(yearStart() + 12)
      return
    }
    const shifted = shiftMonth(viewYear(), viewMonth(), 1)
    setViewYear(shifted.year)
    setViewMonth(shifted.month)
  }

  // 面板靠近视口底部时向上翻转；appendTo 决定就地定位还是挂到 body
  // Flips up when the panel would run past the viewport bottom; appendTo picks in-place or body
  let panelEl: HTMLDivElement | undefined
  const { setRootEl, dropUp, teleported, panelStyle } = useDropUp(
    open,
    '.ew-date-picker__panel',
    () => (local.placement === 'bottom-right' ? 'end' : 'start'),
    undefined,
    {
      appendTo: () =>
        local.appendTo === undefined ? (isServer ? false : document.body) : local.appendTo,
      panel: () => panelEl,
    },
  )

  return (
    <div
      ref={el => {
        setRootEl(el)
        setRootRef(el)
      }}
      class={cn('ew-date-picker ew-date-range-picker', local.class)}
    >
      <div class="ew-date-picker__field">
        {/* 触发器由 Button 组合图标、区间值与清空位，焦点与禁用行为跟基础按钮保持一致 / The trigger is a Button combining the icon, range value and clear slot, so focus and disabled behavior match the base button */}
        <Button
          id={controlId()}
          class={cn('ew-date-picker__trigger', {
            'ew-date-picker__trigger--open': open(),
            'ew-date-picker__trigger--placeholder': !start() && !end(),
            'ew-date-picker__trigger--clearable': local.clearable && (!!start() || !!end()),
          })}
          disabled={local.disabled}
          aria-haspopup="dialog"
          aria-expanded={open()}
          onClick={toggle}
        >
          <Icon name="calendar" size="sm" class="ew-date-picker__icon" />
          <span class="ew-date-picker__value">{display()}</span>
        </Button>
        <Show when={local.clearable && (!!start() || !!end())}>
          <Button
            variant="ghost"
            size="sm"
            class="ew-date-picker__clear"
            aria-label={t.datePicker.clearLabel}
            onClick={clear}
          >
            <Icon name="close" size="sm" />
          </Button>
        </Show>
      </div>

      <Show when={open()}>
        <div
          ref={el => (panelEl = el)}
          class="ew-date-picker__panel ew-date-range-picker__panel"
          classList={{
            'ew-date-picker__panel--right': local.placement === 'bottom-right',
            'ew-date-picker__panel--top': dropUp(),
            'ew-date-picker__panel--teleported': teleported(),
          }}
          style={teleported() ? panelStyle() : undefined}
          data-ew-popover
        >
          <div class="ew-date-picker__header">
            <Button
              variant="ghost"
              size="sm"
              class="ew-date-picker__nav"
              aria-label={viewMode() === 'year' ? t.datePicker.prevYearPage : t.datePicker.prevMonth}
              onClick={prev}
            >
              <Icon name="chevron-left" size="sm" />
            </Button>

            <div class="ew-date-picker__title">
              <Show
                when={viewMode() === 'day'}
                fallback={
                  <Button
                    variant="ghost"
                    size="sm"
                    class="ew-date-picker__title-btn"
                    onClick={() => setViewMode('day')}
                  >
                    <span class="ew-date-picker__back-arrow">‹</span>
                    {t.datePicker.yearRange(yearStart(), yearStart() + 11)}
                  </Button>
                }
              >
                <Button
                  variant="ghost"
                  size="sm"
                  class="ew-date-picker__title-btn"
                  title={t.datePicker.selectYearTitle}
                  onClick={() => setViewMode('year')}
                >
                  {viewYear()}
                  {t.datePicker.yearUnit}
                  <span class="ew-date-picker__title-month">
                    {String(viewMonth() + 1).padStart(2, '0')}
                    {t.datePicker.monthUnit}
                  </span>
                </Button>
              </Show>
            </div>

            <Button
              variant="ghost"
              size="sm"
              class="ew-date-picker__nav"
              aria-label={viewMode() === 'year' ? t.datePicker.nextYearPage : t.datePicker.nextMonth}
              onClick={next}
            >
              <Icon name="chevron-right" size="sm" />
            </Button>
          </div>

          <Show
            when={viewMode() === 'day'}
            fallback={
              <div class="ew-date-picker__years">
                <For each={yearOptions()}>
                  {year => (
                    // 年份格数量多，plain 变体直出原生 button，不额外引入实例与包裹层 / Many year cells: the plain variant renders a native button directly without extra instances or wrappers
                    <Button
                      variant="plain"
                      class={cn('ew-date-picker__year', {
                        'ew-date-picker__year--selected': year === viewYear(),
                        'ew-date-picker__year--current': year === new Date().getFullYear(),
                      })}
                      onClick={() => {
                        setViewYear(year)
                        setViewMode('day')
                      }}
                    >
                      {year}
                    </Button>
                  )}
                </For>
              </div>
            }
          >
            <div class="ew-date-picker__weekdays">
              <For each={t.datePicker.weekdays}>{day => <span>{day}</span>}</For>
            </div>
            <div class="ew-date-picker__grid" onMouseLeave={() => setHover('')}>
              <For each={weeks()}>
                {week => (
                  <For each={week}>
                    {cell => {
                      const disabled = () => isDisabledDate(cell.date)
                      return (
                        // 日期格数量多，plain 变体直出原生 button，保留 grid 子项与渲染性能 / Many day cells: the plain variant renders a native button directly to keep grid items and render performance
                        <Button
                          variant="plain"
                          class={cn('ew-date-picker__cell', {
                            'ew-date-picker__cell--outside': !cell.inCurrentMonth,
                            'ew-date-picker__cell--today': isSameDay(cell.date, new Date()),
                            'ew-date-range-picker__cell--in-range': isInRange(cell.date),
                            'ew-date-range-picker__cell--edge': isRangeEdge(cell.date),
                          })}
                          disabled={disabled()}
                          onMouseEnter={() => {
                            if (selecting() && start() && !end()) setHover(formatDate(cell.date))
                          }}
                          onClick={() => pick(cell.date)}
                        >
                          {cell.date.getDate()}
                        </Button>
                      )
                    }}
                  </For>
                )}
              </For>
            </div>
          </Show>

          <div class="ew-date-picker__footer">
            <span class="ew-date-range-picker__hint">
              {selecting() && start() && !end()
                ? t.datePicker.selectEnd
                : t.datePicker.selectStart}
            </span>
            <Show when={local.clearable && (!!start() || !!end())}>
              <Button variant="ghost" size="sm" class="ew-date-picker__action" onClick={clear}>
                {t.datePicker.clear}
              </Button>
            </Show>
          </div>
        </div>
      </Show>
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * 时间范围 / Time range
 * ------------------------------------------------------------------ */

export interface TimeRangePickerProps {
  /** 值格式 [HH:mm, HH:mm] / Value format [HH:mm, HH:mm] */
  value: TimeRangeValue
  onSelect: (value: TimeRangeValue) => void
  /** 触发器按钮的 id；未传时复用 FormItemContext 的 controlId / Trigger button id; falls back to the FormItemContext controlId */
  id?: string
  disabled?: boolean
  /** [开始占位, 结束占位] / [start placeholder, end placeholder] */
  placeholder?: [string, string]
  /** 是否可清空，默认 false / Whether the value can be cleared, defaults to false */
  clearable?: boolean
  /** 面板挂载节点，默认 `document.body`；传 `false` 就地定位 / Where the panel mounts, defaults to document.body; pass false to keep it in place */
  appendTo?: HTMLElement | string | false
  class?: string
}

const HOURS = Array.from({ length: 24 }, (_, index) => index)
const MINUTES = Array.from({ length: 60 }, (_, index) => index)

/** 时间范围：单个触发器，面板内同时选择开始与结束的时分 / Time range: a single trigger, with start and end hour/minute picked together in one panel */
export function TimeRangePicker(props: TimeRangePickerProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'value',
    'onSelect',
    'id',
    'disabled',
    'placeholder',
    'clearable',
    'appendTo',
    'class',
  ])
  const formItem = useFormItemContext()
  const controlId = () => local.id ?? formItem?.controlId
  useFormItemControlId(() => local.id)

  const start = () => local.value?.[0] ?? ''
  const end = () => local.value?.[1] ?? ''

  const [open, setOpen] = createSignal(false)
  const [startHour, setStartHour] = createSignal(9)
  const [startMinute, setStartMinute] = createSignal(0)
  const [endHour, setEndHour] = createSignal(18)
  const [endMinute, setEndMinute] = createSignal(0)

  const { setRootRef } = useDismiss({
    enabled: open,
    onDismiss: () => setOpen(false),
    ignoreSelector: '[data-ew-popover]',
  })

  // 面板靠近视口底部时向上翻转；appendTo 决定就地定位还是挂到 body
  // Flips up when the panel would run past the viewport bottom; appendTo picks in-place or body
  let panelEl: HTMLDivElement | undefined
  const { setRootEl, dropUp, teleported, panelStyle } = useDropUp(
    open,
    '.ew-time-picker__panel',
    () => 'start',
    undefined,
    {
      appendTo: () =>
        local.appendTo === undefined ? (isServer ? false : document.body) : local.appendTo,
      panel: () => panelEl,
    },
  )

  const openPanel = () => {
    if (local.disabled) return
    const now = new Date()
    const from = parseTime(start()) ?? { hour: 9, minute: 0 }
    const to = parseTime(end()) ?? { hour: Math.min(now.getHours() + 1, 23), minute: now.getMinutes() }
    setStartHour(from.hour)
    setStartMinute(from.minute)
    setEndHour(to.hour)
    setEndMinute(to.minute)
    setOpen(true)
  }

  const toggle = () => (open() ? setOpen(false) : openPanel())

  const commit = () => {
    let from = formatTime(startHour(), startMinute())
    let to = formatTime(endHour(), endMinute())
    if (from > to) [from, to] = [to, from]
    local.onSelect([from, to])
    setOpen(false)
  }

  const clear = () => {
    local.onSelect(emptyRange())
    setOpen(false)
  }

  const display = () => {
    if (!start() && !end()) {
      return rangePlaceholder(
        local.placeholder?.[0] ?? t.timePicker.start,
        local.placeholder?.[1] ?? t.timePicker.end,
      )
    }
    return rangePlaceholder(start() || t.timePicker.start, end() || '…')
  }

  const columns = (
    hour: () => number,
    minute: () => number,
    setHourValue: (value: number) => void,
    setMinuteValue: (value: number) => void,
  ) => (
    <>
      <div class="ew-time-picker__col">
        <div class="ew-time-picker__col-title">{t.timePicker.hour}</div>
        <div class="ew-time-picker__scroller">
          <For each={HOURS}>
            {value => (
              // 滚动列单元格数量多，plain 变体直出原生 button，保留列表语义与渲染性能 / Many scrolling cells: the plain variant renders a native button directly to keep list semantics and render performance
              <Button
                variant="plain"
                class={cn('ew-time-picker__cell', {
                  'ew-time-picker__cell--active': value === hour(),
                })}
                onClick={() => setHourValue(value)}
              >
                {String(value).padStart(2, '0')}
              </Button>
            )}
          </For>
        </div>
      </div>
      <div class="ew-time-picker__col">
        <div class="ew-time-picker__col-title">{t.timePicker.minute}</div>
        <div class="ew-time-picker__scroller">
          <For each={MINUTES}>
            {value => (
              // 滚动列单元格数量多，plain 变体直出原生 button，保留列表语义与渲染性能 / Many scrolling cells: the plain variant renders a native button directly to keep list semantics and render performance
              <Button
                variant="plain"
                class={cn('ew-time-picker__cell', {
                  'ew-time-picker__cell--active': value === minute(),
                })}
                onClick={() => setMinuteValue(value)}
              >
                {String(value).padStart(2, '0')}
              </Button>
            )}
          </For>
        </div>
      </div>
    </>
  )

  return (
    <div
      ref={el => {
        setRootEl(el)
        setRootRef(el)
      }}
      class={cn('ew-time-picker ew-time-range-picker', local.class)}
    >
      <div class="ew-date-picker__field">
        {/* 触发器由 Button 组合图标、区间值与清空位，焦点与禁用行为跟基础按钮保持一致 / The trigger is a Button combining the icon, range value and clear slot, so focus and disabled behavior match the base button */}
        <Button
          id={controlId()}
          class={cn('ew-time-picker__trigger', {
            'ew-time-picker__trigger--open': open(),
            'ew-time-picker__trigger--placeholder': !start() && !end(),
            'ew-date-picker__trigger--clearable': local.clearable && (!!start() || !!end()),
          })}
          disabled={local.disabled}
          aria-haspopup="dialog"
          aria-expanded={open()}
          onClick={toggle}
        >
          <Icon name="clock" size="sm" class="ew-date-picker__icon" />
          <span class="ew-date-picker__value">{display()}</span>
        </Button>
        <Show when={local.clearable && (!!start() || !!end())}>
          <Button
            variant="ghost"
            size="sm"
            class="ew-date-picker__clear"
            aria-label={t.datePicker.clearLabel}
            onClick={clear}
          >
            <Icon name="close" size="sm" />
          </Button>
        </Show>
      </div>

      <Show when={open()}>
        <div
          ref={el => (panelEl = el)}
          class="ew-time-picker__panel ew-time-range-picker__panel"
          classList={{
            'ew-time-picker__panel--top': dropUp(),
            'ew-time-picker__panel--teleported': teleported(),
          }}
          style={teleported() ? panelStyle() : undefined}
          data-ew-popover
        >
          <div class="ew-time-range-picker__sections">
            <div class="ew-time-range-picker__section">
              <p class="ew-time-range-picker__caption">{t.timePicker.start}</p>
              <div class="ew-time-range-picker__cols">
                {columns(startHour, startMinute, setStartHour, setStartMinute)}
              </div>
            </div>
            <div class="ew-time-range-picker__section">
              <p class="ew-time-range-picker__caption">{t.timePicker.end}</p>
              <div class="ew-time-range-picker__cols">
                {columns(endHour, endMinute, setEndHour, setEndMinute)}
              </div>
            </div>
          </div>
          <div class="ew-time-picker__actions">
            <Show when={local.clearable}>
              <Button variant="ghost" size="sm" class="ew-date-picker__action" onClick={clear}>
                {t.datePicker.clear}
              </Button>
            </Show>
            <Button
              variant="ghost"
              size="sm"
              class="ew-date-picker__action"
              onClick={() => setOpen(false)}
            >
              {t.timePicker.cancel}
            </Button>
            <Button
              variant="primary"
              size="sm"
              class="ew-date-picker__action ew-date-picker__action--primary"
              onClick={commit}
            >
              {t.timePicker.confirm}
            </Button>
          </div>
        </div>
      </Show>
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * 日期时间范围（日期范围 + 时间范围） / Datetime range (date range + time range)
 * ------------------------------------------------------------------ */

export interface DateTimeRangePickerProps {
  /** 值格式 [YYYY-MM-DDTHH:mm, YYYY-MM-DDTHH:mm] / Value format [YYYY-MM-DDTHH:mm, YYYY-MM-DDTHH:mm] */
  value: DateTimeRangeValue
  onSelect: (value: DateTimeRangeValue) => void
  /** 日期触发器按钮的 id；时间触发器自动追加 -time，未传时复用 FormItemContext / Date trigger id; the time trigger gets a -time suffix, falls back to the FormItemContext */
  id?: string
  disabled?: boolean
  /** 是否强制带时间，默认 true / Whether the time part is required, defaults to true */
  requireTime?: boolean
  minDate?: string
  maxDate?: string
  /** 面板挂载节点，透传给内部的日期与时间范围面板 / Where the panels mount, forwarded to the inner date and time range panels */
  appendTo?: HTMLElement | string | false
  class?: string
}

const datePartOf = (value: string) => formatDate(parseDateTime(value))
const timePartOf = (value: string) => {
  const date = parseDateTime(value)
  return date ? formatTime(date.getHours(), date.getMinutes()) : ''
}

/** 日期时间范围：日期范围与时间范围组合，任一侧修改都会同步到完整值 / Datetime range combining a date range and a time range; edits on either side keep the full value in sync */
export function DateTimeRangePicker(props: DateTimeRangePickerProps) {
  const t = useLocale()
  const formItem = useFormItemContext()
  const baseId = () => props.id ?? formItem?.controlId
  const startValue = () => props.value?.[0] ?? ''
  const endValue = () => props.value?.[1] ?? ''

  const fallbackTime = () => (props.requireTime === false ? '' : '00:00')

  const onDates = (range: DateRangeValue) => {
    const timeStart = timePartOf(startValue()) || fallbackTime()
    const timeEnd = timePartOf(endValue()) || fallbackTime()
    props.onSelect([
      range[0] ? (timeStart ? `${range[0]}T${timeStart}` : range[0]) : '',
      range[1] ? (timeEnd ? `${range[1]}T${timeEnd}` : range[1]) : '',
    ])
  }

  const onTimes = (range: TimeRangeValue) => {
    if (!range[0] && !range[1]) {
      props.onSelect(['', ''])
      return
    }
    const dateStart = datePartOf(startValue()) || formatDate(new Date())
    const dateEnd = datePartOf(endValue()) || dateStart
    props.onSelect([
      range[0] ? `${dateStart}T${range[0]}` : '',
      range[1] ? `${dateEnd}T${range[1]}` : '',
    ])
  }

  return (
    <div class={cn('ew-datetime-range-picker', props.class)}>
      <DateRangePicker
        id={baseId()}
        value={[datePartOf(startValue()), datePartOf(endValue())]}
        onSelect={onDates}
        disabled={props.disabled}
        minDate={props.minDate}
        maxDate={props.maxDate}
        placeholder={[t.datePicker.startDate, t.datePicker.endDate]}
        appendTo={props.appendTo}
      />
      <span class="ew-datetime-range-picker__sep">·</span>
      <TimeRangePicker
        id={baseId() ? `${baseId()}-time` : undefined}
        value={[timePartOf(startValue()), timePartOf(endValue())]}
        onSelect={onTimes}
        disabled={props.disabled || !datePartOf(startValue())}
        placeholder={[t.timePicker.start, t.timePicker.end]}
        appendTo={props.appendTo}
      />
    </div>
  )
}
