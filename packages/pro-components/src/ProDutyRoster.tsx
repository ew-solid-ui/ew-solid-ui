import {
  For,
  Show,
  createEffect,
  createMemo,
  createSignal,
  onCleanup,
  onMount,
  splitProps,
  untrack,
  type JSX,
} from 'solid-js'
import {
  Avatar,
  Button,
  DatePicker,
  Icon,
  InputField,
  Select,
  Spin,
  cn,
  confirmDialog,
  toast,
  useLocale,
} from 'ew-solid-ui'

/** 班次时段 / Shift time range */
export interface ProDutyRosterShiftTime {
  start?: number
  end?: number
}

/** 班次预设：名称 + 默认时段 + 可选配色 / Shift preset: name, default range and optional colors */
export interface ProDutyRosterShiftPreset {
  /** 班次名称，同时作为单元格文案 / Shift name, also the cell label */
  name: string
  /** 默认时段，HH:mm:ss 格式 / Default range in HH:mm:ss format */
  time?: { start: string; end: string }
  /** 色块配色覆盖 / Cell color overrides */
  color?: { bg?: string; text?: string; border?: string }
}

/** 单元格班次 / One roster cell */
export interface ProDutyRosterShift {
  id?: number | string
  name: string
  time?: ProDutyRosterShiftTime
  /** 所属日期 YYYY-MM-DD / Owning date in YYYY-MM-DD */
  date?: string
  /** 本次新增 / Added in this draft */
  isAdd?: boolean
  /** 是否处于编辑中 / Currently being edited */
  isEdit?: boolean
  /** 本次编辑过 / Edited in this draft */
  isShowEdit?: boolean
  /** 本次删除过 / Deleted in this draft */
  isDelete?: boolean
}

/** 一行值班数据 / One roster row */
export interface ProDutyRosterRow {
  /** 唯一标识 / Unique key */
  username: string
  /** 显示名，缺省时回退到 username / Display name, falls back to username */
  name?: string
  /** 头像地址 / Avatar URL */
  avatar?: string
  /** 次要信息，例如邮箱 / Secondary text such as an email */
  email?: string
  shiftList?: ProDutyRosterShift[]
}

/** 发布数据：按日期聚合 / Publish payload grouped by date */
export interface ProDutyRosterSchedule {
  date: string
  shiftList: {
    name: string
    time: { start: number; end: number }
    username: string
  }[]
}

export interface ProDutyRosterProps {
  /** 受控日期 YYYY-MM-DD / Controlled date */
  value?: string
  /** 初始日期，默认今天 / Initial date, defaults to today */
  defaultValue?: string
  /** 日期切换回调 / Date change callback */
  onChange?: (date: string) => void
  /** 已保存的值班数据，作为恢复与重置的基线 / Committed roster data used as the restore baseline */
  dataSource?: ProDutyRosterRow[]
  /** 草稿变化回调 / Draft change callback */
  onDataChange?: (rows: ProDutyRosterRow[]) => void
  /** 发布回调；返回 Promise 时按钮进入 loading / Publish callback; a returned Promise drives the button loading state */
  onPublish?: (schedules: ProDutyRosterSchedule[]) => void | Promise<void>
  /** 展示天数，默认 14 / Number of day columns, defaults to 14 */
  days?: number
  /** 班次预设，默认早班 / 中班 / 晚班 / Shift presets; defaults to morning / noon / evening */
  shifts?: ProDutyRosterShiftPreset[]
  /** 是否显示搜索框，默认 true / Whether to show the search field, defaults to true */
  searchable?: boolean
  /** 搜索框占位文案 / Search placeholder */
  searchPlaceholder?: string
  /** 数据加载中 / Data loading state */
  loading?: boolean
  class?: string
}

interface EditorState {
  username: string
  date: string
  top: number
  left: number
}

/** 默认三班：名称取语言包，时段与配色固定 / Default three shifts; names come from locale, ranges and colors are fixed */
const createDefaultShifts = (names: {
  morning: string
  afternoon: string
  evening: string
}): ProDutyRosterShiftPreset[] => [
  {
    name: names.morning,
    time: { start: '08:00:00', end: '18:00:00' },
    color: { bg: '#e8f4fd', text: '#266efe', border: '#266efe' },
  },
  {
    name: names.afternoon,
    time: { start: '14:00:00', end: '23:00:00' },
    color: { bg: '#e8fffc', text: '#20cad4', border: '#20cad4' },
  },
  {
    name: names.evening,
    time: { start: '23:00:00', end: '08:00:00' },
    color: { bg: '#fffae8', text: '#fa9f25', border: '#fa9f25' },
  },
]

const DEFAULT_COLORS = [
  { bg: '#e8f4fd', text: '#266efe', border: '#266efe' },
  { bg: '#e8fffc', text: '#20cad4', border: '#20cad4' },
  { bg: '#fffae8', text: '#fa9f25', border: '#fa9f25' },
]

const pad = (value: number) => String(value).padStart(2, '0')

const today = () => {
  const date = new Date()
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

const parseYmd = (value?: string) => {
  const [year, month, day] = (value ?? '').split('-').map(Number)
  if (!year || !month || !day) return null
  return { year, month, day }
}

const addDays = (value: string, offset: number) => {
  const parsed = parseYmd(value)
  if (!parsed) return value
  const date = new Date(parsed.year, parsed.month - 1, parsed.day + offset)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

const weekdayOf = (value: string) => {
  const parsed = parseYmd(value)
  return parsed ? new Date(parsed.year, parsed.month - 1, parsed.day).getDay() : 0
}

const isWeekend = (value: string) => [0, 6].includes(weekdayOf(value))

/** 日期 + HH:mm:ss → 秒级时间戳 / Date + HH:mm:ss → epoch seconds */
const toTimestamp = (value: string, time: string) => {
  const parsed = parseYmd(value)
  if (!parsed) return 0
  const [hour, minute, second] = time.split(':').map(Number)
  return Math.floor(
    new Date(parsed.year, parsed.month - 1, parsed.day, hour || 0, minute || 0, second || 0).getTime() / 1000,
  )
}

/** 秒级时间戳 → HH:mm:ss / Epoch seconds → HH:mm:ss */
const formatStamp = (value?: number) => {
  if (!value) return ''
  const date = new Date(value * 1000)
  return `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

const cloneRows = (rows: ProDutyRosterRow[]) =>
  rows.map(row => ({
    ...row,
    shiftList: (row.shiftList ?? []).map(shift => ({ ...shift, time: { ...shift.time } })),
  }))

/** 把隔行数据按当前日期窗口对齐，缺失的格子补空 / Align rows to the current date window and fill missing cells */
const normalizeRows = (rows: ProDutyRosterRow[] | undefined, dates: string[]): ProDutyRosterRow[] =>
  (rows ?? []).map(row => {
    const shiftList: ProDutyRosterShift[] = dates.map(date => ({
      name: '',
      time: {},
      date,
      isAdd: false,
      isEdit: false,
      isShowEdit: false,
      isDelete: false,
    }))
    ;(row.shiftList ?? []).forEach((shift, index) => {
      const target = shift.date ? dates.indexOf(shift.date) : index
      if (target < 0 || target >= dates.length) return
      shiftList[target] = {
        ...shift,
        date: dates[target],
        time: { ...shift.time },
        isAdd: !!shift.isAdd,
        isEdit: !!shift.isEdit,
        isShowEdit: !!shift.isShowEdit,
        isDelete: !!shift.isDelete,
      }
    })
    return { ...row, shiftList }
  })

/**
 * 值班表：按日期列展开的排班网格，支持搜索、单元格编辑、变更标记、
 * 发布与恢复，是 pro-components 里的重业务型组件。
 * Duty roster: a date-column scheduling grid with search, inline editing, change markers,
 * publishing and restoring — the heavy business component of pro-components.
 */
export function ProDutyRoster(props: ProDutyRosterProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'value',
    'defaultValue',
    'onChange',
    'dataSource',
    'onDataChange',
    'onPublish',
    'days',
    'shifts',
    'searchable',
    'searchPlaceholder',
    'loading',
    'class',
  ])

  const text = () => t.pro
  const shifts = () =>
    local.shifts && local.shifts.length
      ? local.shifts
      : createDefaultShifts({
          morning: text().dutyRosterShiftMorning,
          afternoon: text().dutyRosterShiftAfternoon,
          evening: text().dutyRosterShiftEvening,
        })
  const dayCount = () => Math.max(1, local.days ?? 14)

  const [date, setDate] = createSignal(local.value ?? local.defaultValue ?? today())
  const days = createMemo(() =>
    Array.from({ length: dayCount() }, (_, index) => addDays(date(), index)),
  )

  const [rows, setRows] = createSignal<ProDutyRosterRow[]>([])
  const [baseline, setBaseline] = createSignal<ProDutyRosterRow[]>([])
  const [query, setQuery] = createSignal('')
  const [editor, setEditor] = createSignal<EditorState | null>(null)
  const [draftName, setDraftName] = createSignal('')
  const [draftEditing, setDraftEditing] = createSignal(false)
  const [draftTime, setDraftTime] = createSignal<ProDutyRosterShiftTime>({})
  const [publishing, setPublishing] = createSignal(false)

  // 外部日期变化时同步进来，避免和内部切换互相覆盖 / Sync an external date without fighting internal switches
  createEffect(() => {
    const external = local.value
    if (external === undefined) return
    untrack(() => {
      if (external !== date()) setDate(external)
    })
  })

  // dataSource 或日期窗口变化时重建草稿与基线；内容没变时不重置，避免覆盖正在编辑的草稿
  // Rebuild draft and baseline when dataSource or the date window changes; skip when the content is unchanged so edits survive
  let lastSignature = ''
  createEffect(() => {
    const dates = days()
    const source = local.dataSource ?? []
    const signature = `${dates.join('|')}::${JSON.stringify(source)}`
    if (signature === lastSignature) return
    lastSignature = signature
    const next = normalizeRows(source, dates)
    setRows(next)
    setBaseline(cloneRows(next))
  })

  const changeCount = createMemo(() =>
    rows().reduce(
      (total, row) =>
        total +
        (row.shiftList ?? []).filter(shift => shift.isAdd || shift.isShowEdit || shift.isDelete).length,
      0,
    ),
  )

  const visibleRows = createMemo(() => {
    const keyword = query().trim().toLowerCase()
    if (!keyword) return rows()
    return rows().filter(row =>
      [row.username, row.name, row.email].some(value => value?.toLowerCase().includes(keyword)),
    )
  })

  const displayName = (row: ProDutyRosterRow) => row.name ?? row.username

  const shiftOf = (username: string, day: string) =>
    rows()
      .find(row => row.username === username)
      ?.shiftList?.find(shift => shift.date === day)

  const shiftColor = (name: string) => {
    const index = shifts().findIndex(item => item.name === name)
    const fallback = DEFAULT_COLORS[(index < 0 ? 0 : index) % DEFAULT_COLORS.length]!
    const preset = index >= 0 ? shifts()[index] : undefined
    return {
      bg: preset?.color?.bg ?? fallback.bg,
      text: preset?.color?.text ?? fallback.text,
      border: preset?.color?.border ?? fallback.border,
    }
  }

  const shiftOptions = createMemo(() =>
    shifts().map(item => ({ label: item.name, value: item.name })),
  )

  const updateShift = (username: string, day: string, patch: Partial<ProDutyRosterShift>) => {
    const next = rows().map(row =>
      row.username !== username
        ? row
        : {
            ...row,
            shiftList: (row.shiftList ?? []).map(shift =>
              shift.date === day ? { ...shift, ...patch } : shift,
            ),
          },
    )
    setRows(next)
    local.onDataChange?.(next)
    return next
  }

  const openEditor = (event: MouseEvent, row: ProDutyRosterRow, day: string) => {
    const cell = (event.currentTarget as HTMLElement).closest(
      '.ew-duty-roster__cell',
    ) as HTMLElement | null
    const rect = cell?.getBoundingClientRect()
    const width = 320
    const viewportWidth = typeof window === 'undefined' ? 1280 : window.innerWidth
    const left = Math.max(8, Math.min(rect?.left ?? 8, viewportWidth - width - 8))
    const top = (rect?.bottom ?? 120) + 8
    const shift = shiftOf(row.username, day)
    setDraftName(shift?.name ?? '')
    // 编辑已有班次时沿用原时段，新建时等用户选择班次名称再带入预设时段
    // Reuse the existing range when editing; for a new shift the preset range is applied after a name is picked
    setDraftTime({ ...(shift?.time ?? {}) })
    setDraftEditing(!!shift?.name)
    setEditor({ username: row.username, date: day, top, left })
  }

  const closeEditor = () => setEditor(null)

  const editorRow = createMemo(() => {
    const current = editor()
    return current ? rows().find(row => row.username === current.username) : undefined
  })

  const draftTimeText = createMemo(() => {
    const { start, end } = draftTime()
    if (!start || !end) return ''
    return `${formatStamp(start)}~${formatStamp(end)}`
  })

  const handleNameChange = (name: string) => {
    setDraftName(name)
    const preset = shifts().find(item => item.name === name)
    const current = editor()
    if (!preset?.time || !current) {
      setDraftTime({})
      return
    }
    setDraftTime({
      start: toTimestamp(current.date, preset.time.start),
      end: toTimestamp(current.date, preset.time.end),
    })
  }

  const handleConfirm = () => {
    const current = editor()
    if (!current) return
    const name = draftName()
    if (!name) {
      toast.error(text().dutyRosterRequired)
      return
    }
    const existed = !!shiftOf(current.username, current.date)?.name
    updateShift(current.username, current.date, {
      name,
      date: current.date,
      time: {
        start: draftTime().start ?? 0,
        end: draftTime().end ?? 0,
      },
      isAdd: !existed,
      isEdit: false,
      isShowEdit: existed,
      isDelete: false,
    })
    closeEditor()
  }

  const handleDelete = (event: MouseEvent, username: string, day: string) => {
    // 阻止冒泡到单元格，避免删除后又被点击打开编辑器 / Stop bubbling so the cell does not reopen the editor
    event.stopPropagation()
    updateShift(username, day, {
      name: '',
      time: {},
      isAdd: false,
      isEdit: false,
      isShowEdit: false,
      isDelete: true,
    })
    const current = editor()
    if (current?.username === username && current.date === day) closeEditor()
  }

  const handleRestore = async () => {
    const ok = await confirmDialog({
      title: text().dutyRosterRestoreTitle,
      message: text().dutyRosterRestoreDesc,
      confirmText: t.confirm.confirm,
      cancelText: t.confirm.cancel,
    })
    if (!ok) return
    const snapshot = cloneRows(baseline())
    setRows(snapshot)
    setQuery('')
    local.onDataChange?.(snapshot)
  }

  const handleDateSelect = async (next: string) => {
    if (next === date()) return
    if (changeCount() > 0) {
      const ok = await confirmDialog({
        title: text().dutyRosterSwitchTitle,
        message: text().dutyRosterSwitchDesc,
        confirmText: t.confirm.confirm,
        cancelText: t.confirm.cancel,
      })
      if (!ok) return
    }
    setDate(next)
    setQuery('')
    local.onChange?.(next)
  }

  /** 把草稿按日期聚合成发布数据 / Aggregate the draft into the publish payload */
  const buildSchedules = (): ProDutyRosterSchedule[] =>
    days().map(day => ({
      date: day,
      shiftList: rows().flatMap(row => {
        const shift = row.shiftList?.find(item => item.date === day && item.name)
        if (!shift?.name) return []
        return [
          {
            name: shift.name,
            time: { start: shift.time?.start ?? 0, end: shift.time?.end ?? 0 },
            username: row.username,
          },
        ]
      }),
    }))

  const handlePublish = async () => {
    const schedules = buildSchedules()
    setPublishing(true)
    try {
      await local.onPublish?.(schedules)
      const cleaned = rows().map(row => ({
        ...row,
        shiftList: (row.shiftList ?? []).map(shift => ({
          ...shift,
          isAdd: false,
          isEdit: false,
          isShowEdit: false,
          isDelete: false,
        })),
      }))
      setRows(cleaned)
      setBaseline(cloneRows(cleaned))
      toast.success(text().dutyRosterPublishSuccess)
    } catch {
      toast.error(text().dutyRosterPublishFailed)
    } finally {
      setPublishing(false)
    }
  }

  let panelEl: HTMLDivElement | undefined

  // 点击面板与下拉浮层之外时关闭编辑器 / Close the editor when clicking outside the panel and its dropdowns
  const handleDocumentMouseDown = (event: MouseEvent) => {
    if (!editor()) return
    const target = event.target as HTMLElement | null
    if (!target) return
    if (panelEl?.contains(target)) return
    if (target.closest?.('[class*="ewcp-"], [class*="ew-select"]')) return
    closeEditor()
  }

  const handleKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') closeEditor()
  }

  onMount(() => {
    document.addEventListener('mousedown', handleDocumentMouseDown)
    document.addEventListener('keydown', handleKeydown)
    window.addEventListener('resize', closeEditor)
    // 清理必须留在 onMount 内：服务端渲染也会执行 onCleanup，那里没有 document
    // Keep the cleanup inside onMount: SSR also runs onCleanup, where document does not exist
    onCleanup(() => {
      document.removeEventListener('mousedown', handleDocumentMouseDown)
      document.removeEventListener('keydown', handleKeydown)
      window.removeEventListener('resize', closeEditor)
    })
  })

  const badgeOf = (shift: ProDutyRosterShift) =>
    shift.isShowEdit
      ? { kind: 'edit', label: text().dutyRosterEdit }
      : shift.isAdd
        ? { kind: 'add', label: text().dutyRosterAdd }
        : shift.isDelete
          ? { kind: 'delete', label: text().dutyRosterDelete }
          : null

  return (
    <div class={cn('ew-duty-roster', local.class)}>
      <div class="ew-duty-roster__toolbar">
        <div class="ew-duty-roster__toolbar-left">
          <Show when={local.searchable !== false}>
            <InputField
              class="ew-duty-roster__search"
              value={query()}
              placeholder={local.searchPlaceholder ?? text().dutyRosterSearch}
              onInput={value => setQuery(value)}
            />
          </Show>
          <DatePicker
            class="ew-duty-roster__date"
            value={date()}
            onSelect={value => void handleDateSelect(value)}
          />
        </div>
        <div class="ew-duty-roster__toolbar-right">
          <Button onClick={() => void handleRestore()}>{text().dutyRosterRestore}</Button>
          <Button variant="primary" disabled={publishing()} onClick={() => void handlePublish()}>
            {text().dutyRosterPublish(changeCount())}
          </Button>
        </div>
      </div>

      <Spin spinning={!!local.loading}>
        <div
          class="ew-duty-roster__grid"
          style={{
            'grid-template-columns': `200px repeat(${dayCount()}, minmax(96px, 1fr))`,
          }}
        >
          <div class="ew-duty-roster__cell ew-duty-roster__cell--corner" />
          <For each={days()}>
            {day => (
              <div
                class={cn(
                  'ew-duty-roster__cell',
                  'ew-duty-roster__cell--head',
                  isWeekend(day) && 'is-weekend',
                )}
              >
                <p class="ew-duty-roster__day">{day.slice(5)}</p>
                <p class="ew-duty-roster__week">
                  {text().dutyRosterWeekdays[weekdayOf(day)] ?? ''}
                </p>
              </div>
            )}
          </For>

          <For each={visibleRows()}>
            {row => (
              <>
                <div class="ew-duty-roster__cell ew-duty-roster__cell--user">
                  <Avatar src={row.avatar} text={displayName(row).slice(0, 1)} size="sm" />
                  <div class="ew-duty-roster__user">
                    <span class="ew-duty-roster__user-name">{displayName(row)}</span>
                    <span class="ew-duty-roster__user-email">{row.email ?? row.username}</span>
                  </div>
                </div>
                <For each={row.shiftList ?? []}>
                  {(shift, index) => {
                    const day = () => days()[index()] ?? ''
                    const badge = () => badgeOf(shift)
                    return (
                      <div
                        class={cn(
                          'ew-duty-roster__cell',
                          isWeekend(day()) && 'is-weekend',
                          shift.name && 'has-shift',
                        )}
                      >
                        <Show
                          when={shift.name}
                          fallback={
                            <Button
                              variant="plain"
                              class="ew-duty-roster__add"
                              aria-label={text().dutyRosterAddShift}
                              onClick={event => openEditor(event, row, day())}
                            >
                              <Icon name="plus" size="sm" />
                            </Button>
                          }
                        >
                          <span
                            class="ew-duty-roster__block-wrap"
                            style={
                              {
                                '--ew-duty-roster-shift-bg': shiftColor(shift.name).bg,
                                '--ew-duty-roster-shift-color': shiftColor(shift.name).text,
                                '--ew-duty-roster-shift-border': shiftColor(shift.name).border,
                              } as JSX.CSSProperties
                            }
                          >
                            <Button
                              variant="plain"
                              class="ew-duty-roster__block"
                              title={text().dutyRosterEditHint}
                              onClick={event => openEditor(event, row, day())}
                            >
                              {shift.name}
                            </Button>
                          </span>
                          <Button
                            variant="plain"
                            class="ew-duty-roster__delete"
                            aria-label={text().dutyRosterDeleteShift}
                            onClick={event => handleDelete(event, row.username, day())}
                          >
                            <Icon name="trash" size="sm" />
                          </Button>
                        </Show>
                        <Show when={badge()}>
                          {item => (
                            <span
                              class={cn(
                                'ew-duty-roster__badge',
                                `ew-duty-roster__badge--${item().kind}`,
                              )}
                            >
                              {item().label}
                            </span>
                          )}
                        </Show>
                      </div>
                    )
                  }}
                </For>
              </>
            )}
          </For>
        </div>
      </Spin>

      <Show when={!visibleRows().length}>
        <div class="ew-duty-roster__empty">{text().dutyRosterEmpty}</div>
      </Show>

      <Show when={editor()}>
        <div
          ref={el => {
            panelEl = el
          }}
          class="ew-duty-roster__editor"
          role="dialog"
          aria-label={draftEditing() ? text().dutyRosterEditShift : text().dutyRosterAddShift}
          style={{ top: `${editor()!.top}px`, left: `${editor()!.left}px` }}
        >
          <div class="ew-duty-roster__editor-head">
            <span>{draftEditing() ? text().dutyRosterEditShift : text().dutyRosterAddShift}</span>
            <Button variant="text" size="sm" aria-label={t.modal.close} onClick={closeEditor}>
              <Icon name="close" size="sm" />
            </Button>
          </div>
          <label class="ew-duty-roster__editor-field">
            <span class="ew-duty-roster__editor-label">{text().dutyRosterShiftName}</span>
            <Select
              value={draftName()}
              options={shiftOptions()}
              placeholder={text().dutyRosterShiftName}
              onSelect={handleNameChange}
              full
            />
          </label>
          <label class="ew-duty-roster__editor-field">
            <span class="ew-duty-roster__editor-label">{text().dutyRosterShiftTime}</span>
            <InputField value={draftTimeText()} readonly placeholder="--" />
          </label>
          <label class="ew-duty-roster__editor-field">
            <span class="ew-duty-roster__editor-label">{text().dutyRosterShiftPerson}</span>
            <InputField
              value={editorRow() ? displayName(editorRow()!) : ''}
              readonly
              placeholder="--"
            />
          </label>
          <div class="ew-duty-roster__editor-actions">
            <Button onClick={closeEditor}>{text().dutyRosterCancel}</Button>
            <Button variant="primary" onClick={handleConfirm}>
              {text().dutyRosterConfirm}
            </Button>
          </div>
        </div>
      </Show>
    </div>
  )
}