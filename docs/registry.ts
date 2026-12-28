import { basicEntries } from './data/basic'
import { layoutEntries } from './data/layout'
import { formEntries } from './data/form'
import { dataEntries } from './data/data'
import { chartsEntries } from './data/charts'
import { bitsEntries } from './data/bits'
import { proEntries } from './data/pro'
import { feedbackEntries } from './data/feedback'
import { aiEntries } from './data/ai'
import { mediaEntries } from './data/media'
import type { DocEntry, DocGroup } from './types'

export const entries: DocEntry[] = [
  ...basicEntries,
  ...layoutEntries,
  ...formEntries,
  ...dataEntries,
  ...chartsEntries,
  ...bitsEntries,
  ...proEntries,
  ...feedbackEntries,
  ...aiEntries,
  ...mediaEntries,
]

export interface NavGroup {
  id: DocGroup
  zh: string
  en: string
}

// 顺序即侧栏与分类卡片的顺序：先基础包（ew-solid-ui），再扩展包（charts / bits / pro）
// The order drives the sidebar and the category cards: base package first, extensions after
export const navGroups: NavGroup[] = [
  { id: 'basic', zh: '基础', en: 'Basic' },
  { id: 'layout', zh: '布局', en: 'Layout' },
  { id: 'form', zh: '表单', en: 'Form' },
  { id: 'data', zh: '数据展示', en: 'Data' },
  { id: 'feedback', zh: '反馈', en: 'Feedback' },
  { id: 'ai', zh: 'AI 对话', en: 'AI' },
  { id: 'media', zh: '媒体', en: 'Media' },
  { id: 'charts', zh: '图表', en: 'Charts' },
  { id: 'bits', zh: '动效', en: 'Bits' },
  { id: 'pro', zh: '高级组件', en: 'Pro' },
]

export const findEntry = (id: string): DocEntry | undefined =>
  entries.find(entry => entry.id === id)

/** 指南页（不走组件注册表，单独渲染） */
export const guidePages = ['home', 'components', 'overview', 'press', 'theme', 'variables', 'json-schema-form', 'admin', 'use-examples', 'cli', 'chat', 'headless', 'i18n', 'playground', 'ai-best-practices', 'blog', 'changelog'] as const
export type GuidePage = (typeof guidePages)[number]
