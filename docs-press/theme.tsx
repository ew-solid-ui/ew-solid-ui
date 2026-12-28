import type { DocsLayoutProps } from 'ew-solid-press/runtime'
import { useDocs } from 'ew-solid-press/runtime'
import {
  Aside,
  ComponentPage,
  DocPage,
  Footer,
  Home,
  Layout as BaseLayout,
  Nav,
  NotFound,
  PageLayout,
  Search,
  Sidebar,
} from 'ew-solid-press-theme-ew-solid-ui'
import { DocLangContext } from '../docs/demo-i18n'
// 扩展包样式独立发布：bits 动效、charts 图表与 pro 组件由站点自己引入
// The extension packages ship their own CSS: bits effects, charts and pro are imported here
import 'ew-solid-bits/styles.css'
import 'ew-solid-charts/styles.css'
import 'ew-solid-pro/styles.css'
import './blog.css'
import './pages.css'

export { Aside, ComponentPage, DocPage, Footer, Home, Nav, NotFound, PageLayout, Search, Sidebar }

/**
 * 组件示例的文案来自 `docs/demo-i18n` 的 DocLangContext，默认英文；而这份上下文原本由
 * 现有文档站的 App 提供。这里把 press 当前语言注入进去，中文站的示例才会显示中文文案。
 * Component demos read their copy from docs/demo-i18n's DocLangContext, which the existing
 * docs app used to provide and defaults to English. Inject the press locale here so Chinese
 * pages show Chinese demo copy.
 */
export const Layout = (props: DocsLayoutProps) => {
  const docs = useDocs()
  return (
    <DocLangContext.Provider value={() => (docs.lang.startsWith('zh') ? 'zh' : 'en')}>
      <BaseLayout {...props} />
    </DocLangContext.Provider>
  )
}