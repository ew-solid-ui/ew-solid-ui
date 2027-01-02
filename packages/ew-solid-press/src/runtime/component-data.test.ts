import { describe, expect, it } from 'vitest'
import type { DocEntry } from '../types'
import { resolveComponentToc, resolveDocEntries } from './component-data'

/** 一个典型条目：基础用法 + 两段 demo + props 表 */
const entry = {
  id: 'button',
  group: 'basic',
  name: { zh: '按钮', en: 'Button' },
  demo: () => null,
  code: 'const a = 1',
  demos: [
    { title: { zh: '变体', en: 'Variants' }, demo: () => null, code: '' },
    { title: { zh: '尺寸', en: 'Sizes' }, demo: () => null, code: '' },
  ],
  props: [{ name: 'variant', type: 'string', desc: { zh: '风格', en: 'Style' } }],
} as unknown as DocEntry

describe('resolveDocEntries', () => {
  it('accepts both the default array and named array exports', () => {
    expect(resolveDocEntries({ default: [entry] })).toEqual([entry])
    expect(resolveDocEntries({ basicEntries: [entry] })).toEqual([entry])
    expect(resolveDocEntries(null)).toEqual([])
  })
})

describe('resolveComponentToc', () => {
  it('derives anchors from demos and the props table', () => {
    const toc = resolveComponentToc([entry], 'button', 'zh-CN', true)

    // 基础用法没有 title，用默认文案补齐；后续 demo 依次编号，props 用固定锚点
    expect(toc).toEqual([
      { id: 'demo-0', text: '基础用法', level: 2 },
      { id: 'demo-1', text: '变体', level: 2 },
      { id: 'demo-2', text: '尺寸', level: 2 },
      { id: 'props', text: 'API', level: 2 },
    ])
  })

  it('picks the active language and keeps numbering stable without the basic demo', () => {
    const variant = { ...entry, demo: undefined } as DocEntry
    const toc = resolveComponentToc([variant], 'button', 'en', true)

    expect(toc).toEqual([
      { id: 'demo-0', text: 'Variants', level: 2 },
      { id: 'demo-1', text: 'Sizes', level: 2 },
      { id: 'props', text: 'API', level: 2 },
    ])
  })

  it('skips the props entry when the table is disabled or empty', () => {
    expect(resolveComponentToc([entry], 'button', 'en', false).some(item => item.id === 'props')).toBe(false)
    const noProps = { ...entry, props: [] } as unknown as DocEntry
    expect(resolveComponentToc([noProps], 'button', 'en', true).some(item => item.id === 'props')).toBe(false)
  })

  it('returns nothing for an unknown entry id', () => {
    expect(resolveComponentToc([entry], 'card', 'en', true)).toEqual([])
    expect(resolveComponentToc([entry], undefined, 'en', true)).toEqual([])
  })
})
