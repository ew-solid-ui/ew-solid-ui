import { existsSync, statSync } from 'node:fs'
import { isAbsolute, join, resolve } from 'node:path'
import type {
  DocsConfig,
  LocaleConfig,
  ResolvedDocsConfig,
  ResolvedLocale,
  SidebarItem,
  ThemeConfig,
} from '../types'

const fail = (messages: string[]): never => {
  throw new Error(`[ew-solid-press] 配置校验失败：\n${messages.map(message => `  - ${message}`).join('\n')}`)
}

const ensureTrailingSlash = (value: string): string => {
  if (!value) return '/'
  const withLeading = value.startsWith('/') ? value : `/${value}`
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`
}

const assertString = (value: unknown, field: string, errors: string[]): void => {
  if (typeof value !== 'string') errors.push(`${field} 必须是字符串，收到 ${typeof value}`)
}

const assertSidebar = (value: unknown, field: string, errors: string[]): void => {
  if (value === 'auto') return
  if (!Array.isArray(value)) {
    errors.push(`${field} 必须是数组或 "auto"（收到 ${Object.prototype.toString.call(value)}）`)
    return
  }
  value.forEach((item, index) => {
    const path = `${field}[${index}]`
    if (!item || typeof item !== 'object') {
      errors.push(`${path} 必须是对象`)
      return
    }
    const entry = item as SidebarItem
    if (typeof entry.text !== 'string') errors.push(`${path}.text 必须是字符串`)
    if (entry.link !== undefined && typeof entry.link !== 'string') errors.push(`${path}.link 必须是字符串`)
    if (entry.items) assertSidebar(entry.items, `${path}.items`, errors)
  })
}

const validate = (config: DocsConfig): void => {
  if (!config || typeof config !== 'object') fail(['配置必须导出对象'])
  const errors: string[] = []
  if (typeof config.title !== 'string' || !config.title.trim()) errors.push('title 不能为空')
  if (config.description !== undefined) assertString(config.description, 'description', errors)
  if (config.base !== undefined) {
    assertString(config.base, 'base', errors)
    if (typeof config.base === 'string' && !config.base.startsWith('/')) errors.push('base 必须以 / 开头')
  }
  if (config.siteUrl !== undefined) assertString(config.siteUrl, 'siteUrl', errors)
  if (config.cleanUrls !== undefined && typeof config.cleanUrls !== 'boolean') {
    errors.push('cleanUrls 必须是布尔值')
  }
  if (config.locales) {
    for (const [key, locale] of Object.entries(config.locales)) {
      if (!locale || typeof locale !== 'object') {
        errors.push(`locales.${key} 必须是对象`)
        continue
      }
      const value = locale as LocaleConfig
      if (typeof value.label !== 'string') errors.push(`locales.${key}.label 必须是字符串`)
      if (typeof value.lang !== 'string') errors.push(`locales.${key}.lang 必须是字符串`)
      if (value.dir !== undefined && typeof value.dir !== 'string') {
        errors.push(`locales.${key}.dir 必须是字符串`)
      }
      if (value.base !== undefined && typeof value.base !== 'string') {
        errors.push(`locales.${key}.base 必须是字符串`)
      }
      if (value.themeConfig !== undefined && (!value.themeConfig || typeof value.themeConfig !== 'object')) {
        errors.push(`locales.${key}.themeConfig 必须是对象`)
      }
    }
  }
  const theme = config.themeConfig
  if (theme) {
    if (theme.nav && !Array.isArray(theme.nav)) errors.push('themeConfig.nav 必须是数组')
    if (theme.sidebar) {
      if (typeof theme.sidebar !== 'object') {
        errors.push('themeConfig.sidebar 必须是对象')
      } else {
        for (const [key, value] of Object.entries(theme.sidebar)) {
          assertSidebar(value, `themeConfig.sidebar["${key}"]`, errors)
        }
      }
    }
    if (theme.outline) {
      if (!Array.isArray(theme.outline.level)) errors.push('themeConfig.outline.level 必须是 [起始层级, 结束层级]')
    }
  }
  if (config.componentDocs !== undefined && typeof config.componentDocs !== 'object') {
    errors.push('componentDocs 必须是对象')
  }
  if (config.theme !== undefined) {
    if (typeof config.theme === 'string') {
      if (!config.theme.trim()) errors.push('theme 不能为空字符串')
    } else if (!config.theme || typeof config.theme !== 'object') {
      errors.push('theme 必须是主题名或 { entry, css } 对象')
    } else if (typeof config.theme.entry !== 'string' || !config.theme.entry) {
      errors.push('theme.entry 必须是非空字符串')
    } else if (config.theme.css !== undefined && typeof config.theme.css !== 'string') {
      errors.push('theme.css 必须是字符串')
    }
  }
  if (config.ssr !== undefined) {
    if (!config.ssr || typeof config.ssr !== 'object') {
      errors.push('ssr 必须是对象')
    } else {
      for (const key of ['noExternal', 'conditions'] as const) {
        const value = config.ssr[key]
        if (value !== undefined && (!Array.isArray(value) || value.some(item => typeof item !== 'string'))) {
          errors.push(`ssr.${key} 必须是字符串数组`)
        }
      }
    }
  }
  if (errors.length) fail(errors)
}

const resolveLocales = (root: string, srcDir: string, config: DocsConfig): ResolvedLocale[] => {
  const entries = Object.entries(config.locales ?? { root: { label: 'English', lang: 'en', dir: '' } })
  return entries.map(([key, value], index) => {
    const dir = value.dir ?? (index === 0 ? '' : key)
    const base = ensureTrailingSlash(value.base ?? (index === 0 ? '/' : `/${key}/`))
    return {
      key,
      label: value.label,
      lang: value.lang,
      dir,
      base,
      absDir: resolve(root, srcDir, dir),
      themeConfig: value.themeConfig ?? {},
    }
  })
}

export const resolveConfig = (config: DocsConfig, root: string): ResolvedDocsConfig => {
  validate(config)

  const srcDirName = config.srcDir ?? 'content'
  const srcDir = resolve(root, srcDirName)
  if (!existsSync(srcDir) || !statSync(srcDir).isDirectory()) {
    fail([`srcDir 不存在或不是目录：${srcDir}`])
  }

  const locales = resolveLocales(root, srcDirName, config)
  for (const locale of locales) {
    if (!existsSync(locale.absDir)) fail([`语言目录不存在：locales.${locale.key}.dir -> ${locale.absDir}`])
  }

  const themeConfig: ThemeConfig = {
    ...config.themeConfig,
    sidebar: config.themeConfig?.sidebar ?? {},
    outline: config.themeConfig?.outline ?? { level: [2, 3], label: 'On this page' },
    search: config.themeConfig?.search ?? {},
    darkTheme: config.themeConfig?.darkTheme ?? 'dark',
  }

  const componentDocs = {
    dataDir: config.componentDocs?.dataDir ?? 'data',
    demosDir: config.componentDocs?.demosDir ?? 'demos',
    routePrefix: ensureTrailingSlash(config.componentDocs?.routePrefix ?? '/components/'),
    groups: config.componentDocs?.groups ?? {},
    propsTable: config.componentDocs?.propsTable ?? true,
    codeFromSource: config.componentDocs?.codeFromSource ?? false,
    versionBadge: config.componentDocs?.versionBadge ?? true,
  }

  return {
    root,
    title: config.title,
    description: config.description ?? '',
    base: ensureTrailingSlash(config.base ?? '/'),
    siteUrl: config.siteUrl ?? '',
    srcDir,
    outDir: resolve(root, config.outDir ?? 'dist'),
    cleanUrls: config.cleanUrls ?? true,
    theme: config.theme ?? 'default',
    locales,
    themeConfig,
    markdown: {
      theme: {
        light: config.markdown?.theme?.light ?? 'github-light',
        dark: config.markdown?.theme?.dark ?? 'github-dark',
      },
      containers: config.markdown?.containers ?? ['tip', 'warning', 'danger', 'details'],
      lineNumbers: config.markdown?.lineNumbers ?? false,
      math: config.markdown?.math ?? false,
    },
    componentDocs,
    extraHtml: config.extraHtml ?? [],
    head: config.head ?? [],
    redirects: config.redirects ?? {},
    plugins: config.plugins ?? [],
    vite: config.vite ?? {},
    ssr: {
      noExternal: config.ssr?.noExternal ?? [],
      conditions: config.ssr?.conditions ?? [],
    },
  }
}

/** 供虚拟模块使用的可序列化配置 */
export const toRuntimeConfig = (config: ResolvedDocsConfig) => ({
  title: config.title,
  description: config.description,
  base: config.base,
  locales: config.locales.map(locale => ({
    key: locale.key,
    label: locale.label,
    lang: locale.lang,
    base: locale.base,
    themeConfig: locale.themeConfig,
  })),
  themeConfig: config.themeConfig,
  componentDocs: {
    routePrefix: config.componentDocs.routePrefix,
    propsTable: config.componentDocs.propsTable,
    versionBadge: config.componentDocs.versionBadge,
    groups: config.componentDocs.groups,
  },
  redirects: config.redirects,
})

export const normalizeBase = (base: string): string => ensureTrailingSlash(base)

export const isAbsolutePath = (value: string): boolean => isAbsolute(value) || join('/', value) === value