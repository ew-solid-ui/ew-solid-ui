import { For, Show, createSignal } from 'solid-js'
import {
  Button,
  CodeBlock,
  Icon,
  Link,
  StatusBadge,
  ThemeSwitcher,
  brandIconPaths,
  iconPaths,
  type IconName,
} from 'ew-solid-ui'
import {
  AuroraBackground,
  CountUp,
  DotGridBackground,
  GradientText,
  GridBeamsBackground,
  Marquee,
  ParticleField,
  ShinyText,
  SpotlightCard,
  Typewriter,
} from 'ew-solid-bits'
import { entries, navGroups } from '../registry'
import { LIB_LINKS } from '../libLinks'
import { GitHubLink } from '../components/GitHubLink'

import { DocSearch } from '../components/DocSearch'
import { pick, type Lang } from '../types'
import { COMPONENT_COUNT, VERSION } from '../version'

const COPY = {
  zh: {
    eyebrow: `v${VERSION} · Solid.js · TypeScript`,
    sub: '一套完整的 Solid.js 组件库',
    desc: `${COMPONENT_COUNT} 个开箱即用的基础组件，另有 ProComponents、bits 动效与 charts 图表；6 套主题、内置中英文文案、零 CSS-in-JS 运行时。按需引入，类型完整，键盘与读屏友好。`,
    start: '开始使用',
    docs: '查看文档',
    install: '安装',
    features: '为什么选择它',
    bits: '动效与动态背景',
    bitsDesc: '令牌驱动的动效小品与动态背景，可按需安装 ew-solid-bits。',
    backgrounds: '动态背景',
    backgroundsDesc: '四种可直接铺在 hero 或整页的动态背景：纯 CSS 优先，粒子用 canvas 并在离屏时自动暂停。',
    categories: '按分类浏览',
    quick: '几分钟接入',
    quickDesc: '只需要两层 Provider 和一次样式引入，其余能力按需使用。',
    links: {
      components: '组件',
      guide: '指南',
      theme: '主题',
      playground: 'Playground',
      chat: 'AI 对话',
    },
  },
  en: {
    eyebrow: `v${VERSION} · Solid.js · TypeScript`,
    sub: 'A complete component library for Solid.js',
    desc: `${COMPONENT_COUNT} production-ready core components, plus ProComponents, bits effects and ECharts charts — 6 themes, built-in zh/en copy and no CSS-in-JS runtime. Tree-shakeable, fully typed, keyboard and screen-reader friendly.`,
    start: 'Get started',
    docs: 'Read the docs',
    install: 'Install',
    features: 'Why ew-solid-ui',
    bits: 'Effects & backgrounds',
    bitsDesc: 'Token-driven effects and animated backgrounds, installable as ew-solid-bits.',
    backgrounds: 'Animated backgrounds',
    backgroundsDesc: 'Four backgrounds ready for a hero or a full page: CSS first, canvas particles pause themselves off-screen.',
    categories: 'Browse by category',
    quick: 'Up and running in minutes',
    quickDesc: 'Two providers and one style import — everything else is opt-in.',
    links: {
      components: 'Components',
      guide: 'Guide',
      theme: 'Themes',
      playground: 'Playground',
      chat: 'AI chat',
    },
  },
}

const FEATURES = [
  {
    icon: 'sun' as IconName,
    zh: { title: '6 套主题', desc: '纸韵 / 墨夜 / 薄荷 / 樱粉 / 晴空 / 琉璃，切换只改一组 CSS 变量。' },
    en: { title: '6 themes', desc: 'Classic / Ink / Mint / Sakura / Sky / Glass, switched by CSS variables only.' },
  },
  {
    icon: 'image' as IconName,
    zh: { title: '零运行时样式', desc: '纯 CSS 与设计令牌，支持按组件引入样式文件。' },
    en: { title: 'No style runtime', desc: 'Plain CSS plus tokens; import per-component styles on demand.' },
  },
  {
    icon: 'link' as IconName,
    zh: { title: '组件内建 i18n', desc: 'zhCN / enUS 语言包内置，LocaleProvider 一行切换。' },
    en: { title: 'Built-in i18n', desc: 'zhCN / enUS dictionaries bundled, switch with one LocaleProvider.' },
  },
  {
    icon: 'spark' as IconName,
    zh: { title: 'AI 对话组件', desc: 'Bubble / Sender / Conversations / createChat 覆盖对话场景。' },
    en: { title: 'AI chat kit', desc: 'Bubble / Sender / Conversations / createChat for chat interfaces.' },
  },
  {
    icon: 'check' as IconName,
    zh: { title: '默认无障碍', desc: '键盘导航、焦点管理、Esc 与外部点击关闭、ARIA 属性齐备。' },
    en: { title: 'Accessible by default', desc: 'Keyboard nav, focus restore, Esc / outside click, full ARIA wiring.' },
  },
  {
    icon: 'layers' as IconName,
    zh: { title: '分层扩展包', desc: 'ProComponents、bits 动效、charts 图表各自独立发布，按需组合。' },
    en: { title: 'Layered packages', desc: 'ProComponents, bits effects and charts ship separately and compose on demand.' },
  },
  {
    icon: 'menu' as IconName,
    zh: { title: 'Headless 分层', desc: '纯函数 utils → 无头 hooks → 有样式组件，可逐层复用。' },
    en: { title: 'Headless layers', desc: 'Pure utils → headless hooks → styled components, reusable at each layer.' },
  },
]

const QUICK_CODE = `import { render } from 'solid-js/web'
import { Button, ThemeProvider, Toasts, ConfirmHost } from 'ew-solid-ui'
import 'ew-solid-ui/styles.css'

render(
  () => (
    <ThemeProvider defaultTheme="classic">
      <Button variant="primary">Get started</Button>
      <Toasts />
      <ConfirmHost />
    </ThemeProvider>
  ),
  document.getElementById('root')!,
)`

const GROUP_ICONS: Record<string, IconName> = {
  basic: 'spark',
  layout: 'menu',
  form: 'edit',
  data: 'menu',
  charts: 'chart',
  bits: 'spark',
  pro: 'chart',
  feedback: 'info',
  ai: 'robot',
  media: 'image',
}

export function Home(props: { lang: Lang }) {
  const [menuOpen, setMenuOpen] = createSignal(false)
  const t = () => COPY[props.lang]
  const href = (page: string) => `#/${props.lang}/${page}`
  const closeMenu = () => setMenuOpen(false)

  return (
    <div class="landing">
      <header class="landing__header">
        <div class="landing__bar">
          <Link class="doc-brand" href={href('home')} onClick={closeMenu} underline={false}>
            <span class="doc-brand__mark">ew</span>
            ew-solid-ui
            <StatusBadge label={VERSION} tone="muted" />
          </Link>

          <nav class="landing__nav" classList={{ 'is-open': menuOpen() }}>
            <Link
              class="landing__nav-link"
              href={href('components')}
              onClick={closeMenu}
              underline={false}
            >
              {t().links.components}
            </Link>
            <Link
              class="landing__nav-link"
              href={href('overview')}
              onClick={closeMenu}
              underline={false}
            >
              {t().links.guide}
            </Link>
            <Link
              class="landing__nav-link"
              href={href('theme')}
              onClick={closeMenu}
              underline={false}
            >
              {t().links.theme}
            </Link>
            <Link
              class="landing__nav-link"
              href={href('playground')}
              onClick={closeMenu}
              underline={false}
            >
              {t().links.playground}
            </Link>
            <Link
              class="landing__nav-link"
              href={href('chat')}
              onClick={closeMenu}
              underline={false}
            >
              {t().links.chat}
            </Link>
          </nav>

          <div class="landing__search">
            <DocSearch
              lang={props.lang}
              onSelect={page => {
                closeMenu()
                location.hash = href(page).slice(1)
              }}
            />
          </div>

          <div class="landing__actions">
            <div class="doc-lang" role="group" aria-label={props.lang === 'zh' ? '语言' : 'Language'}>
              <Link
                class={`landing__lang${props.lang === 'en' ? ' is-active' : ''}`}
                href="#/en/home"
                underline={false}
              >
                EN
              </Link>
              <Link
                class={`landing__lang${props.lang === 'zh' ? ' is-active' : ''}`}
                href="#/zh/home"
                underline={false}
              >
                中文
              </Link>
            </div>

            <div class="doc-themes">
              <ThemeSwitcher aria-label={props.lang === 'zh' ? '主题' : 'Theme'} />
            </div>

            <Button variant="primary" size="sm" class="landing__start" href={href('components')}>
              {t().start}
            </Button>

            <Button
              variant="ghost"
              size="sm"
              class="landing__menu"
              aria-label={props.lang === 'zh' ? '菜单' : 'Menu'}
              aria-expanded={menuOpen()}
              onClick={() => setMenuOpen(value => !value)}
            >
              <Icon name={menuOpen() ? 'close' : 'menu'} size="sm" />
            </Button>
          </div>
        </div>
      </header>

      <main class="landing__main">
        <section class="landing__hero">
          <AuroraBackground class="landing__hero-bg" speed={24} opacity={0.6} />
          <p class="doc-hero__eyebrow">{t().eyebrow}</p>
          <h1>ew-solid-ui</h1>
          <p class="landing__sub">{t().sub}</p>
          <p class="landing__desc">{t().desc}</p>
          <div class="landing__cta">
            <Button variant="primary" size="lg" href={href('components')}>
              {t().start}
              <Icon name="arrow-right" size="sm" />
            </Button>
            <Button variant="ghost" size="lg" href={href('overview')}>
              {t().docs}
            </Button>
            <GitHubLink lang={props.lang} size="lg" />
          </div>
          <div class="landing__install">
            <code>pnpm add ew-solid-ui solid-js</code>
          </div>

          <div class="doc-home__stats landing__stats">
            <div class="doc-home__stat">
              <b>{COMPONENT_COUNT}</b>
              <span>{props.lang === 'zh' ? '组件' : 'Components'}</span>
            </div>
            <div class="doc-home__stat">
              <b>5</b>
              <span>{props.lang === 'zh' ? '主题' : 'Themes'}</span>
            </div>
            <div class="doc-home__stat">
              <b>{Object.keys(iconPaths).length + Object.keys(brandIconPaths).length}</b>
              <span>{props.lang === 'zh' ? '内置图标' : 'Icons'}</span>
            </div>
            <div class="doc-home__stat">
              <b>0</b>
              <span>{props.lang === 'zh' ? '样式运行时' : 'Style runtime'}</span>
            </div>
          </div>
        </section>

        <section class="landing__illustration" aria-hidden="true">
          <Icon name="console-illustration" viewBox="0 0 960 260" class="doc-illu" />
        </section>

        <section class="landing__section">
          <h2>{t().features}</h2>
          <div class="doc-cards">
            <For each={FEATURES}>
              {feature => (
                <div class="doc-card doc-home__feature">
                  <Icon name={feature.icon} size="lg" color="var(--ew-accent)" />
                  <h3>{feature[props.lang].title}</h3>
                  <p>{feature[props.lang].desc}</p>
                </div>
              )}
            </For>
          </div>
        </section>

        <section class="landing__section">
          <h2>{t().bits}</h2>
          <p class="landing__section-desc">{t().bitsDesc}</p>
          <div class="landing__bits">
            <div class="landing__bit">
              <span class="landing__bit-label">ShinyText</span>
              <ShinyText class="landing__bit-title">Solid UI</ShinyText>
            </div>
            <div class="landing__bit">
              <span class="landing__bit-label">GradientText</span>
              <GradientText class="landing__bit-title">Tokens & Themes</GradientText>
            </div>
            <div class="landing__bit">
              <span class="landing__bit-label">Marquee</span>
              <Marquee
                duration={16}
                content={() => (
                  <div class="landing__tags">
                    <For each={['button', 'chart', 'carousel', 'picker', 'upload', 'chat']}>
                      {name => <span class="landing__tag">{name}</span>}
                    </For>
                  </div>
                )}
              />
            </div>
            <div class="landing__bit landing__bit--spot">
              <SpotlightCard radius={180}>
                <span class="landing__bit-label">SpotlightCard</span>
                <p class="landing__bit-text">
                  {props.lang === 'zh' ? '把光标移进来看看。' : 'Move your cursor over this card.'}
                </p>
              </SpotlightCard>
            </div>
            <div class="landing__bit">
              <span class="landing__bit-label">CountUp</span>
              <b class="landing__count">
                <CountUp value={COMPONENT_COUNT} duration={1400} />
              </b>
              <span class="landing__bit-text">
                {props.lang === 'zh' ? '个组件' : 'components'}
              </span>
            </div>
            <div class="landing__bit">
              <span class="landing__bit-label">Typewriter</span>
              <div class="landing__bit-title">
                <Typewriter words={['ship faster.', 'stay tiny.', 'feel native.']} />
              </div>
            </div>
          </div>
        </section>

        <section class="landing__section">
          <h2>{t().backgrounds}</h2>
          <p class="landing__section-desc">{t().backgroundsDesc}</p>
          <div class="landing__bgs">
            <div class="landing__bg-demo">
              <AuroraBackground speed={16} />
              <span class="landing__bg-label">Aurora</span>
            </div>
            <div class="landing__bg-demo">
              <DotGridBackground />
              <span class="landing__bg-label">Dot grid</span>
            </div>
            <div class="landing__bg-demo">
              <GridBeamsBackground />
              <span class="landing__bg-label">Grid beams</span>
            </div>
            <div class="landing__bg-demo">
              <ParticleField />
              <span class="landing__bg-label">Particle field</span>
            </div>
          </div>
        </section>

        <section class="landing__section landing__quick">
          <div>
            <h2>{t().quick}</h2>
            <p class="landing__section-desc">{t().quickDesc}</p>
            <CodeBlock language="bash" title="Terminal" code="pnpm add ew-solid-ui solid-js" />
          </div>
          <CodeBlock language="tsx" title="main.tsx" code={QUICK_CODE} collapsible maxHeight={260} />
        </section>

        <section class="landing__section">
          <h2>{t().categories}</h2>
          <div class="doc-home__cats">
            <For each={navGroups}>
              {group => {
                const count = entries.filter(entry => entry.group === group.id).length
                return (
                  <Link class="doc-home__cat" href={href('components')} underline={false}>
                    <span class="doc-home__cat-main">
                      <Icon name={GROUP_ICONS[group.id] ?? 'spark'} size="sm" />
                      {props.lang === 'zh' ? group.zh : group.en}
                    </span>
                    <span class="doc-home__cat-count">{count}</span>
                  </Link>
                )
              }}
            </For>
          </div>
        </section>
      </main>

      <footer class="landing__footer">
        {/* 接单合作广告位：由线上脚本 ew-coop-banner.js 注册的 Web Component 渲染。
            联系方式由这里显式传入（不传 wechat 就不会渲染微信入口），
            同时传 lang，切换站点语言时组件才会同步重绘正文与 aria-label。 */}
        {/* Coop banner rendered by the hosted ew-coop-banner.js Web Component; contacts are
            passed explicitly (omitting wechat drops that entry) and lang keeps the copy and
            aria-label in sync with the site language toggle. */}
        <div class="landing__coop">
          <ew-coop-banner
            variant="compact"
            lang={props.lang}
            email="eveningwater@qq.com"
            site="https://www.eveningwater.com/#coop"
          />
        </div>
        <div class="landing__footer-inner">
          <span>MIT License · ew-solid-ui {VERSION}</span>
          <span class="doc-row" style={{ gap: '16px' }}>
            <Link class="landing__footer-link" href={href('overview')} underline={false}>
              {props.lang === 'zh' ? '文档' : 'Documentation'}
            </Link>
            <Link class="landing__footer-link" href={href('components')} underline={false}>
              {props.lang === 'zh' ? '组件' : 'Components'}
            </Link>
            <Link
              class="landing__footer-link"
              href="https://github.com/ew-solid-ui/ew-solid-ui"
              target="_blank"
              rel="noreferrer"
              underline={false}
            >
              GitHub
            </Link>
            <Link
              class="landing__footer-link"
              href="https://www.eveningwater.com"
              target="_blank"
              rel="noreferrer"
              underline={false}
            >
              eveningwater.com
            </Link>
          </span>
        </div>
        <div class="landing__footer-inner landing__footer-links">
          <span>{props.lang === 'zh' ? '友情链接' : 'Links'}</span>
          <span class="doc-row" style={{ gap: '16px' }}>
            <For each={LIB_LINKS}>
              {link => (
                <Link
                  class="landing__footer-link"
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  underline={false}
                >
                  {link.label}
                </Link>
              )}
            </For>
          </span>
        </div>
      </footer>
    </div>
  )
}

export function ComponentsGallery(props: { lang: Lang }) {
  const t = (zh: string, en: string) => (props.lang === 'zh' ? zh : en)

  return (
    <div class="doc-page doc-page--wide">
      <h1>{t('组件总览', 'All components')}</h1>
      <p class="doc-lead">
        {t(
          `共 ${entries.length} 个组件页面（${COMPONENT_COUNT} 个核心组件 + pro / bits / charts 扩展包与变体页面），点击卡片进入示例、代码与 API 文档。`,
          `${entries.length} component pages (${COMPONENT_COUNT} core components plus the pro / bits / charts packages and variant pages). Click a card for examples, code and API docs.`,
        )}
      </p>

      <For each={navGroups}>
        {group => {
          const list = entries.filter(entry => entry.group === group.id)
          return (
            <section class="doc-gallery__group">
              <h2 class="doc-gallery__title">
                <Icon name={GROUP_ICONS[group.id] ?? 'spark'} size="sm" />
                {props.lang === 'zh' ? group.zh : group.en}
                <span class="doc-gallery__count">{list.length}</span>
              </h2>
              <div class="doc-gallery__grid">
                <For each={list}>
                  {entry => (
                    <a class="doc-gallery__card" href={`#/${props.lang}/${entry.id}`}>
                      <span class="doc-gallery__name">
                        {pick(entry.name, props.lang)}
                        <Show when={entry.badge}>
                          {badge => <span class="doc-badge">{pick(badge(), props.lang)}</span>}
                        </Show>
                      </span>
                      <span class="doc-gallery__desc">{pick(entry.desc, props.lang)}</span>
                    </a>
                  )}
                </For>
              </div>
            </section>
          )
        }}
      </For>
    </div>
  )
}
