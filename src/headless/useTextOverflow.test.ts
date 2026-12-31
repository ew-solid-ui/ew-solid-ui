import { createRoot } from 'solid-js'
import { describe, expect, it } from 'vitest'
import { useTextOverflow } from './useTextOverflow'

const stub = (values: {
  scrollWidth: number
  offsetWidth: number
  scrollHeight?: number
  clientHeight?: number
}) => {
  const element = document.createElement('span')
  // isTextTruncated 没有子节点时直接返回 false，先补一个文本节点
  element.textContent = '很长很长的文案'
  for (const [key, value] of Object.entries(values)) {
    Object.defineProperty(element, key, { configurable: true, value })
  }
  return element
}

const measureOnce = (element: HTMLElement | undefined, multiline = false) => {
  let read = () => false
  const dispose = createRoot(dispose => {
    read = useTextOverflow(() => element, { multiline: () => multiline })
    return dispose
  })
  const result = read()
  dispose()
  return result
}

describe('useTextOverflow', () => {
  it('单行按 isTextTruncated 判断：scrollWidth 超出 offsetWidth 才算截断', () => {
    expect(measureOnce(stub({ scrollWidth: 200, offsetWidth: 100 }))).toBe(true)
    expect(measureOnce(stub({ scrollWidth: 100, offsetWidth: 100 }))).toBe(false)
  })

  it('多行比较 scrollHeight 与 clientHeight', () => {
    expect(
      measureOnce(
        stub({ scrollWidth: 100, offsetWidth: 100, scrollHeight: 200, clientHeight: 100 }),
        true,
      ),
    ).toBe(true)
    expect(
      measureOnce(
        stub({ scrollWidth: 100, offsetWidth: 100, scrollHeight: 100, clientHeight: 100 }),
        true,
      ),
    ).toBe(false)
  })

  it('没有目标元素时恒为 false', () => {
    expect(measureOnce(undefined)).toBe(false)
  })
})
