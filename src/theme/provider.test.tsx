import { beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render, waitFor } from '@solidjs/testing-library'
import { ThemeProvider, useTheme } from './index'

let storageKey = 'ew-ui-theme'
let storageSeq = 0
const legacyCustomKey = () => `${storageKey}-custom`

/** 读取主题上下文的最小探针 / A minimal probe reading the theme context */
function Probe() {
  const { themeId, theme, vars, isDark, mode, custom, setCustom, setTheme, setMode, resetTheme } =
    useTheme()
  return (
    <div>
      <span data-testid="theme-id">{themeId()}</span>
      <span data-testid="mode">{mode()}</span>
      <span data-testid="dark">{String(theme().dark)}</span>
      <span data-testid="is-dark">{String(isDark())}</span>
      <span data-testid="paper">{String(vars()['--ew-paper'])}</span>
      <span data-testid="custom">{JSON.stringify(custom() ?? null)}</span>
      <button
        type="button"
        onClick={() => setCustom({ baseColor: '#ff0000', background: '#101010' })}
      >
        apply
      </button>
      <button type="button" onClick={() => setTheme('mint')}>
        preset
      </button>
      <button type="button" onClick={() => setMode('dark')}>
        dark-mode
      </button>
      <button type="button" onClick={resetTheme}>
        reset
      </button>
    </div>
  )
}

beforeEach(() => {
  // 管理器按 storageKey 共享状态，每个用例换一个 key 才能拿到干净的初值
  // The manager shares state by storageKey, so a fresh key per case keeps the initial value clean
  storageKey = `ew-ui-provider-${++storageSeq}`
  localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.removeAttribute('data-ew-dark')
  document.documentElement.removeAttribute('style')
})

const renderProvider = () =>
  render(() => (
    <ThemeProvider defaultTheme="classic" storageKey={storageKey}>
      <Probe />
    </ThemeProvider>
  ))

describe('ThemeProvider 自定义主题 / custom theme', () => {
  it('setCustom 推导全套变量、切到深色基底并持久化', async () => {
    const { getByText, getByTestId } = renderProvider()

    fireEvent.click(getByText('apply'))

    await waitFor(() => {
      expect(getByTestId('theme-id').textContent).toBe('custom')
    })
    expect(getByTestId('mode').textContent).toBe('custom')
    // 深色底色回落到 ink 基底，未推导的令牌由它兜底 / A dark base falls back to the ink baseline for underived tokens
    expect(document.documentElement.getAttribute('data-theme')).toBe('ink')
    expect(document.documentElement.style.getPropertyValue('--ew-accent')).toBe('#ff0000')
    expect(document.documentElement.style.getPropertyValue('--ew-paper')).toBe('#101010')
    expect(document.documentElement.hasAttribute('data-ew-dark')).toBe(true)
    expect(getByTestId('dark').textContent).toBe('true')
    expect(getByTestId('is-dark').textContent).toBe('true')
    expect(getByTestId('paper').textContent).toBe('#101010')

    const stored = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    expect(stored).toMatchObject({
      mode: 'custom',
      custom: { baseColor: '#ff0000', background: '#101010' },
    })
  })

  it('切回预设时移除自定义内联变量', async () => {
    const { getByText, getByTestId } = renderProvider()

    fireEvent.click(getByText('apply'))
    await waitFor(() => {
      expect(getByTestId('theme-id').textContent).toBe('custom')
    })

    fireEvent.click(getByText('preset'))

    await waitFor(() => {
      expect(getByTestId('theme-id').textContent).toBe('mint')
    })
    expect(document.documentElement.getAttribute('data-theme')).toBe('mint')
    expect(document.documentElement.hasAttribute('data-ew-dark')).toBe(false)
    expect(getByTestId('is-dark').textContent).toBe('false')
    expect(getByTestId('paper').textContent).toBe('#f2faf5')
    expect(document.documentElement.style.getPropertyValue('--ew-accent')).toBe('')
    expect(document.documentElement.style.getPropertyValue('--ew-paper')).toBe('')
  })

  it('setMode 清掉预设配色并切到对应基底', async () => {
    const { getByText, getByTestId } = renderProvider()

    fireEvent.click(getByText('dark-mode'))

    await waitFor(() => {
      expect(getByTestId('theme-id').textContent).toBe('dark')
    })
    expect(document.documentElement.getAttribute('data-theme')).toBe('ink')
    expect(document.documentElement.hasAttribute('data-ew-dark')).toBe(true)
  })

  it('resetTheme 回到默认主题并清空内联变量', async () => {
    const { getByText, getByTestId } = renderProvider()

    fireEvent.click(getByText('apply'))
    await waitFor(() => {
      expect(getByTestId('theme-id').textContent).toBe('custom')
    })

    fireEvent.click(getByText('reset'))

    await waitFor(() => {
      expect(getByTestId('theme-id').textContent).toBe('classic')
    })
    expect(document.documentElement.getAttribute('data-theme')).toBe('classic')
    expect(document.documentElement.style.getPropertyValue('--ew-accent')).toBe('')
    expect(getByTestId('custom').textContent).toBe('null')
  })

  it('不传 defaultTheme 时沿用存储里记住的明暗 / keeps the stored light-dark choice', async () => {
    localStorage.setItem(storageKey, JSON.stringify({ mode: 'dark', paletteId: null }))

    const { getByTestId } = render(() => (
      <ThemeProvider storageKey={storageKey}>
        <Probe />
      </ThemeProvider>
    ))

    await waitFor(() => {
      expect(getByTestId('mode').textContent).toBe('dark')
    })
    expect(document.documentElement.hasAttribute('data-ew-dark')).toBe(true)
  })

  it('迁移旧版 4 变量自定义主题 / migrates the legacy four-variable custom theme', async () => {
    localStorage.setItem(storageKey, 'custom')
    localStorage.setItem(
      legacyCustomKey(),
      JSON.stringify({ '--ew-accent': '#ff0000', '--ew-paper': '#101010', '--ew-ink': '#26221e' }),
    )

    const { getByTestId } = render(() => (
      <ThemeProvider storageKey={storageKey}>
        <Probe />
      </ThemeProvider>
    ))

    await waitFor(() => {
      expect(getByTestId('theme-id').textContent).toBe('custom')
    })
    expect(document.documentElement.style.getPropertyValue('--ew-accent')).toBe('#ff0000')
    expect(document.documentElement.style.getPropertyValue('--ew-paper')).toBe('#101010')
    expect(localStorage.getItem(legacyCustomKey())).toBeNull()
  })
})