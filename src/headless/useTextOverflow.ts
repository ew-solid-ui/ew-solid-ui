import { createEffect, createSignal, onCleanup } from 'solid-js'
import { canUseDOM, isTextTruncated } from '@ew-color-picker/utils'

export interface TextOverflowOptions {
  /** 多行省略：改为比较 scrollHeight 与 clientHeight / Multi-line: compare scrollHeight with clientHeight */
  multiline?: () => boolean
}

/**
 * 文本是否已被截断。单行复用 `@ew-color-picker/utils` 的 `isTextTruncated`（Range 量内容宽度），
 * 多行的 `-webkit-line-clamp` 不会让 scrollWidth 溢出，只能比高度。
 * Whether the text is truncated. Single-line reuses `isTextTruncated` from
 * `@ew-color-picker/utils`, which measures the content through a Range; multi-line
 * `-webkit-line-clamp` keeps scrollWidth inside, so only the height tells.
 *
 * 尺寸变化由 ResizeObserver 兜底，文本变化不改变元素尺寸，另用 MutationObserver 触发重算。
 * ResizeObserver covers size changes; text changes keep the box size, so a MutationObserver
 * recomputes on content edits.
 */
export function useTextOverflow(
  target: () => HTMLElement | undefined,
  options: TextOverflowOptions = {},
): () => boolean {
  const [truncated, setTruncated] = createSignal(false)

  createEffect(() => {
    const element = target()
    const multiline = options.multiline?.() ?? false
    if (!canUseDOM() || !element) {
      setTruncated(false)
      return
    }

    const measure = () => {
      setTruncated(
        multiline
          ? element.scrollHeight > element.clientHeight + 1
          : isTextTruncated(element),
      )
    }

    measure()

    const observers: { disconnect: () => void }[] = []
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(measure)
      observer.observe(element)
      observers.push(observer)
    }
    if (typeof MutationObserver !== 'undefined') {
      const observer = new MutationObserver(measure)
      observer.observe(element, { childList: true, characterData: true, subtree: true })
      observers.push(observer)
    }
    onCleanup(() => observers.forEach(observer => observer.disconnect()))
  })

  return truncated
}
