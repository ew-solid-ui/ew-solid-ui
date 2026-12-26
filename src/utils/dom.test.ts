import { afterEach, describe, expect, it, vi } from 'vitest'
import { resolveElement, scrollTo } from './dom'

describe('resolveElement', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('解析选择器字符串 / resolves a selector string', () => {
    document.body.innerHTML = '<div id="host"></div>'
    expect(resolveElement('#host')).toBe(document.querySelector('#host'))
  })

  it('解析元素与访问器 / resolves elements and accessors', () => {
    const el = document.createElement('div')
    expect(resolveElement(el)).toBe(el)
    expect(resolveElement(() => el)).toBe(el)
  })

  it('未命中或为空时返回 undefined / returns undefined for misses and empty targets', () => {
    expect(resolveElement('#missing')).toBeUndefined()
    expect(resolveElement('#')).toBeUndefined()
    expect(resolveElement(null)).toBeUndefined()
    expect(resolveElement(() => null)).toBeUndefined()
  })
})

describe('scrollTo', () => {
  afterEach(() => {
    document.body.innerHTML = ''
    document.documentElement.scrollTop = 0
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('smooth 为 false 时直接写入 scrollTop，并还原内联 scroll-behavior', () => {
    const el = document.createElement('div')
    el.style.scrollBehavior = 'smooth'

    scrollTo({ target: el, top: 120, smooth: false })

    expect(el.scrollTop).toBe(120)
    expect(el.style.scrollBehavior).toBe('smooth')
  })

  it('默认交给原生平滑滚动', () => {
    const el = document.createElement('div')
    const nativeScrollTo = vi.fn()
    el.scrollTo = nativeScrollTo as unknown as HTMLElement['scrollTo']

    scrollTo({ target: el, top: 80 })

    expect(nativeScrollTo).toHaveBeenCalledWith({ top: 80, behavior: 'smooth' })
  })

  it('系统开启减少动态效果时降级为瞬时', () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList)
    const el = document.createElement('div')

    scrollTo({ target: el, top: 60 })

    expect(el.scrollTop).toBe(60)
  })

  it('传 duration 时逐帧缓动，结束时回调一次', () => {
    const el = document.createElement('div')
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => frames.push(cb))
    vi.stubGlobal('cancelAnimationFrame', () => {})
    let now = 0
    vi.spyOn(Date, 'now').mockImplementation(() => now)
    const onEnd = vi.fn()

    scrollTo({ target: el, top: 100, duration: 100, onEnd })
    expect(el.scrollTop).toBe(0)
    expect(onEnd).not.toHaveBeenCalled()

    now = 50
    frames.shift()?.(0)
    expect(el.scrollTop).toBe(50)

    now = 100
    frames.shift()?.(0)
    expect(el.scrollTop).toBe(100)
    expect(onEnd).toHaveBeenCalledTimes(1)
    expect(el.style.scrollBehavior).toBe('')
  })

  it('取消后停在当前位置，且不触发 onEnd', () => {
    const el = document.createElement('div')
    el.scrollTop = 10
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => frames.push(cb))
    const cancelFrame = vi.fn()
    vi.stubGlobal('cancelAnimationFrame', cancelFrame)
    let now = 0
    vi.spyOn(Date, 'now').mockImplementation(() => now)
    const onEnd = vi.fn()

    const cancel = scrollTo({ target: el, top: 100, duration: 100, onEnd })
    now = 50
    frames.shift()?.(0)
    const stopped = el.scrollTop

    cancel()

    expect(cancelFrame).toHaveBeenCalled()
    expect(el.scrollTop).toBe(stopped)
    expect(el.style.scrollBehavior).toBe('')
    expect(onEnd).not.toHaveBeenCalled()
  })

  it('不传 target 时滚动页面根元素', () => {
    const onEnd = vi.fn()

    scrollTo({ top: 30, duration: 0, onEnd })

    expect(document.documentElement.scrollTop).toBe(30)
    expect(onEnd).toHaveBeenCalledTimes(1)
  })

  it('target 支持选择器字符串', () => {
    document.body.innerHTML = '<div id="scroll-host"></div>'
    const el = document.querySelector('#scroll-host') as HTMLElement

    scrollTo({ target: '#scroll-host', top: 25, duration: 0 })

    expect(el.scrollTop).toBe(25)
  })

  it('只传 onEnd 时按 450ms 的默认时长滚动', () => {
    const el = document.createElement('div')
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => frames.push(cb))
    vi.stubGlobal('cancelAnimationFrame', () => {})
    let now = 0
    vi.spyOn(Date, 'now').mockImplementation(() => now)
    const onEnd = vi.fn()

    scrollTo({ target: el, top: 90, onEnd })

    now = 449
    frames.shift()?.(0)
    expect(onEnd).not.toHaveBeenCalled()

    now = 450
    frames.shift()?.(0)
    expect(el.scrollTop).toBe(90)
    expect(onEnd).toHaveBeenCalledTimes(1)
  })

  it('duration 为 0 时同步到位，不排下一帧', () => {
    const el = document.createElement('div')
    const raf = vi.fn()
    vi.stubGlobal('requestAnimationFrame', raf)
    const onEnd = vi.fn()

    scrollTo({ target: el, top: 40, duration: 0, onEnd })

    expect(el.scrollTop).toBe(40)
    expect(onEnd).toHaveBeenCalledTimes(1)
    expect(raf).not.toHaveBeenCalled()
  })

  it('结束与取消都会还原原有的内联 scroll-behavior', () => {
    const el = document.createElement('div')
    el.style.scrollBehavior = 'smooth'

    scrollTo({ target: el, top: 50, duration: 0 })

    expect(el.scrollTop).toBe(50)
    expect(el.style.scrollBehavior).toBe('smooth')
  })

  it('取消可以重复调用，且之后不再回调', () => {
    const el = document.createElement('div')
    vi.stubGlobal('requestAnimationFrame', () => 1)
    vi.stubGlobal('cancelAnimationFrame', () => {})
    const onEnd = vi.fn()

    const cancel = scrollTo({ target: el, top: 100, duration: 100, onEnd })
    cancel()
    expect(() => cancel()).not.toThrow()

    expect(el.style.scrollBehavior).toBe('')
    expect(onEnd).not.toHaveBeenCalled()
  })

  it('原生平滑路径返回空操作的取消函数', () => {
    const el = document.createElement('div')
    el.scrollTo = vi.fn() as unknown as HTMLElement['scrollTo']

    const cancel = scrollTo({ target: el, top: 10 })

    expect(() => cancel()).not.toThrow()
  })
})