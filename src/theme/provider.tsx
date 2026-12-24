import { createEffect, createMemo, createSignal, onCleanup, type JSX } from 'solid-js'
import {
  createThemeManager,
  type CustomTheme,
  type ThemeManagerInstance,
  type ThemeMode,
  type ThemeState,
} from '@ew-color-picker/theme/core'
import { isString } from '@ew-color-picker/utils'
import { canUseDOM, resolveElement } from '../utils/dom'
import type { CssVar } from './tokens'
import { customBaseTheme, deriveCustomTheme } from './custom'
import {
  CUSTOM_THEME_ID,
  DEFAULT_THEME_ID,
  getPresetTheme,
  isPresetTheme,
  PRESET_THEMES,
  type Theme,
} from './themes'
import { ThemeContext, type ThemeContextValue } from './useTheme'

const DEFAULT_STORAGE_KEY = 'ew-ui-theme'
const DEFAULT_MODE: ThemeMode = 'light'

/** 自定义主题的中文名，与预设的 name 字段对齐 / Display name of the custom theme, mirroring the preset name field */
const CUSTOM_THEME_NAME = '自定义'

/** 判断 id 是不是明暗模式 / Whether the id is a light-dark mode */
export function isThemeMode(id: string): id is ThemeMode {
  return id === 'light' || id === 'dark' || id === 'system' || id === CUSTOM_THEME_ID
}

export interface ThemeProviderProps {
  children: JSX.Element
  /** 初始主题 id，优先级最高；不传则读 localStorage，再回退到 classic */
  defaultTheme?: string
  /** localStorage key，默认 ew-ui-theme（避免多应用共用组件库时串号） */
  storageKey?: string
  /** 主题属性写到的元素，默认 document.documentElement */
  target?: string | HTMLElement | (() => HTMLElement | undefined)
  /** 是否持久化到 localStorage，默认 true */
  persist?: boolean
}

function resolveTarget(target: ThemeProviderProps['target']): HTMLElement | undefined {
  const el = resolveElement(target)
  if (el) return el
  return canUseDOM() ? document.documentElement : undefined
}

/** 把主题应用到目标元素：只切 data-theme / data-ew-dark 两个属性 */
export function applyThemeAttribute(id: string, target?: ThemeProviderProps['target']): void {
  const el = resolveTarget(target)
  if (!el) return
  const theme = getPresetTheme(id)
  el.setAttribute('data-theme', theme.id)
  if (theme.dark) el.setAttribute('data-ew-dark', '')
  else el.removeAttribute('data-ew-dark')
}

/** 运行时覆写单个 CSS 变量（自定义主题的高级用法） */
export function setCssVar(name: CssVar, value: string, target?: HTMLElement): void {
  const el = target ?? resolveTarget(undefined)
  el?.style.setProperty(name, value)
}

/** 批量覆写 CSS 变量 */
export function setCssVars(vars: Partial<Record<CssVar, string>>, target?: HTMLElement): void {
  for (const [name, value] of Object.entries(vars)) {
    if (value !== undefined) setCssVar(name as CssVar, value, target)
  }
}

/** 移除运行时覆写的 CSS 变量，回落到主题里的值 */
export function removeCssVar(name: CssVar, target?: HTMLElement): void {
  const el = target ?? resolveTarget(undefined)
  el?.style.removeProperty(name)
}

/** vendor 主题包结构，交给管理器校验 id / Vendor preset shape, used by the manager to validate ids */
function toVendorThemes() {
  return PRESET_THEMES.map(theme => ({
    id: theme.id,
    name: theme.name,
    swatch: [theme.vars['--ew-accent'], theme.vars['--ew-card'], theme.vars['--ew-paper']].filter(
      isString,
    ),
    tokens: theme.vars as Record<string, string>,
    scheme: theme.dark ? ('dark' as const) : ('light' as const),
  }))
}

/**
 * vendor 管理器没有关闭持久化的开关，persist={false} 时把内部 persist 置空，
 * 读写仍走内存，刷新后回到默认值。
 * The vendor manager has no switch for persistence, so with persist={false} its internal
 * persist becomes a no-op: state stays in memory and resets on reload.
 */
function disablePersistence(manager: ThemeManagerInstance): void {
  ;(manager as unknown as { persist: () => void }).persist = () => {}
}

/**
 * 旧版存储：主键是纯主题 id 字符串，自定义的 4 个变量另存在 `-custom` 键里。
 * 读到后立刻清掉旧键，避免 vendor 按 JSON 解析时报错，也避免重复迁移。
 * Legacy storage kept a bare theme id under the main key and the four custom variables
 * under a `-custom` key. Both are removed right away so the vendor never tries to parse
 * the string as JSON and the migration does not run twice.
 */
function consumeLegacy(storageKey: string): { id: string; custom?: CustomTheme } | null {
  if (!canUseDOM()) return null
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw || raw.trim().startsWith('{')) return null
    const id = raw.trim()
    localStorage.removeItem(storageKey)
    if (id !== CUSTOM_THEME_ID) return { id }
    const customRaw = localStorage.getItem(`${storageKey}-custom`)
    localStorage.removeItem(`${storageKey}-custom`)
    if (!customRaw) return { id }
    const vars = JSON.parse(customRaw) as Record<string, unknown>
    const accent = isString(vars['--ew-accent']) ? vars['--ew-accent'] : undefined
    if (!accent) return { id }
    return {
      id,
      custom: {
        baseColor: accent,
        background: isString(vars['--ew-paper']) ? vars['--ew-paper'] : undefined,
        textColor: isString(vars['--ew-ink']) ? vars['--ew-ink'] : undefined,
      },
    }
  } catch {
    return null
  }
}

/**
 * 服务端用的内存管理器：vendor 的 `createThemeManager` 在构造时就经 storage 读 localStorage，
 * SSR 下会直接抛错，因此服务端只保留一份静态状态，方法只改内存、不落盘也不碰 DOM。
 * In-memory manager for the server: the vendor `createThemeManager` reads localStorage while
 * constructing, which throws under SSR, so the server keeps static state instead. Its methods
 * only touch memory — no persistence and no DOM.
 */
function createServerManager(initialMode: ThemeMode = DEFAULT_MODE): ThemeManagerInstance {
  let state: ThemeState = {
    mode: initialMode,
    resolved: initialMode === 'dark' ? 'dark' : 'light',
    paletteId: null,
    systemPrefersDark: false,
  }
  const listeners = new Set<(state: ThemeState) => void>()
  const update = (patch: Partial<ThemeState>): void => {
    state = { ...state, ...patch }
    for (const listener of listeners) listener(state)
  }
  return {
    getState: () => state,
    setMode: mode => update({ mode, resolved: mode === 'dark' ? 'dark' : 'light' }),
    setPalette: paletteId => update({ paletteId, custom: undefined }),
    setCustom: custom =>
      update({
        custom: { baseColor: '', ...state.custom, ...custom },
        paletteId: null,
        mode: 'custom',
      }),
    reset: () => update({ mode: 'system', resolved: 'light', paletteId: null, custom: undefined }),
    subscribe: listener => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    destroy: () => {
      listeners.clear()
    },
  }
}

/**
 * 主题容器：模式、持久化、跟随系统与自定义主题推导都交给 `@ew-color-picker/theme`，
 * 本库只负责把解析结果映射成 `--ew-*` 变量与 data-theme / data-ew-dark。
 * The provider delegates modes, persistence, system preference and custom derivation to
 * `@ew-color-picker/theme`; the library only maps the result onto --ew-* variables and
 * the data-theme / data-ew-dark attributes.
 */
export function ThemeProvider(props: ThemeProviderProps) {
  const storageKey = () => props.storageKey ?? DEFAULT_STORAGE_KEY
  const persist = () => props.persist !== false

  // 先迁移旧版存储，再建管理器，避免它按 JSON 解析字符串键值
  // Migrate the legacy storage before creating the manager so it never parses a string as JSON
  const legacy = persist() && !props.defaultTheme ? consumeLegacy(storageKey()) : null
  // vendor 的 `mode` 选项会覆盖已持久化的值，所以只有确实从旧存储迁移出模式时才传，
  // 否则传 undefined，让 storage 里记住的明暗在上一次选择后继续生效。
  // The vendor's `mode` option overrides whatever is persisted, so it is only passed when a
  // legacy value was migrated; otherwise undefined lets the stored choice survive a reload.
  const legacyMode =
    legacy && isThemeMode(legacy.id) && legacy.id !== CUSTOM_THEME_ID ? legacy.id : undefined

  // vendor 会往 target 写 data-theme 与 --ewcp-* 变量，而本库的 data-theme 存的是预设 id，
  // 因此把它的 DOM 写入隔离到一个游离节点，变量映射仍由下面的 effect 完成。
  // 服务端没有 localStorage / DOM，改走内存管理器，避免 vendor 构造时访问 storage。
  // The vendor manager writes data-theme and --ewcp-* onto its target; the library's data-theme
  // carries the preset id, so its DOM writes go to a detached node and the mapping stays here.
  // The server has neither localStorage nor DOM, so it falls back to the in-memory manager.
  const sandbox = canUseDOM() ? document.createElement('div') : undefined
  const manager = canUseDOM()
    ? createThemeManager({
        mode: legacyMode,
        themes: toVendorThemes(),
        storageKey: storageKey(),
        target: sandbox,
      })
    : createServerManager(legacyMode)
  if (!persist() && canUseDOM()) disablePersistence(manager)

  const [state, setState] = createSignal<ThemeState>(manager.getState())
  const unsubscribe = manager.subscribe(setState)
  onCleanup(() => {
    unsubscribe()
    manager.destroy()
  })

  // 初始化：显式默认主题优先，其次是迁移出来的旧值，最后才是默认主题
  // Bootstrap: an explicit defaultTheme wins, then the migrated legacy value, then the default
  if (props.defaultTheme) {
    if (isPresetTheme(props.defaultTheme)) manager.setPalette(props.defaultTheme)
    else if (isThemeMode(props.defaultTheme) && props.defaultTheme !== CUSTOM_THEME_ID) {
      manager.setMode(props.defaultTheme)
    }
  } else if (legacy?.id === CUSTOM_THEME_ID) {
    manager.setCustom(
      legacy.custom ?? { baseColor: getPresetTheme(DEFAULT_THEME_ID).vars['--ew-accent']! },
    )
  } else if (legacy && isPresetTheme(legacy.id)) {
    manager.setPalette(legacy.id)
  }
  setState(manager.getState())

  // 最近一次自定义输入：切换预设会清掉 vendor 里的 custom，回到自定义时用它恢复
  // Latest custom input: switching to a preset clears the vendor custom, so keep it for restoring
  let lastCustom: CustomTheme | undefined = state().custom

  const custom = () => state().custom
  const derived = createMemo(() => (custom() ? deriveCustomTheme(custom()!) : null))

  const theme = createMemo<Theme>(() => {
    const current = state()
    const result = derived()
    if (current.mode === CUSTOM_THEME_ID && result) {
      return {
        id: CUSTOM_THEME_ID,
        name: CUSTOM_THEME_NAME,
        dark: result.scheme === 'dark',
        vars: result.vars,
      }
    }
    if (current.paletteId) return getPresetTheme(current.paletteId)
    return customBaseTheme(current.resolved)
  })

  const themeId = () =>
    state().paletteId ?? (state().mode === CUSTOM_THEME_ID ? CUSTOM_THEME_ID : state().mode)
  const vars = () => theme().vars
  const isDark = () => theme().dark

  const applyCustom = (input: CustomTheme) => {
    lastCustom = input
    manager.setCustom(input)
  }

  /** 用当前主题的强调色 / 底色 / 文字色播一份初始自定义主题 / Seed a custom theme from the current one */
  const seedCustom = (): CustomTheme => {
    const current = theme().vars
    return {
      baseColor: colorOf(current, '--ew-accent'),
      background: current['--ew-paper'],
      textColor: current['--ew-ink'],
    }
  }

  const setTheme = (id: string) => {
    if (id === CUSTOM_THEME_ID) {
      applyCustom(lastCustom ?? seedCustom())
      return
    }
    if (id === 'light' || id === 'dark' || id === 'system') {
      manager.setPalette(null)
      manager.setMode(id)
      return
    }
    if (!isPresetTheme(id)) return
    manager.setPalette(id)
    manager.setMode(getPresetTheme(id).dark ? 'dark' : 'light')
  }

  const setMode = (mode: ThemeMode) => {
    if (mode === CUSTOM_THEME_ID) {
      applyCustom(lastCustom ?? seedCustom())
      return
    }
    manager.setPalette(null)
    manager.setMode(mode)
  }

  const resetTheme = () => {
    manager.setPalette(DEFAULT_THEME_ID)
    manager.setMode('light')
    lastCustom = undefined
  }

  // 内联写入过的变量：切回预设或换基底时只清这些，避免抹掉宿主的 setCssVar 覆写
  // Variables written inline: only these are cleaned up, so host setCssVar overrides survive
  let applied: CssVar[] = []
  createEffect(() => {
    const current = theme()
    const el = resolveTarget(props.target)
    if (!el) return
    if (current.id === CUSTOM_THEME_ID && derived()) {
      // 自定义主题以明暗基底预设兜底 shadow / glass 等未推导令牌
      // The custom theme falls back to the scheme baseline for shadow and glass tokens
      el.setAttribute('data-theme', customBaseTheme(derived()!.scheme).id)
      const overrides = derived()!.overrides
      for (const name of applied) if (!(name in overrides)) el.style.removeProperty(name)
      for (const [name, value] of Object.entries(overrides)) {
        if (value) el.style.setProperty(name, value)
      }
      applied = Object.keys(overrides) as CssVar[]
    } else {
      el.setAttribute('data-theme', current.id)
      for (const name of applied) el.style.removeProperty(name)
      applied = []
    }
    if (current.dark) el.setAttribute('data-ew-dark', '')
    else el.removeAttribute('data-ew-dark')
  })

  const value: ThemeContextValue = {
    themeId,
    theme,
    vars,
    isDark,
    mode: () => state().mode,
    themes: PRESET_THEMES,
    custom,
    setTheme,
    setMode,
    setCustom: applyCustom,
    resetTheme,
  }

  return <ThemeContext.Provider value={value}>{props.children}</ThemeContext.Provider>
}

/** 取变量里的颜色值，缺失时回落到 classic / Read a color variable, falling back to classic */
function colorOf(vars: Theme['vars'], name: CssVar): string {
  return vars[name] ?? getPresetTheme(DEFAULT_THEME_ID).vars[name] ?? ''
}