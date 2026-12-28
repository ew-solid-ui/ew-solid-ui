import { For, Show, createMemo } from 'solid-js'
import type { SidebarItem } from '../types'
import {
  useDocs,
  buildAutoSidebar,
  localeLink,
  relativeToLocale,
  withBase,
} from 'ew-solid-press/runtime'
import { isActivePath } from './Nav'

/** 侧栏：组件页按条目分组收成子分类，其它页面仍按章节分组 */
export const Sidebar = () => {
  const docs = useDocs()

  const items = createMemo<SidebarItem[]>(() => {
    const configured = docs.themeConfig.sidebar ?? {}
    const relative = relativeToLocale(docs.currentPath, docs.localeBase)
    const keys = Object.keys(configured).sort((a, b) => b.length - a.length)
    const matched = keys.find(key => relative.startsWith(key.replace(/\/+$/, '') + '/') || relative === key.replace(/\/+$/, ''))
    const value = matched ? configured[matched] : undefined
    if (value && value !== 'auto') return value
    return buildAutoSidebar({
      routes: docs.routes,
      locale: docs.route?.locale ?? '',
      localeBase: docs.localeBase,
      scope: matched ?? '',
      groups: docs.config.componentDocs.groups,
      lang: docs.lang,
    })
  })

  const renderItems = (list: SidebarItem[], depth = 0) => (
    <For each={list}>
      {item => {
        const link = () =>
          item.link ? localeLink(item.link, docs.localeBase, docs.config.locales) : ''
        return (
          <li class="ew-doc-navitem" classList={{ [`ew-doc-navitem--depth-${depth}`]: depth > 0 }}>
            <Show
              when={item.link}
              fallback={<span class="ew-doc-navitem__group">{item.text}</span>}
            >
              <a
                class="ew-doc-navitem__link"
                classList={{ 'is-active': isActivePath(docs.currentPath, link()) }}
                href={withBase(docs.config.base, link())}
              >
                {item.text}
              </a>
            </Show>
            <Show when={item.items?.length}>
              <ul class="ew-doc-navlist ew-doc-navlist--nested">{renderItems(item.items as SidebarItem[], depth + 1)}</ul>
            </Show>
          </li>
        )
      }}
    </For>
  )

  return (
    <aside class="ew-doc-sidebar">
      <nav aria-label="Sidebar">
        <ul class="ew-doc-navlist">{renderItems(items())}</ul>
      </nav>
    </aside>
  )
}