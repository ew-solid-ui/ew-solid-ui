import { For, Show } from 'solid-js'
import { Button, Container, EWImage, Flex, Icon, Text, ThemeSwitcher, useTheme } from 'ew-solid-ui'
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
    <Container as="header" size="none" class="ew-doc-nav">
      {/* 导航内层的间距在 820px 断点会改，Flex 通过内联样式写 display / direction，
          但 gap 与 padding 仍由主题 CSS 按断点控制，因此这里不传 gap */}
      {/* The inner row changes its gap at the 820px breakpoint; Flex only writes display and
          direction inline, leaving gap and padding to the theme's breakpoint rules */}
      <Flex class="ew-doc-nav__inner">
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
        {/* 品牌位也是链接，走 Button plain：内联对齐与字号仍由 .ew-doc-nav__brand 决定 */}
        {/* The brand is a link too, so it uses Button plain; alignment and size stay with
            .ew-doc-nav__brand */}
        <Button
          variant="plain"
          class="ew-doc-nav__brand"
          href={withBase(docs.config.base, localeLink('/', docs.localeBase))}
        >
          <Show when={logo()}>
            {/* logo 用 EWImage 的 plain 形态：直出原生 img，尺寸仍由 .ew-doc-nav__brand img 决定 */}
            {/* The logo uses EWImage's plain form: a raw img, sized by .ew-doc-nav__brand img */}
            <EWImage plain src={withBase(docs.config.base, logo() as string)} alt="" />
          </Show>
          <Text as="span" inherit>
            {docs.config.title}
          </Text>
        </Button>
        {/* 站内导航在 820px 断点整块隐藏，Flex 会用内联 display 压过这条媒体查询，保留原生 nav */}
        {/* The links block is hidden at the 820px breakpoint, and Flex's inline display would beat
            that media query, so this nav stays native */}
        <nav class="ew-doc-nav__links">
          <For each={nav()}>
            {item => (
              // 导航项用 Button plain，主题的 .ew-doc-nav__links a 仍按元素生效
              // Nav items use Button plain; the theme's .ew-doc-nav__links a still matches the element
              <Button variant="plain" href={href(item.link)}>
                {item.text}
              </Button>
            )}
          </For>
        </nav>
        <Flex class="ew-doc-nav__actions">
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
                  <Text as="span" inherit class="ew-doc-nav__locale-full">
                    {locale.label}
                  </Text>
                  <Text as="span" inherit class="ew-doc-nav__locale-short" aria-hidden="true">
                    {locale.key === 'zh' ? '中' : (locale.lang.split('-')[0] || locale.key).toUpperCase()}
                  </Text>
                </Button>
              </Show>
            )}
          </For>
          <Button variant="ghost" size="sm" aria-label={docs.t('search')} onClick={docs.openSearch}>
            <Icon name="search" size="sm" />
          </Button>
          <Show when={socials().length}>
            <Flex as="ul" align="center" gap={2} class="ew-doc-nav__social">
              <For each={socials()}>
                {item => (
                  // 列表项保留原生 li / List items stay native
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
            </Flex>
          </Show>
          {/* 主题切换器在 820px 断点整块隐藏，Flex 的内联 display 会压过媒体查询，保留原生 div */}
          {/* The switcher is hidden at the 820px breakpoint; Flex's inline display would beat the
              media query, so this wrapper stays native */}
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
        </Flex>
      </Flex>
    </Container>
  )
}

export const isActivePath = (current: string, target: string): boolean =>
  normalizePath(current) === normalizePath(target)