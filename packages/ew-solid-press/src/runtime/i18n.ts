export type DocsMessageKey =
  | 'search'
  | 'searchPlaceholder'
  | 'searchEmpty'
  | 'onThisPage'
  | 'previous'
  | 'next'
  | 'editPage'
  | 'notFoundTitle'
  | 'notFoundText'
  | 'backHome'
  | 'toggleTheme'
  | 'theme'
  | 'menu'
  | 'version'
  | 'links'
  | 'copy'
  | 'copied'
  | 'expandCode'
  | 'collapseCode'

const en: Record<DocsMessageKey, string> = {
  search: 'Search',
  searchPlaceholder: 'Search documentation…',
  searchEmpty: 'No results',
  onThisPage: 'On this page',
  previous: 'Previous',
  next: 'Next',
  editPage: 'Edit this page',
  notFoundTitle: 'Page not found',
  notFoundText: 'The page you are looking for does not exist.',
  backHome: 'Back to home',
  toggleTheme: 'Toggle theme',
  theme: 'Theme',
  menu: 'Menu',
  version: 'New in',
  links: 'Links',
  copy: 'Copy',
  copied: 'Copied',
  expandCode: 'Expand all',
  collapseCode: 'Collapse all',
}

const zh: Record<DocsMessageKey, string> = {
  search: '搜索',
  searchPlaceholder: '搜索文档…',
  searchEmpty: '没有匹配结果',
  onThisPage: '本页目录',
  previous: '上一页',
  next: '下一页',
  editPage: '编辑此页',
  notFoundTitle: '页面不存在',
  notFoundText: '你访问的页面不存在或已被移动。',
  backHome: '返回首页',
  toggleTheme: '切换主题',
  theme: '主题',
  menu: '菜单',
  version: '新增于',
  links: '友情链接',
  copy: '复制',
  copied: '已复制',
  expandCode: '全部展开',
  collapseCode: '全部收起',
}

export type Translate = (key: DocsMessageKey) => string

export const createTranslator = (lang: string): Translate => {
  const dict = lang.toLowerCase().startsWith('zh') ? zh : en
  return key => dict[key]
}

export const isZh = (lang: string): boolean => lang.toLowerCase().startsWith('zh')

/** 组件文档数据里的 Localized 字段取值 */
export const pickLocalized = <T extends { zh: string; en: string }>(
  value: T,
  lang: string,
): string => (isZh(lang) ? value.zh : value.en)