import { For, Show, createEffect, createMemo, createSignal, onCleanup, onMount } from 'solid-js'
import {
  BackTop,
  Button,
  CodeBlock,
  ConfirmHost,
  Icon,
  LocaleProvider,
  Notifications,
  StatusBadge,
  ThemeProvider,
  ThemeSwitcher,
  Toasts,
  enUS,
  useLocale,
  zhCN,
  type IconName,
} from 'ew-solid-ui'
import { findEntry, entries, guidePages, navGroups } from './registry'
import { LIB_LINKS } from './libLinks'
import { ADMIN_DEMO_URL, FULL_DEMO_URL, isDomesticMirror } from './site'
import { DocSearch } from './components/DocSearch'
import { GITHUB_URL, GitHubLink } from './components/GitHubLink'
import { StarPrompt } from './components/StarPrompt'
import { ApiTable } from './components/GuideTable'
import { I18nGuide, Overview, ThemeGuide } from './pages/Guide'
import { JsonSchemaFormGuide } from './pages/JsonSchemaFormGuide'
import { AdminGuide } from './pages/AdminGuide'
import { CliGuide } from './pages/CliGuide'
import { HeadlessGuide } from './pages/HeadlessGuide'
import { AiBestPracticesGuide } from './pages/AiBestPractices'
import { Changelog } from './pages/Changelog'
import { Blog } from './pages/Blog'
import { Chat } from './pages/Chat'
import { ComponentsGallery, Home } from './pages/Home'
import { Playground } from './pages/Playground'
import { PressGuide } from './pages/PressGuide'
import { VariablesGuide } from './pages/Variables'
import { UseExamples, USE_CASE_SUBMIT_URL } from './pages/UseExamples'
import { pick, type DocDemo, type DocEntry, type Lang } from './types'
import { DocLangContext } from './demo-i18n'
import { VERSION } from './version'
import './styles.css'

/* ------------------------------------------------------------------ *
 * 极简 hash 路由：#/en/button、#/zh/playground、#/zh/blog/0.0.13
 * 默认英文（Solid 用户以海外为主），中文作为第二语言
 * 页面名允许多段，斜杠后全部保留，供博客这类「列表 + 详情」共用一个入口
 * ------------------------------------------------------------------ */

const parseRoute = (): { lang: Lang; page: string } => {
  const raw = (typeof location === 'undefined' ? '' : location.hash).replace(/^#\/?/, '')
  const [langRaw, ...rest] = raw.split('/')
  return { lang: langRaw === 'zh' ? 'zh' : 'en', page: rest.join('/') || 'home' }
}

const toHash = (lang: Lang, page: string) => `#/${lang}/${page}`

/* ------------------------------------------------------------------ *
 * 组件章节页
 * ------------------------------------------------------------------ */

function ComponentPage(props: { entry: DocEntry; lang: Lang }) {
  const t = (zh: string, en: string) => (props.lang === 'zh' ? zh : en)

  const sections = createMemo<DocDemo[]>(() => {
    const list: DocDemo[] = []
    if (props.entry.demo) {
      list.push({
        title: { zh: '基础用法', en: 'Basic usage' },
        demo: props.entry.demo,
        code: props.entry.code,
      })
    }
    list.push(...(props.entry.demos ?? []))
    return list
  })

  // 是否整体展示示例代码；关掉后代码块完全不渲染，只留演示
  // Whether the demo code blocks are rendered at all; when off, only previews remain
  const [showCode, setShowCode] = createSignal(true)
  // 每个示例的代码展开状态；「全部展开 / 全部收起」一次性写入所有示例
  // Per-demo code open state; the header button writes all demos at once
  const [openMap, setOpenMap] = createSignal<Record<number, boolean>>({})
  const allOpen = () =>
    sections().length > 0 && sections().every((_, index) => openMap()[index] === true)
  const toggleAll = () => {
    const next = !allOpen()
    setOpenMap(Object.fromEntries(sections().map((_, index) => [index, next])))
  }
  createEffect(() => {
    // 切换到另一个组件时重置为全部折叠 / Reset to all collapsed when navigating to another component
    props.entry
    setOpenMap({})
  })

  return (
    <div class="doc-page">
      <div class="doc-page__headline">
        <h1>{pick(props.entry.name, props.lang)}</h1>
        <Show when={props.entry.badge}>
          {badge => <span class="doc-badge">{pick(badge(), props.lang)}</span>}
        </Show>
        <Show when={sections().length}>
          <div class="doc-page__actions">
            <Button
              size="sm"
              variant="ghost"
              aria-pressed={!showCode()}
              onClick={() => setShowCode(value => !value)}
            >
              <Icon name={showCode() ? 'eye-off' : 'code'} size="sm" />
              {showCode() ? t('隐藏代码', 'Hide code') : t('显示代码', 'Show code')}
            </Button>
            <Show when={showCode()}>
              <Button size="sm" variant="ghost" aria-expanded={allOpen()} onClick={toggleAll}>
                <Icon name={allOpen() ? 'chevron-up' : 'chevron-down'} size="sm" />
                {allOpen() ? t('全部收起', 'Collapse all') : t('全部展开', 'Expand all')}
              </Button>
            </Show>
          </div>
        </Show>
      </div>
      <p class="doc-lead">{pick(props.entry.desc, props.lang)}</p>

      <For each={sections()}>
        {(section, index) => (
          <section class="doc-demo">
            <h2 class="doc-demo__title">
              <span class="doc-demo__index">{String(index() + 1).padStart(2, '0')}</span>
              {pick(section.title, props.lang)}
              <Show when={section.since}>
                {since => (
                  <span class="doc-badge">
                    {t(`${since()} 新增`, `New in ${since()}`)}
                  </span>
                )}
              </Show>
            </h2>
            <Show when={section.desc}>
              <p class="doc-demo__desc">{pick(section.desc!, props.lang)}</p>
            </Show>
            <div class="doc-preview">
              <div class="doc-preview__label">{t('示例', 'Preview')}</div>
              <div>{section.demo()}</div>
            </div>
            <Show when={showCode()}>
              <CodeBlock
                code={section.code}
                language="tsx"
                title="TSX"
                collapsible
                open={openMap()[index()] === true}
                onOpenChange={value => setOpenMap(map => ({ ...map, [index()]: value }))}
              />
            </Show>
          </section>
        )}
      </For>

      <Show when={!sections().length}>
        <CodeBlock code={props.entry.code} language="tsx" title="TSX" collapsible />
      </Show>

      <Show when={props.entry.props?.length}>
        <h2>{t('API', 'API')}</h2>
        <ApiTable
          lang={props.lang}
          rows={props.entry.props!}
          nameTitle="Prop"
          typeTitle="Type"
          defaultTitle="Default"
          descTitle={t('说明', 'Description')}
        />
      </Show>

      <Show when={props.entry.more}>
        {more => (
          <p class="doc-note">
            <a href={more().href} target="_blank" rel="noreferrer">
              {pick(more().label ?? { zh: '更多 API 与配置项', en: 'More API and options' }, props.lang)} →
            </a>
          </p>
        )}
      </Show>
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * 布局
 * ------------------------------------------------------------------ */

interface GuideNavItem {
  id: string
  zh: string
  en: string
  icon: IconName
  /** 子站或外链：存在时渲染为 <a>，不走 hash 路由 */
  href?: string
}

/** 后台与完整后台演示都是文档站子路径，生产环境用相对地址跟随 GitHub / ESA 部署 */
const GUIDE_NAV: GuideNavItem[] = [
  { id: 'components', zh: '组件总览', en: 'All components', icon: 'menu' },
  { id: 'overview', zh: '介绍', en: 'Introduction', icon: 'info' },
  { id: 'press', zh: '文档框架 ew-solid-press', en: 'Docs framework ew-solid-press', icon: 'bookmark' },
  { id: 'theme', zh: '主题', en: 'Themes', icon: 'sun' },
  { id: 'variables', zh: '设计变量', en: 'Design variables', icon: 'palette' },
  { id: 'json-schema-form', zh: 'JSON Schema 表单', en: 'JSON Schema Form', icon: 'database' },
  { id: 'admin', zh: '后台方案', en: 'Admin', icon: 'layers' },
  { id: 'admin-demo', zh: 'Admin 在线演示', en: 'Admin demo', icon: 'external-link', href: ADMIN_DEMO_URL },
  {
    id: 'full-admin-demo',
    zh: 'Full 后台在线演示',
    en: 'Full admin demo',
    icon: 'external-link',
    href: FULL_DEMO_URL,
  },
  { id: 'use-examples', zh: '使用案例', en: 'Use cases', icon: 'grid' },
  { id: 'submit-use-case', zh: '添加案例', en: 'Add a case', icon: 'plus', href: USE_CASE_SUBMIT_URL },
  { id: 'chat', zh: 'AI 在线对话', en: 'AI chat', icon: 'message' },
  { id: 'cli', zh: 'CLI 脚手架', en: 'CLI scaffold', icon: 'terminal' },
  { id: 'headless', zh: 'Headless 无头逻辑', en: 'Headless', icon: 'code' },
  { id: 'ai-best-practices', zh: 'AI 最佳实践', en: 'AI best practices', icon: 'bookmark' },
  { id: 'i18n', zh: '国际化', en: 'i18n', icon: 'link' },
  { id: 'playground', zh: 'Playground', en: 'Playground', icon: 'edit' },
  { id: 'blog', zh: '版本博客', en: 'Blog', icon: 'bookmark' },
  { id: 'changelog', zh: '更新日志', en: 'Changelog', icon: 'history' },
  { id: 'github', zh: 'GitHub 源码', en: 'GitHub source', icon: 'github', href: GITHUB_URL },
  // 已经在国内镜像时不再重复展示指向自身的入口
  // Hide the mirror entry when the current site is the mirror itself
  ...(isDomesticMirror
    ? []
    : [
        {
          id: 'domestic',
          zh: '国内访问地址',
          en: 'Domestic mirror',
          icon: 'external-link' as const,
          href: 'https://ew-solid-ui.eveningwater.com/#/',
        },
      ]),
]

function Shell(props: {
  lang: Lang
  page: string
  navigate: (lang: Lang, page: string) => void
}) {
  const [menuOpen, setMenuOpen] = createSignal(false)
  const t = (zh: string, en: string) => (props.lang === 'zh' ? zh : en)

  const entry = createMemo(() => findEntry(props.page))
  // 详情页（如 blog/0.0.13）按第一段匹配导航与 404 判断
  // Detail routes such as blog/0.0.13 match the nav and 404 check on their first segment
  const pageRoot = () => props.page.split('/')[0]
  const go = (page: string) => {
    setMenuOpen(false)
    props.navigate(props.lang, page)
  }

  let sidebarEl: HTMLElement | undefined
  // 切换页面（含搜索跳转）后把选中项滚入可视区
  createEffect(() => {
    props.page
    queueMicrotask(() => {
      sidebarEl
        ?.querySelector<HTMLElement>('.doc-sidebar__link.is-active')
        ?.scrollIntoView({ block: 'nearest' })
    })
  })

  return (
    <div class="doc-shell">
      <header class="doc-header">
        <Button
          variant="ghost"
          size="sm"
          class="doc-header__menu"
          aria-label={t('菜单', 'Menu')}
          aria-expanded={menuOpen()}
          onClick={() => setMenuOpen(value => !value)}
        >
          <Icon name={menuOpen() ? 'close' : 'menu'} />
        </Button>
        <a class="doc-brand" href={toHash(props.lang, 'home')}>
          <span class="doc-brand__mark">ew</span>
          ew-solid-ui
          <StatusBadge label={VERSION} tone="muted" />
        </a>

        <div class="doc-header__search">
          <DocSearch lang={props.lang} onSelect={go} />
        </div>

        <div class="doc-header__actions">
          <GitHubLink lang={props.lang} />

          <div class="doc-lang" role="group" aria-label={t('语言', 'Language')}>
            <Button
              variant="ghost"
              size="sm"
              class={`doc-lang__item${props.lang === 'en' ? ' is-active' : ''}`}
              onClick={() => props.navigate('en', props.page)}
            >
              EN
            </Button>
            <Button
              variant="ghost"
              size="sm"
              class={`doc-lang__item${props.lang === 'zh' ? ' is-active' : ''}`}
              onClick={() => props.navigate('zh', props.page)}
            >
              中文
            </Button>
          </div>

          <div class="doc-themes">
            <ThemeSwitcher aria-label={t('主题', 'Theme')} />
          </div>
        </div>
      </header>

      <aside
        class="doc-sidebar"
        classList={{ 'is-open': menuOpen() }}
        ref={el => {
          sidebarEl = el
        }}
      >
        <div class="doc-sidebar__search">
          <DocSearch lang={props.lang} onSelect={go} />
        </div>
        <nav>
          <p class="doc-sidebar__title">{t('指南', 'Guide')}</p>
          <For each={GUIDE_NAV}>
            {item =>
              item.href ? (
                <a class="doc-sidebar__link" href={item.href} target="_blank" rel="noreferrer">
                  <Icon name={item.icon} size="sm" />
                  {props.lang === 'zh' ? item.zh : item.en}
                </a>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  class={`doc-sidebar__link${pageRoot() === item.id ? ' is-active' : ''}`}
                  onClick={() => go(item.id)}
                >
                  <Icon name={item.icon} size="sm" />
                  {props.lang === 'zh' ? item.zh : item.en}
                </Button>
              )
            }
          </For>

          <For each={navGroups}>
            {group => (
              <>
                <p class="doc-sidebar__title">{props.lang === 'zh' ? group.zh : group.en}</p>
                <For each={entries.filter(item => item.group === group.id)}>
                  {item => (
                    <Button
                      variant="ghost"
                      size="sm"
                      class={`doc-sidebar__link${pageRoot() === item.id ? ' is-active' : ''}`}
                      onClick={() => go(item.id)}
                    >
                      {pick(item.name, props.lang)}
                    </Button>
                  )}
                </For>
              </>
            )}
          </For>
        </nav>
        <p class="doc-sidebar__foot">
          {t('设计令牌驱动 · 零 CSS-in-JS', 'Token-driven · No CSS-in-JS')}
        </p>
      </aside>

      <main class="doc-content" onClick={() => setMenuOpen(false)}>
        <Show when={props.page === 'home'}>
          <Home lang={props.lang} />
        </Show>
        <Show when={props.page === 'components'}>
          <ComponentsGallery lang={props.lang} />
        </Show>
        <Show when={props.page === 'overview'}>
          <Overview lang={props.lang} />
        </Show>
        <Show when={props.page === 'press'}>
          <PressGuide lang={props.lang} />
        </Show>
        <Show when={props.page === 'theme'}>
          <ThemeGuide lang={props.lang} />
        </Show>
        <Show when={props.page === 'variables'}>
          <VariablesGuide lang={props.lang} />
        </Show>
        <Show when={props.page === 'json-schema-form'}>
          <JsonSchemaFormGuide lang={props.lang} />
        </Show>
        <Show when={props.page === 'admin'}>
          <AdminGuide lang={props.lang} />
        </Show>
        <Show when={props.page === 'use-examples'}>
          <UseExamples lang={props.lang} />
        </Show>
        <Show when={props.page === 'cli'}>
          <CliGuide lang={props.lang} />
        </Show>
        <Show when={props.page === 'chat'}>
          <Chat lang={props.lang} />
        </Show>
        <Show when={props.page === 'headless'}>
          <HeadlessGuide lang={props.lang} />
        </Show>
        <Show when={props.page === 'ai-best-practices'}>
          <AiBestPracticesGuide lang={props.lang} />
        </Show>
        <Show when={props.page === 'i18n'}>
          <I18nGuide
            lang={props.lang}
            onLocale={lang => props.navigate(lang, 'i18n')}
          />
        </Show>
        <Show when={props.page === 'playground'}>
          <Playground lang={props.lang} />
        </Show>
        <Show when={props.page === 'changelog'}>
          <Changelog lang={props.lang} />
        </Show>
        <Show when={pageRoot() === 'blog'}>
          <Blog lang={props.lang} slug={props.page.split('/')[1]} />
        </Show>
        <Show when={entry()}>
          {current => <ComponentPage entry={current()} lang={props.lang} />}
        </Show>
        <Show
          when={
            !entry() && !(guidePages as readonly string[]).includes(pageRoot())
          }
        >
          <div class="doc-page">
            <h1>404</h1>
            <p class="doc-lead">
              {t('页面不存在。', 'Page not found.')}{' '}
              <a href={toHash(props.lang, 'home')}>{t('回到首页', 'Back home')}</a>
            </p>
          </div>
        </Show>
        <footer class="doc-footer">
          <div class="doc-footer__links">
            <span class="doc-footer__title">{t('友情链接', 'Links')}</span>
            <a href="https://www.eveningwater.com" target="_blank" rel="noreferrer">
              eveningwater.com
            </a>
            <a href="https://github.com/ew-solid-ui/ew-solid-ui" target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a href="https://www.npmjs.com/package/ew-solid-ui" target="_blank" rel="noreferrer">
              npm
            </a>
            <a href="https://ew-code-editor.eveningwater.com" target="_blank" rel="noreferrer">
              {t('在线代码编辑器', 'Online code editor')}
            </a>
            <For each={LIB_LINKS}>
              {link => (
                <a href={link.href} target="_blank" rel="noreferrer">
                  {link.label}
                </a>
              )}
            </For>
          </div>
          <div class="doc-footer__meta">
            <span>MIT License · ew-solid-ui</span>
            <span>
              {t('由', 'Built by')}{' '}
              <a href="https://www.eveningwater.com" target="_blank" rel="noreferrer">
                eveningwater
              </a>{' '}
              {t('维护', '')}
            </span>
          </div>
        </footer>
      </main>
      <BackTop bottom={28} />
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * 入口
 * ------------------------------------------------------------------ */

export function App() {
  const [route, setRoute] = createSignal(parseRoute())

  onMount(() => {
    if (!location.hash) history.replaceState(null, '', toHash('en', 'home'))
    const onHashChange = () => setRoute(parseRoute())
    window.addEventListener('hashchange', onHashChange)
    onCleanup(() => window.removeEventListener('hashchange', onHashChange))
  })

  createEffect(() => {
    document.documentElement.lang = route().lang === 'en' ? 'en' : 'zh-CN'
  })

  const navigate = (lang: Lang, page: string) => {
    location.hash = toHash(lang, page)
    setRoute({ lang, page })
  }

  const locale = () => (route().lang === 'en' ? enUS : zhCN)

  return (
    <ThemeProvider defaultTheme="classic" storageKey="ew-solid-ui-docs">
      <LocaleProvider locale={locale()}>
        <DocLangContext.Provider value={() => route().lang}>
          <Show
            when={route().page === 'home'}
            fallback={<Shell lang={route().lang} page={route().page} navigate={navigate} />}
          >
            <Home lang={route().lang} />
          </Show>
        </DocLangContext.Provider>
        {/* 首次访问若干秒后提示点 Star，关闭后冷却两周 / Asks for a star a few seconds after the first visit and snoozes for two weeks once dismissed */}
        <StarPrompt lang={route().lang} />
        {/* 命令式浮层宿主：confirmDialog / toast 依赖它们渲染 */}
        <Toasts />
        <ConfirmHost />
        <Notifications />
      </LocaleProvider>
    </ThemeProvider>
  )
}
