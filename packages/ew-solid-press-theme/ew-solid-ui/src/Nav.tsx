import { For, Show } from 'solid-js'
import { Button, Icon, ThemeSwitcher, useTheme } from 'ew-solid-ui'
import { alternateLocalePath, localeLink, normalizePath, useDocs, withBase } from 'ew-solid-press/runtime'

/**
 * 顶部导航：菜单、语言、搜索、主题切换全部复用 ew-solid-ui 的组件，
 * 文档站只负责布局与尺寸。宽屏直接放主题切换器（预设主题圆点 + 自定义面板），
 * 窄屏退回一个明暗按钮，避免一排圆点挤占标题。
 * Top navigation: menu, locale, search and theme switching all reuse ew-solid-ui
 * components; the docs theme only owns layout and sizing. Wide screens host the full
 * theme switcher (preset dots + custom panel), narrow screens fall back to a single
 * light-dark button so the dots never squeeze the title.
 */
export const Nav = (props: { menuOpen?: boolean; onMenu: () => void }) => {
  const docs = useDocs()
  const theme = useTheme()
  const dark = (): boolean => theme.isDark()

  /**
   * 明暗交给 ew-solid-ui 的主题上下文：它同时维护 data-theme / data-ew-dark 与持久化，
   * 直接写 document.documentElement.dataset.theme 会被主题 effect 覆盖回去。
   * Brightness goes through ew-solid-ui's theme context: it owns data-theme / data-ew-dark and
   * persistence, while writing documentElement.dataset.theme directly gets overwritten by it.
   */
  const toggleTheme = (): void => {
    theme.setMode(dark() ? 'light' : 'dark')
  }

  const logo = () => docs.themeConfig.logo
  const nav = () => docs.themeConfig.nav ?? []
  const socials = () => docs.themeConfig.socialLinks ?? []
  /** 站内链接按当前语言补全前缀，避免中文页面点回英文 */
  const href = (link?: string): string => {
    if (!link) return '#'
    return link.startsWith('http')
      ? link
      : withBase(docs.config.base, localeLink(link, docs.localeBase, docs.config.locales))
  }

  return (
    <header class="ew-doc-nav">
      <div class="ew-doc-nav__inner">
        <Button
          variant="ghost"
          size="sm"
          class="ew-doc-nav__menu"
          aria-label={docs.t('menu')}
          aria-expanded={props.menuOpen ? 'true' : 'false'}
          aria-controls="ew-doc-mobile-menu"
          onClick={props.onMenu}
        >
          <Icon name="menu" size="sm" />
        </Button>
        <a class="ew-doc-nav__brand" href={withBase(docs.config.base, localeLink('/', docs.localeBase))}>
          <Show when={logo()}>
            <img src={withBase(docs.config.base, logo() as string)} alt="" />
          </Show>
          <span>{docs.config.title}</span>
        </a>
        <nav class="ew-doc-nav__links">
          <For each={nav()}>
            {item => (
              <a href={href(item.link)}>
                {item.text}
              </a>
            )}
          </For>
        </nav>
        <div class="ew-doc-nav__actions">
          <For each={docs.config.locales}>
            {locale => (
              // 404 等没有路由的页面按 localeBase 判断当前语言，链接回退到目标语言首页
              <Show
                when={
                  locale.key !==
                  (docs.route?.locale ??
                    docs.config.locales.find(item => item.base === docs.localeBase)?.key)
                }
              >
                <Button
                  variant="ghost"
                  size="sm"
                  class="ew-doc-nav__locale"
                  href={withBase(
                    docs.config.base,
                    docs.route
                      ? alternateLocalePath(docs.routes, docs.route, locale.base, docs.localeBase)
                      : localeLink('/', locale.base, docs.config.locales),
                  )}
                >
                  {/* 窄屏只显示「中 / EN」，避免语言按钮被挤成两行 */}
                  <span class="ew-doc-nav__locale-full">{locale.label}</span>
                  <span class="ew-doc-nav__locale-short" aria-hidden="true">
                    {locale.key === 'zh' ? '中' : (locale.lang.split('-')[0] || locale.key).toUpperCase()}
                  </span>
                </Button>
              </Show>
            )}
          </For>
          <Button variant="ghost" size="sm" aria-label={docs.t('search')} onClick={docs.openSearch}>
            <Icon name="search" size="sm" />
          </Button>
          <Show when={socials().length}>
            <ul class="ew-doc-nav__social">
              <For each={socials()}>
                {item => (
                  <li>
                    <Button
                      variant="ghost"
                      size="sm"
                      href={item.link}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={item.icon}
                    >
                      <Icon name={item.icon === 'github' ? 'github' : 'link'} size="sm" />
                    </Button>
                  </li>
                )}
              </For>
            </ul>
          </Show>
          {/* 宽屏：预设主题 + 品牌色自定义面板，与手写站保持同一套交互 */}
          <div class="ew-doc-nav__themes">
            <ThemeSwitcher size="sm" aria-label={docs.t('theme')} />
          </div>
          {/* 窄屏：只留明暗切换，圆点交给抽屉外的空间放不下 */}
          <Button
            variant="ghost"
            size="sm"
            class="ew-doc-nav__theme"
            aria-label={docs.t('toggleTheme')}
            onClick={toggleTheme}
          >
            <Icon name={dark() ? 'moon' : 'sun'} size="sm" />
          </Button>
        </div>
      </div>
    </header>
  )
}

export const isActivePath = (current: string, target: string): boolean =>
  normalizePath(current) === normalizePath(target)