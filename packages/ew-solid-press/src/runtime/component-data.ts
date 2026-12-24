import type { DocEntry } from '../types'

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