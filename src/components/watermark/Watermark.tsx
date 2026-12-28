import { Show, createEffect, createMemo, createSignal, splitProps, type JSX } from 'solid-js'
import { cn } from '../../utils/cn'
import { canUseDOM } from '../../utils/dom'

export interface WatermarkProps {
  /** 文字水印，数组表示多行 / Text watermark; an array renders multiple lines */
  text?: string | string[]
  /** 图片水印（同源或 data URL） / Image watermark (same-origin URL or data URL) */
  image?: string
  /** 旋转角度，默认 -22 / Rotation angle, defaults to -22 */
  rotate?: number
  /** 横向与纵向间距 / Horizontal and vertical gaps */
  gap?: [number, number]
  fontSize?: number
  color?: string
  /** 整体透明度，默认 0.15 / Overall opacity, defaults to 0.15 */
  opacity?: number
  /** 固定的全屏水印 / Fixed fullscreen watermark */
  fullscreen?: boolean
  zIndex?: number
  class?: string
  children?: JSX.Element
}

const DEFAULT_GAP: [number, number] = [100, 100]

/** 水印：Canvas 生成平铺图，作为容器背景重复 / Watermark: Canvas paints a tile that repeats as the container background */
export function Watermark(props: WatermarkProps) {
  const [local] = splitProps(props, [
    'text',
    'image',
    'rotate',
    'gap',
    'fontSize',
    'color',
    'opacity',
    'fullscreen',
    'zIndex',
    'class',
    'children',
  ])
  const [url, setUrl] = createSignal('')
  const children = createMemo(() => local.children)

  const paint = (image?: HTMLImageElement) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const fontSize = local.fontSize ?? 14
    const gapX = (local.gap ?? DEFAULT_GAP)[0]
    const gapY = (local.gap ?? DEFAULT_GAP)[1]
    const radians = ((local.rotate ?? -22) * Math.PI) / 180
    const sin = Math.abs(Math.sin(radians))
    const cos = Math.abs(Math.cos(radians))

    let contentWidth = 0
    let contentHeight = 0
    let lines: string[] = []

    if (image) {
      contentWidth = image.width
      contentHeight = image.height
    } else {
      lines = (Array.isArray(local.text) ? local.text : [local.text ?? '']).filter(Boolean)
      ctx.font = `${fontSize}px ${getComputedStyle(document.body).fontFamily}`
      contentWidth = Math.max(...lines.map(line => ctx.measureText(line).width), 0)
      contentHeight = lines.length * fontSize * 1.5
    }

    canvas.width = Math.ceil(contentWidth * cos + contentHeight * sin + gapX)
    canvas.height = Math.ceil(contentWidth * sin + contentHeight * cos + gapY)

    // canvas 尺寸变化会重置上下文，需要重新设置样式 / Resizing the canvas resets its context, so the styles must be applied again
    ctx.translate(canvas.width / 2, canvas.height / 2)
    ctx.rotate(radians)
    ctx.globalAlpha = local.opacity ?? 0.15

    if (image) {
      ctx.drawImage(image, -image.width / 2, -image.height / 2)
    } else {
      ctx.font = `${fontSize}px ${getComputedStyle(document.body).fontFamily}`
      const color = local.color ?? '#000'
      // canvas 不认识 CSS 变量，传 var() 时回退到黑色 / Canvas cannot resolve CSS variables, so var() falls back to black
      ctx.fillStyle = color.includes('var(') ? '#000' : color
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      lines.forEach((line, index) => {
        ctx.fillText(line, 0, (index - (lines.length - 1) / 2) * fontSize * 1.5)
      })
    }

    setUrl(canvas.toDataURL('image/png'))
  }

  createEffect(() => {
    if (!canUseDOM()) return
    // 显式读取依赖，保证文本 / 间距 / 角度等变化时重绘 / Read the dependencies explicitly so text, gap, angle and similar changes trigger a repaint
    const source = local.image
    const text = local.text
    const fontSize = local.fontSize
    const gap = local.gap
    const rotate = local.rotate
    const color = local.color
    const opacity = local.opacity
    void text
    void fontSize
    void gap
    void rotate
    void color
    void opacity

    if (source) {
      const image = new Image()
      image.crossOrigin = 'anonymous'
      image.onload = () => paint(image)
      image.src = source
      return
    }
    paint()
  })

  return (
    <div
      class={cn(
        'ew-watermark',
        local.fullscreen && 'ew-watermark--fullscreen',
        local.class,
      )}
    >
      {/* children 是 JSX prop，Show 判断与插入各读一次会在水合阶段多建一份游离 DOM */}
      {/* children is a JSX prop; checking it in Show and inserting it separately would create a detached copy during hydration */}
      <Show when={children()}>{children()}</Show>
      <div
        class="ew-watermark__layer"
        aria-hidden="true"
        style={{
          'background-image': url() ? `url(${url()})` : undefined,
          'z-index': `${local.zIndex ?? 9}`,
        }}
      />
    </div>
  )
}
