import { For, Show, createSignal } from 'solid-js'
import type { DocsLayoutProps } from 'ew-solid-press/runtime'
import { alternateLocalePath, isZh, localeLink, useDocs, withBase } from 'ew-solid-press/runtime'
import { Search } from './Search'

/**
 * 极简主题骨架：顶部导航 + 正文 + 可选大纲。
 * 没有侧栏、没有组件库依赖，所有样式都在 styles.css。
 * Minimal shell: header, content and an optional outline. No sidebar, no UI library.
 */
export const Layout = (props: DocsLayoutProps) => {
  const docs = useDocs()
  const [menuOpen, setMenuOpen] = createSignal(false)
  const hasAside = (): boolean => props.showAside !== false && Boolean(props.toc?.length)
  const nav = () => docs.themeConfig.nav ?? []
  const outlineLabel = () => {
    const outline = docs.themeConfig.outline
    if (outline) return outline.label ?? (isZh(docs.lang) ? '本页目录' : 'On this page')
    return isZh(docs.lang) ? '本页目录' : 'On this page'
  }
  // 当前语言：有路由时取路由语言，404 时按 localeBase 推断
  const currentLocaleKey = () =>
    docs.route?.locale ??
    docs.config.locales.find(locale => locale.base === docs.localeBase)?.key
  // 当前语言之外的语言，渲染成切换链接
  const otherLocales = () => docs.config.locales.filter(locale => locale.key !== currentLocaleKey())

  return (
    <div class="ewp-shell">
      <header class="ewp-header">
        <a class="ewp-brand" href={withBase(docs.config.base, localeLink('/', docs.localeBase))}>
          {docs.config.title}
        </a>
        <button
          type="button"
          class="ewp-menu"
          aria-label="Menu"
          aria-expanded={menuOpen()}
          onClick={() => setMenuOpen(value => !value)}
        >
          ☰
        </button>
        <nav class="ewp-nav" classList={{ 'is-open': menuOpen() }} onClick={() => setMenuOpen(false)}>
          <For each={nav()}>
            {item => {
              // 先取到局部变量再判空：属性窄化在部分消费方程序里不生效，
              // 会让 localeLink 的第一参数被当成 string | undefined
              // Capture the link first: property narrowing does not always survive in consumer
              // programs, which leaves localeLink's first argument as string | undefined
              const link = item.link
              return (
                <a
                  class="ewp-nav__link"
                  href={withBase(
                    docs.config.base,
                    typeof link === 'string' && link ? localeLink(link, docs.localeBase, docs.config.locales) : '#',
                  )}
                >
                  {item.text}
                </a>
              )
            }}
          </For>
          <Show when={otherLocales().length}>
            <For each={otherLocales()}>
              {locale => (
                <a
                  class="ewp-nav__locale"
                  href={withBase(
                    docs.config.base,
                    // 404 等无路由页面回退到目标语言首页
                    docs.route
                      ? alternateLocalePath(docs.routes, docs.route, locale.base, docs.localeBase)
                      : localeLink('/', locale.base, docs.config.locales),
                  )}
                >
                  {locale.label}
                </a>
              )}
            </For>
          </Show>
        </nav>
        <Show when={docs.themeConfig.search !== false}>
          <button type="button" class="ewp-search" onClick={props.onOpenSearch}>
            {docs.t('search')}
            <kbd class="ewp-kbd">⌘K</kbd>
          </button>
        </Show>
      </header>

      <div class="ewp-body" classList={{ 'no-aside': !hasAside() }}>
        <main class="ewp-main">{props.children}</main>
        <Show when={hasAside()}>
          <aside class="ewp-aside">
            <p class="ewp-aside__label">{outlineLabel()}</p>
            <ul class="ewp-aside__list">
              <For each={props.toc}>
                {item => (
                  <li class={`ewp-aside__item ewp-aside__item--${item.level}`}>
                    <a href={`#${item.id}`}>{item.text}</a>
                  </li>
                )}
              </For>
            </ul>
          </aside>
        </Show>
      </div>

      <footer class="ewp-footer">
        <Show when={docs.themeConfig.footer?.message}>
          <p>{docs.themeConfig.footer?.message}</p>
        </Show>
        <Show when={docs.themeConfig.footer?.copyright}>
          <p>{docs.themeConfig.footer?.copyright}</p>
        </Show>
        <Show when={docs.themeConfig.footer?.links?.length}>
          <p class="ewp-footer__links">
            <For each={docs.themeConfig.footer?.links}>
              {link => (
                <a href={link.link} target="_blank" rel="noreferrer">
                  {link.text}
                </a>
              )}
            </For>
          </p>
        </Show>
      </footer>

      <Search open={props.searchOpen} onClose={props.onCloseSearch} />
    </div>
  )
}