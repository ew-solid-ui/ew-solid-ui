import { Show, createSignal, onCleanup, onMount, splitProps } from 'solid-js'
import { isFunction, off, on } from '@ew-color-picker/utils'
import { Button } from '../button'
import { Icon } from '../icon'
import { Skeleton } from '../skeleton'
import { useLocale } from '../../locale'
import { cn } from '../../utils/cn'
import { createFrameScheduler } from '../../utils/dom'
import { clamp } from '../../utils/number'
import { createSliderCaptchaImage } from './challenge'

export interface SliderCaptchaChallenge {
  /** 背景图地址 / Background image URL */
  background: string
  /** 拼图块图片地址 / Puzzle piece image URL */
  piece: string
  /** 拼图块初始的顶部偏移，默认 0 / Initial top offset of the piece, defaults to 0 */
  targetY?: number
  /** 业务标识，原样回传给 onFinish / Business token, passed back to onFinish unchanged */
  token?: string
}

export interface SliderCaptchaResult {
  /** 拼图块左侧偏移，0 起步，直接用于后端比对 / Left offset of the piece starting at 0, used directly for server-side comparison */
  x: number
  token: string
  /** 可拖动的最大值 / Maximum draggable value */
  max: number
}

export interface SliderCaptchaProps {
  /** 异步获取挑战，点击换图时重新调用 / Load a challenge asynchronously; called again on refresh */
  load?: () => Promise<SliderCaptchaChallenge>
  /** 原图：组件自动抠出拼图块并留下缺口，换图时重新随机制作 / Source image: the component cuts out the piece and leaves a gap, re-cut randomly on refresh */
  src?: string
  /** 静态挑战（没有 load / src 时使用） / Static challenge, used when load / src are absent */
  background?: string
  piece?: string
  targetY?: number
  token?: string
  /** 验证区宽度，默认 280 / Challenge width, defaults to 280 */
  width?: number
  /** 验证区高度，默认 150 / Challenge height, defaults to 150 */
  height?: number
  /** 拼图块边长，默认 50 / Piece edge length, defaults to 50 */
  pieceSize?: number
  disabled?: boolean
  /** 松手时回调，x 为拼图块左侧偏移 / Fired on release; x is the piece's left offset */
  onFinish?: (result: SliderCaptchaResult) => void
  /** 点击换图时额外回调 / Extra callback when the image is refreshed */
  onRefresh?: () => void
  class?: string
}

type Status = 'loading' | 'ready' | 'error'

/** 滑轨手柄宽度（px），与 slider-captcha.css 中的尺寸保持一致 / Track handle width in px, kept in sync with the sizes in slider-captcha.css */
const HANDLE_WIDTH = 40

/** 滑块验证：Pointer Events 拖动拼图块，松手后锁定并回传偏移量 / Slider captcha: drag the piece with Pointer Events, then lock and report the offset on release */
export function SliderCaptcha(props: SliderCaptchaProps) {
  const t = useLocale()
  const [local] = splitProps(props, [
    'load',
    'src',
    'background',
    'piece',
    'targetY',
    'token',
    'width',
    'height',
    'pieceSize',
    'disabled',
    'onFinish',
    'onRefresh',
    'class',
  ])

  const [status, setStatus] = createSignal<Status>('loading')
  const [background, setBackground] = createSignal('')
  const [piece, setPiece] = createSignal('')
  const [targetY, setTargetY] = createSignal(0)
  const [token, setToken] = createSignal('')
  const [offset, setOffset] = createSignal(0)
  const [dragging, setDragging] = createSignal(false)
  const [locked, setLocked] = createSignal(false)

  const width = () => local.width ?? 280
  const height = () => local.height ?? 150
  const pieceSize = () => local.pieceSize ?? 50
  /** 拼图块左上角允许的最大 X / Maximum allowed X of the piece's left edge */
  const max = () => Math.max(0, width() - pieceSize())
  const inactive = () => Boolean(local.disabled) || locked()

  let startX = 0
  let baseOffset = 0
  let pointerX = 0
  let requesting = false

  const scheduler = createFrameScheduler(() => {
    if (!dragging()) return
    setOffset(clamp(baseOffset + pointerX - startX, 0, max()))
  })

  const detach = () => {
    off(window, 'pointermove', onPointerMove as EventListener)
    off(window, 'pointerup', onPointerUp)
    off(window, 'pointercancel', onPointerUp)
  }

  const reset = () => {
    setOffset(0)
    setLocked(false)
    setDragging(false)
  }

  const applyChallenge = (challenge: SliderCaptchaChallenge) => {
    setBackground(challenge.background ?? '')
    setPiece(challenge.piece ?? '')
    setTargetY(challenge.targetY ?? 0)
    setToken(challenge.token ?? local.token ?? '')
    setStatus(challenge.background ? 'ready' : 'error')
  }

  const applyStatic = () => {
    setBackground(local.background ?? '')
    setPiece(local.piece ?? '')
    setTargetY(local.targetY ?? 0)
    setToken(local.token ?? '')
    setStatus(local.background ? 'ready' : 'error')
  }

  const load = async () => {
    reset()
    const loader = local.load
    const source = local.src
    if (!isFunction(loader) && !source) {
      applyStatic()
      return
    }
    setStatus('loading')
    requesting = true
    try {
      const challenge = isFunction(loader)
        ? await (loader as () => Promise<SliderCaptchaChallenge>)()
        : await createSliderCaptchaImage({
            src: source as string,
            width: width(),
            height: height(),
            pieceSize: pieceSize(),
          })
      applyChallenge(challenge)
    } catch {
      setStatus('error')
    } finally {
      requesting = false
    }
  }

  const refresh = () => {
    if (requesting || dragging()) return
    void load()
    local.onRefresh?.()
  }

  function onPointerMove(event: PointerEvent) {
    pointerX = event.clientX
    scheduler.schedule()
  }

  function onPointerUp() {
    if (!dragging()) return
    // 松手时把最后一帧的偏移立即落地，避免 rAF 未执行导致回传旧值 / Flush the last frame's offset on release so a pending rAF does not report a stale value
    scheduler.cancel()
    setOffset(clamp(baseOffset + pointerX - startX, 0, max()))
    detach()
    setDragging(false)
    setLocked(true)
    local.onFinish?.({ x: offset(), token: token(), max: max() })
  }

  const onPointerDown = (event: PointerEvent) => {
    if (inactive() || status() !== 'ready') return
    event.preventDefault()
    startX = event.clientX
    pointerX = event.clientX
    baseOffset = offset()
    setDragging(true)
    on(window, 'pointermove', onPointerMove as EventListener)
    on(window, 'pointerup', onPointerUp)
    on(window, 'pointercancel', onPointerUp)
  }

  /** 键盘：方向键微调偏移（不回调），Enter / 空格等同松手提交 / Keyboard: arrow keys nudge the offset (no callback); Enter / Space submits like releasing */
  const onKeyDown = (event: KeyboardEvent) => {
    if (inactive() || status() !== 'ready') return
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      const step = event.shiftKey ? 10 : 2
      setOffset(clamp(offset() + (event.key === 'ArrowRight' ? step : -step), 0, max()))
      return
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      setLocked(true)
      local.onFinish?.({ x: offset(), token: token(), max: max() })
    }
  }

  onMount(() => {
    void load()
    // 清理跟着 onMount 注册，服务端不执行 onMount，也就不会碰 window
    // Register the cleanup with onMount: the server never runs onMount, so window stays untouched
    onCleanup(() => {
      detach()
      scheduler.cancel()
    })
  })

  const percent = () => (max() ? (offset() / max()) * 100 : 0)
  const handleShift = () => (max() ? (offset() / max()) * Math.max(0, width() - HANDLE_WIDTH) : 0)

  return (
    <div
      class={cn(
        'ew-slider-captcha',
        inactive() && 'ew-slider-captcha--disabled',
        dragging() && 'ew-slider-captcha--dragging',
        local.class,
      )}
      style={{ width: `${width()}px` }}
      role="group"
      aria-label={t.sliderCaptcha.label}
    >
      <div class="ew-slider-captcha__canvas" style={{ height: `${height()}px` }}>
        <Show
          when={status() === 'ready'}
          fallback={
            <div class="ew-slider-captcha__placeholder" aria-busy={status() === 'loading'}>
              <Show when={status() === 'loading'}>
                <Skeleton block class="ew-slider-captcha__shimmer" />
              </Show>
              <span class="ew-slider-captcha__placeholder-text">
                {status() === 'loading' ? t.sliderCaptcha.loading : t.sliderCaptcha.failed}
              </span>
            </div>
          }
        >
          <div
            class="ew-slider-captcha__background"
            style={{ 'background-image': `url("${background()}")` }}
          />
          <img
            class="ew-slider-captcha__piece"
            src={piece()}
            alt=""
            draggable={false}
            style={{
              top: `${targetY()}px`,
              width: `${pieceSize()}px`,
              height: `${pieceSize()}px`,
              transform: `translateX(${offset()}px)`,
            }}
          />
        </Show>
      </div>

      <div
        class="ew-slider-captcha__track"
        role="slider"
        tabindex={0}
        aria-label={t.sliderCaptcha.handle}
        aria-valuemin={0}
        aria-valuemax={max()}
        aria-valuenow={Math.round(offset())}
        aria-disabled={inactive()}
        onPointerDown={onPointerDown}
        onKeyDown={onKeyDown}
      >
        <div class="ew-slider-captcha__fill" style={{ width: `${percent()}%` }} />
        <div
          class="ew-slider-captcha__handle"
          style={{ transform: `translateX(${handleShift()}px)` }}
        >
          <Icon name="chevron-right" size="sm" />
        </div>
        <Show when={!offset()}>
          <span class="ew-slider-captcha__hint">{t.sliderCaptcha.hint}</span>
        </Show>
      </div>

      <div class="ew-slider-captcha__footer">
        <Button
          variant="text"
          size="sm"
          class="ew-slider-captcha__refresh"
          aria-label={t.sliderCaptcha.refresh}
          disabled={dragging()}
          onClick={refresh}
        >
          <Icon name="refresh" size="sm" />
          {t.sliderCaptcha.refresh}
        </Button>
      </div>
    </div>
  )
}
