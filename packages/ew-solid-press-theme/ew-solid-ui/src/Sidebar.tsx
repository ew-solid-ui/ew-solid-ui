import { For, Show, createMemo } from 'solid-js'
import { Container, LayoutSider, Text } from 'ew-solid-ui'
import {
  useDocs,
  buildAutoSidebar,
  localeLink,
  matchSidebarKey,
  relativeToLocale,
  withBase,
  type SidebarItem,
} from 'ew-solid-press/runtime'
import { isActivePath } from './Nav'

/** 侧栏：语义化链接 + 令牌样式，选中态由路由决定；组件页按条目分组收成子分类 */
export const Sidebar = () => {
  const docs = useDocs()

  const items = createMemo<SidebarItem[]>(() => {
    const configured = docs.themeConfig.sidebar ?? {}
    const relative = relativeToLocale(docs.currentPath, docs.localeBase)
    const matched = matchSidebarKey(configured, relative)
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
          // 列表项是语义结构，组件库没有列表组件，保留原生 li
          // List items are semantic structure and the library ships no list component, so li stays native
          <li class="ew-doc-navitem" classList={{ [`ew-doc-navitem--depth-${depth}`]: depth > 0 }}>
            <Show
              when={item.link}
              fallback={
                <Text as="span" class="ew-doc-navitem__group">
                  {item.text}
                </Text>
              }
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
              <ul class="ew-doc-navlist ew-doc-navlist--nested">
                {renderItems(item.items as SidebarItem[], depth + 1)}
              </ul>
            </Show>
          </li>
        )
      }}
    </For>
  )

  return (
    <LayoutSider bare class="ew-doc-sidebar">
      <Container as="nav" size="none" aria-label="Sidebar">
        <ul class="ew-doc-navlist">{renderItems(items())}</ul>
      </Container>
    </LayoutSider>
  )
}