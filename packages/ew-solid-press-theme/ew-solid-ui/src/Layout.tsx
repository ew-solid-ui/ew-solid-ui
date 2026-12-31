import { Show, createEffect, createSignal, on, onCleanup, onMount } from 'solid-js'
import { BackTop, Flex, LayoutContent, ThemeProvider } from 'ew-solid-ui'
import type { DocsLayoutProps } from 'ew-solid-press/runtime'
import { MobileMenu } from 'ew-solid-press/theme-default'
import { useDocs } from 'ew-solid-press/runtime'
import { Nav } from './Nav'
import { Sidebar } from './Sidebar'
import { Aside, Footer } from './Aside'
import { Search } from './Search'
import { StarPrompt } from './StarPrompt'

/** 主题持久化的存储键，与同域下其它站点隔离 / Theme storage key, namespaced against other sites on the same origin */
const THEME_STORAGE_KEY = 'ew-solid-press-docs'

/**
 * ThemeProvider 的 defaultTheme 优先级高于 localStorage，无条件传 classic 会顶掉访客上次选的主题。
 * 这里只在本地还没存过主题时兜底 classic：首屏能高亮到 classic，回头访客的选择也不会被覆盖。
 * ThemeProvider's defaultTheme outranks localStorage, so passing classic unconditionally would
 * overwrite the visitor's last pick. Fall back to classic only when nothing is stored yet: the
 * first paint highlights classic and returning visitors keep their choice.
 */
const initialTheme = (): string | undefined => {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) ? undefined : 'classic'
  } catch {
    return 'classic'
  }
}

/** 页面骨架：顶部导航 + 侧栏 + 正文 + 大纲 + 页脚，回到顶部交给 ew-solid-ui 的 BackTop */
export const Layout = (props: DocsLayoutProps) => {
  const docs = useDocs()
  const [menuOpen, setMenuOpen] = createSignal(false)
  const hasSidebar = (): boolean => props.showSidebar !== false
  const hasAside = (): boolean => props.showAside !== false && Boolean(props.toc?.length)
  const closeMenu = (): void => {
    setMenuOpen(false)
  }

  // 路由切换（含点击抽屉里的链接）后自动收起
  createEffect(on(() => docs.currentPath, closeMenu, { defer: true }))

  // Esc 关闭与滚动锁都涉及 document，注册和清理必须留在 onMount 内，否则 SSR 预渲染会报 document is not defined
  onMount(() => {
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') closeMenu()
    }
    window.addEventListener('keydown', onKey)
    createEffect(() => {
      document.documentElement.classList.toggle('ew-doc-menu-locked', menuOpen())
    })
    onCleanup(() => {
      window.removeEventListener('keydown', onKey)
      document.documentElement.classList.remove('ew-doc-menu-locked')
    })
  })

  return (
    // 整站套一层主题上下文：主题切换器、依赖 useTheme 的演示都要用它
    // The whole site shares one theme context: the switcher and any useTheme demo rely on it
    <ThemeProvider storageKey={THEME_STORAGE_KEY} defaultTheme={initialTheme()}>
      <Flex direction="column" class="ew-doc-shell">
        <Nav menuOpen={menuOpen()} onMenu={() => setMenuOpen(value => !value)} />
        {/* 三栏骨架必须留在原生 div：grid + align-items: start，Flex 的 display 走内联样式，
            表达不了 align-items: start，还会把断点里的列定义压掉 */}
        {/* The three-column frame stays a native div: grid with align-items: start cannot be
            expressed through Flex, whose inline display would also beat the breakpoint columns */}
        <div
          class="ew-doc-body"
          classList={{
            // 首页等无侧栏/大纲的页面需要收缩列数，否则正文会被挤在第一列
            'no-sidebar': !hasSidebar(),
            'no-aside': !hasAside(),
          }}
        >
          <Show when={hasSidebar()}>
            <Sidebar />
          </Show>
          <LayoutContent bare class="ew-doc-main">{props.children}</LayoutContent>
          <Show when={hasAside()}>
            <Aside items={props.toc ?? []} />
          </Show>
        </div>
        <Footer />
        <MobileMenu open={menuOpen()} showSidebar={hasSidebar()} onClose={closeMenu} />
        <Search open={props.searchOpen} onClose={props.onCloseSearch} />
        <BackTop visibilityHeight={480} />
        {/* 只有配了 themeConfig.starPrompt 才挂载，没配的站点完全不受影响 */}
        {/* Mounted only when themeConfig.starPrompt exists; other sites are unaffected */}
        {/* 以仓库名为 key：换配置仓库时重新挂载，计数、冷却与定时器按新仓库重建；同仓库切换语言不会重建 */}
        {/* Keyed by repo: a repo switch remounts so count, cooldown and timers rebuild; locale switches keep state */}
        <Show when={docs.themeConfig.starPrompt?.repo} keyed>
          <StarPrompt />
        </Show>
      </Flex>
    </ThemeProvider>
  )
}