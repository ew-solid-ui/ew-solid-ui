import { For, Show, createEffect, createSignal, splitProps } from 'solid-js'
import { isServer } from 'solid-js/web'
import { Button } from '../button'
import { Icon } from '../icon'
import { useDatePicker } from '../../headless/useDatePicker'
import { useDismiss } from '../../headless/useDismiss'
import { useLocale } from '../../locale'
import { formatDate, formatTime, parseDateTime, parseTime } from '../../utils/date'
import { cn } from '../../utils/cn'
import { useDropUp } from '../../headless/useDropUp'
import { useFormItemContext, useFormItemControlId } from '../form/FormItemContext'

export interface DatePickerProps {
  /** 值格式 YYYY-MM-DD / Value format YYYY-MM-DD */
  value: string
  onSelect: (value: string) => void
  /** onSelect 的兼容别名，与它同步触发 / Compatibility alias for onSelect, fired together with it */
  onChange?: (value: string) => void
  /** 触发器按钮的 id；未传时复用 FormItemContext 的 controlId / Trigger button id; falls back to the FormItemContext controlId */
  id?: string
  disabled?: boolean
  placeholder?: string
  /** 最小可选日期 YYYY-MM-DD / Earliest selectable date YYYY-MM-DD */
  minDate?: string
  /** 最大可选日期 YYYY-MM-DD / Latest selectable date YYYY-MM-DD */
  maxDate?: string
  /** 是否可清空，默认 false / Whether the value can be cleared, defaults to false */
  clearable?: boolean
  /** 面板对齐方式 / Panel alignment */
  placement?: 'bottom-left' | 'bottom-right'
  /**
   * 面板挂载节点：默认 `document.body`，避免被 Card / Table 这类 `overflow: hidden` 的祖先裁掉；
   * 传 `false` 回到就地定位（需要面板跟着触发器所在滚动容器一起滚时用）。
   * 注意：放在 Popover / Dropdown 这类点击外部即关闭的浮层里时，挂到 body 的面板会被父浮层当成
   * 外部点击，这种嵌套场景请传 `false`。
   * Where the panel mounts: defaults to `document.body` so ancestors such as Card / Table with
   * `overflow: hidden` do not clip it. Pass `false` to keep it in place.
   */
  appendTo?: HTMLElement | string | false
  class?: string
}

/** 日期选择：日历面板平铺在触发按钮下方，点击外部 / Esc 关闭 / Date picker: the calendar panel opens below the trigger and closes on outside click or Esc */
export function DatePicker(props: DatePickerProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'value',
    'onSelect',
    'onChange',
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

  const picker = useDatePicker({
    value: () => local.value,
    onSelect: value => {
      local.onSelect(value)
      // onChange 是 onSelect 的命名别名，两者同步触发 / onChange is the naming alias of onSelect and fires with it
      local.onChange?.(value)
    },
    minDate: () => local.minDate,
    maxDate: () => local.maxDate,
    disabled: () => local.disabled,
  })

  // 面板靠近视口底部时向上翻转；appendTo 决定就地定位还是挂到 body
  // Flips up when the panel would run past the viewport bottom; appendTo picks in-place or body
  let panelEl: HTMLDivElement | undefined
  const { setRootEl, dropUp, teleported, panelStyle } = useDropUp(
    picker.open,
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
        picker.setRootRef(el)
      }}
      class={cn('ew-date-picker', local.class)}
    >
      <div class="ew-date-picker__field">
        {/* 触发器由 Button 组合图标、值与清空位，焦点与禁用行为跟基础按钮保持一致 / The trigger is a Button combining the icon, value and clear slot, so focus and disabled behavior match the base button */}
        <Button
          id={controlId()}
          class={cn('ew-date-picker__trigger', {
            'ew-date-picker__trigger--open': picker.open(),
            'ew-date-picker__trigger--placeholder': !local.value,
            'ew-date-picker__trigger--clearable': local.clearable && !!local.value,
          })}
          disabled={local.disabled}
          aria-haspopup="dialog"
          aria-expanded={picker.open()}
          onClick={() => (picker.open() ? picker.closePanel() : picker.openPanel())}
        >
          <Icon name="calendar" size="sm" class="ew-date-picker__icon" />
          <span class="ew-date-picker__value">
            {local.value || local.placeholder || t.datePicker.placeholder}
          </span>
        </Button>
        <Show when={local.clearable && local.value}>
          <Button
            variant="ghost"
            size="sm"
            class="ew-date-picker__clear"
            aria-label={t.datePicker.clearLabel}
            onClick={() => picker.clear()}
          >
            <Icon name="close" size="sm" />
          </Button>
        </Show>
      </div>

      <Show when={picker.open()}>
        <div
          ref={el => (panelEl = el)}
          class="ew-date-picker__panel"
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
              aria-label={picker.viewMode() === 'year' ? t.datePicker.prevYearPage : t.datePicker.prevMonth}
              onClick={() =>
                picker.viewMode() === 'year' ? picker.prevYearPage() : picker.prevMonth()
              }
            >
              <Icon name="chevron-left" size="sm" />
            </Button>

            <div class="ew-date-picker__title">
              <Show
                when={picker.viewMode() === 'day'}
                fallback={
                  <Button
                    variant="ghost"
                    size="sm"
                    class="ew-date-picker__title-btn"
                    onClick={() => picker.setViewMode('day')}
                  >
                    <span class="ew-date-picker__back-arrow">‹</span>
                    {t.datePicker.yearRange(picker.yearStart(), picker.yearStart() + 11)}
                  </Button>
                }
              >
                <Button
                  variant="ghost"
                  size="sm"
                  class="ew-date-picker__title-btn"
                  title={t.datePicker.selectYearTitle}
                  onClick={() => picker.setViewMode('year')}
                >
                  {picker.viewYear()}{t.datePicker.yearUnit}
                  <span class="ew-date-picker__title-month">
                    {String(picker.viewMonth() + 1).padStart(2, '0')}{t.datePicker.monthUnit}
                  </span>
                </Button>
              </Show>
            </div>

            <Button
              variant="ghost"
              size="sm"
              class="ew-date-picker__nav"
              aria-label={picker.viewMode() === 'year' ? t.datePicker.nextYearPage : t.datePicker.nextMonth}
              onClick={() =>
                picker.viewMode() === 'year' ? picker.nextYearPage() : picker.nextMonth()
              }
            >
              <Icon name="chevron-right" size="sm" />
            </Button>
          </div>

          <Show
            when={picker.viewMode() === 'day'}
            fallback={
              <div class="ew-date-picker__years">
                <For each={picker.yearOptions()}>
                  {year => (
                    // 年份格数量多，plain 变体直出原生 button，不额外引入实例与包裹层 / Many year cells: the plain variant renders a native button directly without extra instances or wrappers
                    <Button
                      variant="plain"
                      class={cn('ew-date-picker__year', {
                        'ew-date-picker__year--selected': year === picker.viewYear(),
                        'ew-date-picker__year--current': year === new Date().getFullYear(),
                      })}
                      onClick={() => picker.pickYear(year)}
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
            <div class="ew-date-picker__grid">
              <For each={picker.weeks()}>
                {week => (
                  <For each={week}>
                    {cell => {
                      const disabled = () => picker.isDisabledDate(cell.date)
                      return (
                        // 日期格数量多，plain 变体直出原生 button，保留 grid 子项与渲染性能 / Many day cells: the plain variant renders a native button directly to keep grid items and render performance
                        <Button
                          variant="plain"
                          class={cn('ew-date-picker__cell', {
                            'ew-date-picker__cell--outside': !cell.inCurrentMonth,
                            'ew-date-picker__cell--today': picker.isToday(cell.date),
                            'ew-date-picker__cell--selected': picker.isSelected(cell.date),
                          })}
                          disabled={disabled()}
                          onClick={() => picker.pick(cell.date)}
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
            <Show
              when={picker.viewMode() === 'day'}
              fallback={
                <Button
                  variant="ghost"
                  size="sm"
                  class="ew-date-picker__action"
                  onClick={() => picker.setViewMode('day')}
                >
                  ‹ {t.datePicker.backToDate}
                </Button>
              }
            >
              <Button
                variant="ghost"
                size="sm"
                class="ew-date-picker__action"
                onClick={picker.goToday}
              >
                {t.datePicker.today}
              </Button>
              <Show when={local.clearable}>
                <Button
                  variant="ghost"
                  size="sm"
                  class="ew-date-picker__action"
                  onClick={picker.clear}
                >
                  {t.datePicker.clear}
                </Button>
              </Show>
            </Show>
          </div>
        </div>
      </Show>
    </div>
  )
}

export interface TimePickerProps {
  /** 值格式 HH:mm / Value format HH:mm */
  value: string
  onSelect: (value: string) => void
  /** onSelect 的兼容别名，与它同步触发 / Compatibility alias for onSelect, fired together with it */
  onChange?: (value: string) => void
  /** 触发器按钮的 id；未传时复用 FormItemContext 的 controlId / Trigger button id; falls back to the FormItemContext controlId */
  id?: string
  disabled?: boolean
  placeholder?: string
  /** 面板挂载节点，默认 `document.body`；传 `false` 就地定位 / Where the panel mounts, defaults to document.body; pass false to keep it in place */
  appendTo?: HTMLElement | string | false
  class?: string
}

const HOURS = Array.from({ length: 24 }, (_, index) => index)
const MINUTES = Array.from({ length: 60 }, (_, index) => index)

/** 时间选择：时分两列面板 / Time picker: a two-column panel for hour and minute */
export function TimePicker(props: TimePickerProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'value',
    'onSelect',
    'onChange',
    'id',
    'disabled',
    'placeholder',
    'appendTo',
    'class',
  ])
  const formItem = useFormItemContext()
  const controlId = () => local.id ?? formItem?.controlId
  useFormItemControlId(() => local.id)
  const [open, setOpen] = createSignal(false)
  const [hour, setHour] = createSignal(parseTime(props.value)?.hour ?? new Date().getHours())
  const [minute, setMinute] = createSignal(parseTime(props.value)?.minute ?? new Date().getMinutes())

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

  // 外部禁用时自动收起，避免停在不可用状态 / Close automatically when disabled from outside so it never stays open in an unusable state
  createEffect(() => {
    if (local.disabled) setOpen(false)
  })

  const openPanel = () => {
    if (local.disabled) return
    const parsed = parseTime(local.value)
    const now = new Date()
    setHour(parsed?.hour ?? now.getHours())
    setMinute(parsed?.minute ?? now.getMinutes())
    setOpen(true)
  }

  const commit = () => {
    const next = formatTime(hour(), minute())
    local.onSelect(next)
    local.onChange?.(next)
    setOpen(false)
  }

  return (
    <div
      ref={el => {
        setRootEl(el)
        setRootRef(el)
      }}
      class={cn('ew-time-picker', local.class)}
    >
      {/* 触发器由 Button 组合图标与值，焦点与禁用行为跟基础按钮保持一致 / The trigger is a Button combining the icon and value, so focus and disabled behavior match the base button */}
      <Button
        id={controlId()}
        class={cn('ew-time-picker__trigger', {
          'ew-time-picker__trigger--open': open(),
          'ew-time-picker__trigger--placeholder': !local.value,
        })}
        disabled={local.disabled}
        aria-haspopup="dialog"
        aria-expanded={open()}
        onClick={() => (open() ? setOpen(false) : openPanel())}
      >
        <Icon name="clock" size="sm" class="ew-date-picker__icon" />
        <span class="ew-date-picker__value">
          {local.value || local.placeholder || t.timePicker.placeholder}
        </span>
      </Button>

      <Show when={open()}>
        <div
          ref={el => (panelEl = el)}
          class="ew-time-picker__panel"
          classList={{
            'ew-time-picker__panel--top': dropUp(),
            'ew-time-picker__panel--teleported': teleported(),
          }}
          style={teleported() ? panelStyle() : undefined}
          data-ew-popover
        >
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
                    onClick={() => setHour(value)}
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
                    onClick={() => setMinute(value)}
                  >
                    {String(value).padStart(2, '0')}
                  </Button>
                )}
              </For>
            </div>
          </div>
          <div class="ew-time-picker__actions">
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

export interface DateTimePickerProps {
  /** 值格式 YYYY-MM-DDTHH:mm / Value format YYYY-MM-DDTHH:mm */
  value: string
  onSelect: (value: string) => void
  /** onSelect 的兼容别名，与它同步触发 / Compatibility alias for onSelect, fired together with it */
  onChange?: (value: string) => void
  /** 日期触发器按钮的 id；时间触发器自动追加 -time，未传时复用 FormItemContext / Date trigger id; the time trigger gets a -time suffix, falls back to the FormItemContext */
  id?: string
  disabled?: boolean
  /** 是否强制带时间，默认 true / Whether the time part is required, defaults to true */
  requireTime?: boolean
  minDate?: string
  maxDate?: string
  /** 面板挂载节点，透传给内部的日期与时间面板 / Where the panels mount, forwarded to the inner date and time panels */
  appendTo?: HTMLElement | string | false
  class?: string
}

/** 日期 + 时间组合选择 / Combined date and time selection */
export function DateTimePicker(props: DateTimePickerProps) {
  const t = useLocale()
  const formItem = useFormItemContext()
  const baseId = () => props.id ?? formItem?.controlId
  const parsed = () => parseDateTime(props.value)
  const dateValue = () => formatDate(parsed())
  const timeValue = () => {
    const date = parsed()
    return date ? formatTime(date.getHours(), date.getMinutes()) : ''
  }

  /** onSelect 与命名别名 onChange 同步触发 / Fire onSelect and its onChange alias together */
  const emit = (next: string) => {
    props.onSelect(next)
    props.onChange?.(next)
  }

  const onDate = (date: string) => {
    if (!date) {
      emit('')
      return
    }
    const time = timeValue() || (props.requireTime === false ? '' : '00:00')
    emit(time ? `${date}T${time}` : date)
  }

  const onTime = (time: string) => {
    if (!time) return
    // 未选日期时以今天为基准，避免选完时间无法回填 / With no date picked, fall back to today so a chosen time can still be written back
    const date = dateValue() || formatDate(new Date())
    emit(`${date}T${time}`)
  }

  return (
    <div class={cn('ew-datetime-picker', props.class)}>
      <DatePicker
        id={baseId()}
        value={dateValue()}
        onSelect={onDate}
        disabled={props.disabled}
        placeholder={t.datePicker.placeholder}
        minDate={props.minDate}
        maxDate={props.maxDate}
        appendTo={props.appendTo}
      />
      <span class="ew-datetime-picker__sep">·</span>
      <TimePicker
        id={baseId() ? `${baseId()}-time` : undefined}
        value={timeValue()}
        onSelect={onTime}
        disabled={props.disabled || !dateValue()}
        placeholder="HH:mm"
        appendTo={props.appendTo}
      />
    </div>
  )
}
