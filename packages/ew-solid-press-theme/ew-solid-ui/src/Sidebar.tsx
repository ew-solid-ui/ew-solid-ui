import { For, Show, createMemo } from 'solid-js'
import { Button, Container, LayoutSider, Text } from 'ew-solid-ui'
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
          // 侧栏是密集的嵌套清单，List 的条目自带 12/16 内边距与分隔线，装不进这种层级，
          // 所以 ul / li 保留原生语义结构，样式交给 .ew-doc-navlist / .ew-doc-navitem
          // The sidebar is a dense nested list, while List items ship 12/16 padding and separators
          // that do not fit this hierarchy, so ul / li keep the semantics and the theme styles them
          <li class="ew-doc-navitem" classList={{ [`ew-doc-navitem--depth-${depth}`]: depth > 0 }}>
            <Show
              when={item.link}
              fallback={
                <Text as="span" class="ew-doc-navitem__group">
                  {item.text}
                </Text>
              }
            >
              {/* 链接交给 Button 的 plain 变体：保留 a 语义与主题样式，同时拿到焦点环与交互基座 */}
              {/* Links use Button's plain variant: the a semantics and theme styles stay, while the
                  focus ring and interaction base come from the component */}
              <Button
                variant="plain"
                href={withBase(docs.config.base, link())}
                class="ew-doc-navitem__link"
                classList={{ 'is-active': isActivePath(docs.currentPath, link()) }}
              >
                {item.text}
              </Button>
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