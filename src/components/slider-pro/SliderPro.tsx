import { For, Index, Show, createEffect, createMemo, createSignal, onCleanup, splitProps, type JSX } from 'solid-js'
import { clamp, isFunction, isNumber, isShallowObject, isString, off, on } from '@ew-color-picker/utils'
import { Tooltip, type TooltipPlacement } from '../tooltip'
import { cn } from '../../utils/cn'
import { canUseDOM } from '../../utils/dom'

export type SliderProValue = number | number[]
export type SliderProOrientation = 'horizontal' | 'vertical'

/** 刻度标签：可直接给节点，也可给 { label, style } / Mark label: either a node or a { label, style } object */
export type SliderProMarkValue =
  | JSX.Element
  | string
  | number
  | { label?: JSX.Element; style?: JSX.CSSProperties }

export type SliderProMarks = Record<string | number, SliderProMarkValue>

export interface SliderProRangeOptions {
  /** 区间整体可拖动（不能与多节点编辑同时使用） / Drag the whole range as one block (cannot be combined with multi-handle editing) */
  draggableTrack?: boolean
}

export interface SliderProTooltipConfig {
  /** true 常显、false 常隐；不设置时拖动与悬浮时显示 / true always shows, false never; when unset, shows while dragging and hovering */
  open?: boolean
  placement?: TooltipPlacement
  /** 返回值展示在 Tooltip 中，返回 null 隐藏 Tooltip；默认直接显示数值 / Render the returned content in the tooltip; null hides it; shows the raw value by default */
  formatter?: ((value: number) => JSX.Element | null) | null
}

/** antd 语义化结构的插槽名 / Slot names mirroring antd's semantic structure */
export type SliderProSlot = 'root' | 'rail' | 'track' | 'tracks' | 'handle'
type SlotRecord<T> = Partial<Record<SliderProSlot, T>>

export interface SliderProProps {
  /** 受控值；range 模式下为数组 / Controlled value; an array in range mode */
  value?: SliderProValue
  /** 非受控初始值 / Uncontrolled initial value */
  defaultValue?: SliderProValue
  min?: number
  max?: number
  /** 步长；传 null 时只能取 marks、min、max / Step size; when null, only marks, min and max are selectable */
  step?: number | null
  /** 双滑块 / 多节点模式 / Dual-handle / multi-handle mode */
  range?: boolean | SliderProRangeOptions
  /** 排列方向 / Orientation */
  orientation?: SliderProOrientation
  /** @deprecated 使用 orientation，两者同时存在时以 orientation 为准 / Use orientation; when both are set, orientation wins */
  vertical?: boolean
  /** 反向坐标轴 / Reverse the axis */
  reverse?: boolean
  disabled?: boolean
  /** 是否允许键盘操作，默认 true / Whether keyboard control is enabled, defaults to true */
  keyboard?: boolean
  /** 是否在步长位置显示圆点 / Whether to render dots at each step */
  dots?: boolean
  /** marks 非空时有效：true 表示值包含区间，false 表示并列 / Effective when marks exist: true fills the range, false shows standalone dots */
  included?: boolean
  marks?: SliderProMarks
  tooltip?: SliderProTooltipConfig
  class?: string
  classNames?: SlotRecord<string> | ((info: { props: SliderProProps }) => SlotRecord<string>)
  styles?: SlotRecord<JSX.CSSProperties> | ((info: { props: SliderProProps }) => SlotRecord<JSX.CSSProperties>)
  onChange?: (value: SliderProValue) => void
  onChangeComplete?: (value: SliderProValue) => void
}

interface MarkItem {
  value: number
  label?: JSX.Element
  style?: JSX.CSSProperties
}

type PointItem = MarkItem

interface TrackSegment {
  from: number
  to: number
}

type DragState =
  | { kind: 'handle'; index: number }
  | { kind: 'track'; startValue: number; startValues: number[] }

/** 计算数字的小数位数，用于步长吸附时的浮点收敛 / Count decimal places for float convergence when snapping to steps */
const getPrecision = (value: number): number => {
  const text = String(value)
  if (text.includes('e-')) return Number(text.split('e-')[1]) || 0
  const dot = text.indexOf('.')
  return dot < 0 ? 0 : text.length - dot - 1
}

const isMarkObject = (raw: SliderProMarkValue): raw is { label?: JSX.Element; style?: JSX.CSSProperties } =>
  isShallowObject(raw) && !Array.isArray(raw)

/** 滑块：自定义双滑块 / 多节点 / 刻度 / 键盘与指针交互，API 对齐 antd Slider / Slider: custom dual-handle, multi-handle, marks, keyboard and pointer interaction with an antd-compatible API */
export function SliderPro(props: SliderProProps) {
  const [local] = splitProps(props, [
    'value',
    'defaultValue',
    'min',
    'max',
    'step',
    'range',
    'orientation',
    'vertical',
    'reverse',
    'disabled',
    'keyboard',
    'dots',
    'included',
    'marks',
    'tooltip',
    'class',
    'classNames',
    'styles',
    'onChange',
    'onChangeComplete',
  ])

  const min = () => local.min ?? 0
  const max = () => local.max ?? 100
  const stepValue = () => (local.step === null ? null : (local.step ?? 1))
  const isRange = () => Boolean(local.range)
  const isVertical = () =>
    (local.orientation ?? (local.vertical ? 'vertical' : 'horizontal')) === 'vertical'
  const draggableTrack = () =>
    isShallowObject(local.range) && Boolean(local.range.draggableTrack)

  const pickSlot = <T,>(source: SlotRecord<T> | ((info: { props: SliderProProps }) => SlotRecord<T>) | undefined, slot: SliderProSlot) =>
    isFunction(source) ? source({ props })[slot] : source?.[slot]
  const slotClass = (slot: SliderProSlot) => pickSlot(local.classNames, slot)
  const slotStyle = (slot: SliderProSlot) => pickSlot(local.styles, slot)

  const precision = createMemo(() =>
    Math.max(getPrecision(stepValue() ?? 1), getPrecision(min()), getPrecision(max())),
  )

  const roundValue = (value: number) => {
    const factor = 10 ** precision()
    return Math.round(value * factor) / factor
  }

  /** 合法输入值：step=null 时收敛到 0 位小数之外不再取整 / Valid input value: beyond 0 decimals no rounding is applied when step is null */
  const normalizeNumber = (value: number) => {
    const bounded = clamp(value, min(), max())
    return stepValue() === null ? bounded : roundValue(bounded)
  }

  const markItems = createMemo<MarkItem[]>(() => {
    const marks = local.marks
    if (!marks) return []
    const items: MarkItem[] = []
    for (const key of Object.keys(marks)) {
      const value = Number(key)
      if (!Number.isFinite(value) || value < min() || value > max()) continue
      const raw = marks[key]
      if (isNumber(raw) || isString(raw)) items.push({ value, label: String(raw) })
      else if (isMarkObject(raw)) items.push({ value, label: raw.label, style: raw.style })
      else items.push({ value, label: raw })
    }
    return items.sort((a, b) => a.value - b.value)
  })

  const markValues = createMemo(() => markItems().map(item => item.value))

  const allowedValues = () => {
    const list = [min(), max(), ...markValues()]
    return [...new Set(list)].sort((a, b) => a - b)
  }

  const nearestIndex = (list: number[], value: number) => {
    let best = 0
    for (let i = 1; i < list.length; i += 1) {
      if (Math.abs(list[i] - value) < Math.abs(list[best] - value)) best = i
    }
    return best
  }

  const snap = (value: number) => {
    const size = stepValue()
    if (size === null) {
      const candidates = allowedValues()
      return candidates[nearestIndex(candidates, clamp(value, min(), max()))]
    }
    if (!(size > 0)) return normalizeNumber(value)
    return normalizeNumber(min() + Math.round((clamp(value, min(), max()) - min()) / size) * size)
  }

  const fallbackValues = () => (isRange() ? [min(), min()] : [min()])

  const normalize = (source: SliderProValue | undefined): number[] => {
    const list: number[] = []
    if (isNumber(source)) list.push(source)
    else if (Array.isArray(source)) {
      for (const item of source) if (isNumber(item) && Number.isFinite(item)) list.push(item)
    }
    const bounded = (list.length ? list : fallbackValues()).map(normalizeNumber)
    if (!isRange()) return [bounded[0]]
    if (bounded.length === 1) return [bounded[0], bounded[0]]
    return [...bounded].sort((a, b) => a - b)
  }

  const [inner, setInner] = createSignal<number[]>(normalize(props.value ?? props.defaultValue))
  const values = createMemo(() => normalize(inner()))

  // 受控值变化时回写内部状态；拖动过程中内部状态先行为准，保证父级不更新也能跟手 / Sync controlled values into internal state; during a drag the internal state leads so the handle follows even if the parent does not update
  createEffect(() => {
    const value = local.value
    if (value === undefined) return
    setInner(normalize(value))
  })

  const emitValue = (list: number[]): SliderProValue => (isRange() ? [...list] : list[0])

  const sameValues = (a: number[], b: number[]) =>
    a.length === b.length && a.every((item, index) => item === b[index])

  const applyValues = (next: number[], complete = false) => {
    const normalized = isRange() ? [...next].sort((a, b) => a - b) : [next[0]]
    const current = values()
    const changed = !sameValues(normalized, current)
    if (changed) {
      setInner(normalized)
      local.onChange?.(emitValue(normalized))
    }
    if (complete) local.onChangeComplete?.(emitValue(normalized))
  }

  const fractionOf = (value: number) => {
    const span = max() - min()
    return span ? clamp((value - min()) / span, 0, 1) : 0
  }
  const visualOf = (value: number) => (local.reverse ? 1 - fractionOf(value) : fractionOf(value))

  const positionStyle = (value: number): JSX.CSSProperties =>
    isVertical() ? { bottom: `${visualOf(value) * 100}%` } : { left: `${visualOf(value) * 100}%` }

  const segmentStyle = (segment: TrackSegment): JSX.CSSProperties => {
    const start = visualOf(segment.from) * 100
    const end = visualOf(segment.to) * 100
    const offset = Math.min(start, end)
    const size = Math.abs(end - start)
    return isVertical()
      ? { bottom: `${offset}%`, height: `${size}%` }
      : { left: `${offset}%`, width: `${size}%` }
  }

  const trackSegments = createMemo<TrackSegment[]>(() => {
    if (local.included === false) return []
    const list = values()
    if (!isRange()) return [{ from: min(), to: list[0] }]
    const segments: TrackSegment[] = []
    for (let i = 0; i < list.length - 1; i += 1) segments.push({ from: list[i], to: list[i + 1] })
    return segments
  })

  const pointList = createMemo<PointItem[]>(() => {
    const map = new Map<number, MarkItem>()
    if (local.dots) {
      const size = stepValue()
      if (size !== null && size > 0) {
        const total = Math.floor((max() - min()) / size + 1e-9)
        for (let i = 0; i <= total; i += 1) {
          const value = roundValue(min() + i * size)
          if (value <= max() + 1e-9) map.set(value, { value })
        }
        const edge = roundValue(max())
        if (!map.has(edge)) map.set(edge, { value: edge })
      }
    }
    for (const item of markItems()) map.set(item.value, item)
    return [...map.values()].sort((a, b) => a.value - b.value)
  })

  let railEl: HTMLDivElement | undefined
  const handleEls: HTMLElement[] = []
  const [dragState, setDragState] = createSignal<DragState | null>(null)
  const [hoverIndex, setHoverIndex] = createSignal<number | null>(null)

  const pointToValue = (ratio: number) =>
    snap(min() + clamp(ratio, 0, 1) * (max() - min()))

  const valueFromPointer = (clientX: number, clientY: number) => {
    const element = railEl
    if (!element) return values()[0]
    const rect = element.getBoundingClientRect()
    let ratio = 0
    if (isVertical()) ratio = rect.height ? 1 - (clientY - rect.top) / rect.height : 0
    else ratio = rect.width ? (clientX - rect.left) / rect.width : 0
    if (local.reverse) ratio = 1 - ratio
    return pointToValue(ratio)
  }

  const clampForHandle = (index: number, value: number) => {
    const list = values()
    if (!isRange()) return clamp(value, min(), max())
    const lower = index > 0 ? list[index - 1] : min()
    const upper = index < list.length - 1 ? list[index + 1] : max()
    return clamp(value, lower, upper)
  }

  const updateHandle = (index: number, value: number) => {
    const bounded = clampForHandle(index, value)
    const list = [...values()]
    if (list[index] === bounded) return
    list[index] = bounded
    applyValues(list)
  }

  const updateTrack = (state: Extract<DragState, { kind: 'track' }>, value: number) => {
    let delta = value - state.startValue
    const start = state.startValues[0]
    const end = state.startValues[state.startValues.length - 1]
    if (start + delta < min()) delta = min() - start
    else if (end + delta > max()) delta = max() - end
    applyValues(state.startValues.map(item => clamp(item + delta, min(), max())))
  }

  function detachWindow() {
    off(window, 'pointermove', onWindowPointerMove as EventListener)
    off(window, 'pointerup', onWindowPointerUp)
    off(window, 'pointercancel', onWindowPointerUp)
  }

  function onWindowPointerMove(event: PointerEvent) {
    const state = dragState()
    if (!state) return
    const value = valueFromPointer(event.clientX, event.clientY)
    if (state.kind === 'handle') updateHandle(state.index, value)
    else updateTrack(state, value)
  }

  function onWindowPointerUp() {
    if (!dragState()) return
    detachWindow()
    setDragState(null)
    local.onChangeComplete?.(emitValue(values()))
  }

  function attachWindow() {
    on(window, 'pointermove', onWindowPointerMove as EventListener)
    on(window, 'pointerup', onWindowPointerUp)
    on(window, 'pointercancel', onWindowPointerUp)
  }

  const focusHandle = (index: number) => handleEls[index]?.focus({ preventScroll: true })

  function onHandlePointerDown(index: number, event: PointerEvent) {
    if (local.disabled) return
    event.preventDefault()
    event.stopPropagation()
    focusHandle(index)
    setDragState({ kind: 'handle', index })
    attachWindow()
  }

  function onRootPointerDown(event: PointerEvent) {
    if (local.disabled) return
    if (event.button !== 0 && event.pointerType === 'mouse') return
    const target = event.target as HTMLElement | null
    if (target?.closest('.ew-slider-pro__handle')) return
    const value = valueFromPointer(event.clientX, event.clientY)
    const list = values()
    if (
      isRange() &&
      draggableTrack() &&
      list.length >= 2 &&
      value > list[0] &&
      value < list[list.length - 1]
    ) {
      event.preventDefault()
      setDragState({ kind: 'track', startValue: value, startValues: [...list] })
      attachWindow()
      return
    }
    // 点击轨道时最近的手柄跳到点击位置，并继续跟随指针 / A track click moves the nearest handle to that position and keeps following the pointer
    const index = nearestIndex(list, value)
    event.preventDefault()
    focusHandle(index)
    setDragState({ kind: 'handle', index })
    attachWindow()
    updateHandle(index, value)
  }

  function onHandleKeyDown(index: number, event: KeyboardEvent) {
    if (local.disabled || local.keyboard === false) return
    const list = values()
    const current = list[index]
    let next = current
    if (event.key === 'Home') next = min()
    else if (event.key === 'End') next = max()
    else {
      const direction =
        event.key === 'ArrowRight' || event.key === 'ArrowUp' || event.key === 'PageUp'
          ? 1
          : event.key === 'ArrowLeft' || event.key === 'ArrowDown' || event.key === 'PageDown'
            ? -1
            : 0
      if (!direction) return
      const factor = event.key === 'PageUp' || event.key === 'PageDown' ? 10 : 1
      if (stepValue() === null) {
        const candidates = allowedValues()
        const position = nearestIndex(candidates, current)
        next = candidates[clamp(position + direction * factor, 0, candidates.length - 1)]
      } else {
        next = snap(current + direction * (stepValue() as number) * factor)
      }
    }
    event.preventDefault()
    const bounded = clampForHandle(index, next)
    if (bounded === current) return
    const nextList = [...list]
    nextList[index] = bounded
    applyValues(nextList, true)
  }

  const tooltipConfig = () => local.tooltip ?? {}

  const tooltipContent = (value: number) => {
    const formatter = tooltipConfig().formatter
    if (formatter === null) return null
    return isFunction(formatter) ? formatter(value) : value
  }

  const tooltipVisible = (index: number) => {
    const config = dragState()
    if (tooltipConfig().formatter === null) return false
    if (tooltipConfig().open === true) return tooltipContent(values()[index]) != null
    if (tooltipConfig().open === false) return false
    return (config?.kind === 'handle' && config.index === index) || hoverIndex() === index
  }

  // 服务端渲染也会执行 onCleanup，而那里没有 window，只在浏览器侧解绑
  // SSR runs onCleanup too, where window does not exist, so only detach in the browser
  onCleanup(() => {
    if (canUseDOM()) detachWindow()
  })

  return (
    <div
      class={cn(
        'ew-slider-pro',
        isVertical() ? 'ew-slider-pro--vertical' : 'ew-slider-pro--horizontal',
        local.reverse && 'ew-slider-pro--reverse',
        local.disabled && 'ew-slider-pro--disabled',
        slotClass('root'),
        local.class,
      )}
      style={slotStyle('root')}
      onPointerDown={onRootPointerDown}
    >
      <div
        class="ew-slider-pro__rail"
        style={slotStyle('rail')}
        ref={element => {
          railEl = element
        }}
      />
      <div class={cn('ew-slider-pro__tracks', slotClass('tracks'))} style={slotStyle('tracks')}>
        <Index each={trackSegments()}>
          {segment => (
            <div
              class={cn('ew-slider-pro__track', slotClass('track'))}
              style={{ ...segmentStyle(segment()), ...(slotStyle('track') ?? {}) }}
            />
          )}
        </Index>
      </div>
      <Index each={values()}>
        {(value, index) => {
          const active = () => {
            const state = dragState()
            return state?.kind === 'handle' && state.index === index
          }
          return (
            <div
              class={cn(
                'ew-slider-pro__handle',
                active() && 'ew-slider-pro__handle--active',
                slotClass('handle'),
              )}
              style={{ ...positionStyle(value()), ...(slotStyle('handle') ?? {}) }}
              role="slider"
              tabindex={local.disabled ? -1 : 0}
              aria-valuemin={min()}
              aria-valuemax={max()}
              aria-valuenow={value()}
              aria-orientation={isVertical() ? 'vertical' : 'horizontal'}
              aria-disabled={local.disabled ? 'true' : undefined}
              ref={element => {
                handleEls[index] = element
              }}
              onPointerDown={event => onHandlePointerDown(index, event)}
              onKeyDown={event => onHandleKeyDown(index, event)}
              onMouseEnter={() => setHoverIndex(index)}
              onMouseLeave={() => setHoverIndex(null)}
            >
              <Tooltip
                content={tooltipContent(value()) ?? ''}
                visible={tooltipVisible(index)}
                trigger={[]}
                effect="dark"
                placement={tooltipConfig().placement ?? (isVertical() ? 'right' : 'top')}
                popperClass="ew-slider-pro__tooltip"
              >
                <div class="ew-slider-pro__dot" />
              </Tooltip>
            </div>
          )
        }}
      </Index>
      <Show when={pointList().length}>
        <div class="ew-slider-pro__marks">
          <For each={pointList()}>
            {point => (
              <div
                class={cn(
                  'ew-slider-pro__mark',
                  point.value === min() && 'ew-slider-pro__mark--first',
                  point.value === max() && 'ew-slider-pro__mark--last',
                )}
                style={positionStyle(point.value)}
              >
                <div class="ew-slider-pro__mark-dot" />
                <Show when={point.label !== undefined && point.label !== null}>
                  <div class="ew-slider-pro__mark-text" style={point.style}>
                    {point.label}
                  </div>
                </Show>
              </div>
            )}
          </For>
        </div>
      </Show>
    </div>
  )
}