import type { DocEntry, Localized, TocItem } from '../types'
import { isZh } from './i18n'

/**
 * 解析组件数据模块。框架约定是默认导出数组，但现有文档站的数据文件导出的是
 * `basicEntries` 这类具名数组；两种都接受，迁移时不必改数据文件。
 * Resolve a component data module. The framework convention is a default array export, but
 * the existing docs data files export named arrays like `basicEntries`; both are accepted so
 * the data files can be consumed unchanged.
 */
export const resolveDocEntries = (mod: unknown): DocEntry[] => {
  if (!mod || typeof mod !== 'object') return []
  const record = mod as Record<string, unknown>
  if (Array.isArray(record.default)) return record.default as DocEntry[]
  return Object.values(record)
    .filter((value): value is DocEntry[] => Array.isArray(value))
    .flat()
}

/** 组件页数据里的 Localized 字段取值，允许直接写字符串 */
const pick = (value: Localized | string | undefined, lang: string): string => {
  if (!value) return ''
  return typeof value === 'string' ? value : isZh(lang) ? value.zh : value.en
}

/**
 * 示例区块的锚点 id：按渲染顺序编号，目录与主题里的区块共用它，两边不会错位。
 * Anchor id of a demo section, numbered by render order. The outline and the theme's sections
 * share it so they cannot drift apart.
 */
export const demoAnchor = (index: number): string => `demo-${index}`

/**
 * 组件页的「本页目录」：由条目的 demos 与 props 推导，不依赖客户端测量，
 * SSR 阶段就能算出来，预渲染与 hydration 的列数因此一致。
 * Outline of a component page, derived from the entry's demos and props. It needs no client-side
 * measurement, so the SSG output already carries it and hydration keeps the same columns.
 */
export const resolveComponentToc = (
  entries: DocEntry[],
  id: string | undefined,
  lang: string,
  propsTable: boolean,
): TocItem[] => {
  const entry = entries.find(item => item.id === id)
  if (!entry) return []
  const items: TocItem[] = []
  const push = (index: number, text: string): void => {
    // 示例没有标题时目录里也没有对应条目，但编号继续按渲染顺序走
    // A demo without a title gets no outline entry, while the numbering still follows the render order
    if (text) items.push({ id: demoAnchor(index), text, level: 2 })
  }
  // 基础用法的示例没有 title，用与主题一致的默认文案补上
  // The basic demo carries no title, so the outline borrows the theme's default label
  if (entry.demo) push(0, isZh(lang) ? '基础用法' : 'Basic usage')
  const offset = entry.demo ? 1 : 0
  for (const [index, demo] of (entry.demos ?? []).entries()) {
    push(index + offset, pick(demo.title, lang))
  }
  // props 区块的锚点与搜索索引里的 #props 一致
  // The props section shares its anchor with the #props search entry
  if (propsTable && entry.props?.length) items.push({ id: 'props', text: 'API', level: 2 })
  return items
}
