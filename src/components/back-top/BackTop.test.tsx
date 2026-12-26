import { fireEvent, render } from '@solidjs/testing-library'
import { BackTop } from './BackTop'

describe('BackTop', () => {
  it('未达到可视高度时不渲染按钮', () => {
    const { queryByRole } = render(() => <BackTop visibilityHeight={400} />)
    expect(queryByRole('button')).toBeNull()
  })

  it('滚动超过阈值后显示按钮', () => {
    const target = document.createElement('div')
    document.body.appendChild(target)
    const { queryByRole } = render(() => (
      <BackTop target={() => target} visibilityHeight={100} />
    ))
    expect(queryByRole('button')).toBeNull()

    target.scrollTop = 200
    fireEvent.scroll(target)
    expect(queryByRole('button', { name: '回到顶部' })).toBeTruthy()
    document.body.removeChild(target)
  })

  it('点击按钮回到顶部并回调 onClick', () => {
    const target = document.createElement('div')
    target.scrollTop = 500
    const scrollTo = vi.fn()
    target.scrollTo = scrollTo as unknown as HTMLElement['scrollTo']
    document.body.appendChild(target)
    const onClick = vi.fn()

    const { getByRole } = render(() => (
      <BackTop target={() => target} onClick={onClick} />
    ))
    fireEvent.click(getByRole('button', { name: '回到顶部' }))
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
    document.body.removeChild(target)
  })

  it('smooth 为 false 时使用即时滚动', () => {
    const target = document.createElement('div')
    target.scrollTop = 500
    const scrollTo = vi.fn()
    target.scrollTo = scrollTo as unknown as HTMLElement['scrollTo']
    document.body.appendChild(target)

    const { getByRole } = render(() => (
      <BackTop target={() => target} smooth={false} />
    ))
    fireEvent.click(getByRole('button', { name: '回到顶部' }))
    // 即时滚动直接写 scrollTop，不走平滑滚动 API / Instant scroll writes scrollTop instead of calling scrollTo
    expect(scrollTo).not.toHaveBeenCalled()
    expect(target.scrollTop).toBe(0)
    document.body.removeChild(target)
  })

  it('duration 与 onEnd 交给逐帧滚动，结束时回调一次', () => {
    const target = document.createElement('div')
    target.scrollTop = 500
    const onEnd = vi.fn()
    document.body.appendChild(target)

    const { getByRole } = render(() => (
      <BackTop target={() => target} duration={0} onEnd={onEnd} />
    ))
    fireEvent.click(getByRole('button', { name: '回到顶部' }))

    expect(onEnd).toHaveBeenCalledTimes(1)
    expect(target.scrollTop).toBe(0)
    document.body.removeChild(target)
  })

  it('系统开启减少动态效果时直接定位，不调原生滚动', () => {
    vi.spyOn(window, 'matchMedia').mockReturnValue({ matches: true } as MediaQueryList)
    const target = document.createElement('div')
    target.scrollTop = 500
    const scrollTo = vi.fn()
    target.scrollTo = scrollTo as unknown as HTMLElement['scrollTo']
    document.body.appendChild(target)

    const { getByRole } = render(() => <BackTop target={() => target} />)
    fireEvent.click(getByRole('button', { name: '回到顶部' }))

    expect(scrollTo).not.toHaveBeenCalled()
    expect(target.scrollTop).toBe(0)
    document.body.removeChild(target)
  })

  it('即时滚动同样触发 onEnd，且 onClick 在滚动之后', () => {
    const target = document.createElement('div')
    target.scrollTop = 500
    document.body.appendChild(target)
    const onEnd = vi.fn()
    const onClick = vi.fn()

    const { getByRole } = render(() => (
      <BackTop target={() => target} smooth={false} onEnd={onEnd} onClick={onClick} />
    ))
    fireEvent.click(getByRole('button', { name: '回到顶部' }))

    expect(onEnd).toHaveBeenCalledTimes(1)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(onEnd.mock.invocationCallOrder[0]).toBeLessThan(onClick.mock.invocationCallOrder[0])
    document.body.removeChild(target)
  })

  it('未滚动到阈值时不渲染按钮，也不会触发滚动', () => {
    const target = document.createElement('div')
    target.scrollTop = 10
    const scrollTo = vi.fn()
    target.scrollTo = scrollTo as unknown as HTMLElement['scrollTo']
    document.body.appendChild(target)

    const { queryByRole } = render(() => (
      <BackTop target={() => target} visibilityHeight={400} />
    ))

    expect(queryByRole('button', { name: '回到顶部' })).toBeNull()
    expect(scrollTo).not.toHaveBeenCalled()
    document.body.removeChild(target)
  })
})
