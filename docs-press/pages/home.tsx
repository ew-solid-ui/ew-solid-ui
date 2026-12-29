import { For } from 'solid-js'
import {
  Button,
  CodeBlock,
  Icon,
  Link,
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
import { entries, navGroups } from '../../docs/registry'
import { LIB_LINKS } from '../../docs/libLinks'
import { GitHubLink } from '../../docs/components/GitHubLink'
import type { Lang } from '../../docs/types'
import { COMPONENT_COUNT, VERSION } from '../../docs/version'

const COPY = {
  zh: {
    eyebrow: `v${VERSION} · Solid.js · TypeScript`,
    sub: '一套完整的 Solid.js 组件库',
    desc: `${COMPONENT_COUNT} 个开箱即用的基础组件，另有 ProComponents、bits 动效与 charts 图表；6 套主题、内置中英文文案、零 CSS-in-JS 运行时。按需引入，类型完整，键盘与读屏友好。`,
    start: '开始使用',
    docs: '查看文档',
    features: '为什么选择它',
    bits: '动效与动态背景',
    bitsDesc: '令牌驱动的动效小品与动态背景，可按需安装 ew-solid-bits。',
    backgrounds: '动态背景',
    backgroundsDesc: '四种可直接铺在 hero 或整页的动态背景：纯 CSS 优先，粒子用 canvas 并在离屏时自动暂停。',
    categories: '按分类浏览',
    quick: '几分钟接入',
    quickDesc: '只需要两层 Provider 和一次样式引入，其余能力按需使用。',
  },
  en: {
    eyebrow: `v${VERSION} · Solid.js · TypeScript`,
    sub: 'A complete component library for Solid.js',
    desc: `${COMPONENT_COUNT} production-ready core components, plus ProComponents, bits effects and ECharts charts — 6 themes, built-in zh/en copy and no CSS-in-JS runtime. Tree-shakeable, fully typed, keyboard and screen-reader friendly.`,
    start: 'Get started',
    docs: 'Read the docs',
    features: 'Why ew-solid-ui',
    bits: 'Effects & backgrounds',
    bitsDesc: 'Token-driven effects and animated backgrounds, installable as ew-solid-bits.',
    backgrounds: 'Animated backgrounds',
    backgroundsDesc: 'Four backgrounds ready for a hero or a full page: CSS first, canvas particles pause themselves off-screen.',
    categories: 'Browse by category',
    quick: 'Up and running in minutes',
    quickDesc: 'Two providers and one style import — everything else is opt-in.',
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

/** 分组图标：首页分类卡片与组件总览共用 / Shared by the home category cards and the overview */
export const GROUP_ICONS: Record<string, IconName> = {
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

/**
 * 友情链接里的相对地址只拼站点 base，不带语言前缀：press 自己的文档站部署在
 * `${BASE_URL}ew-solid-press/`，拼上 `zh/` 会 404。绝对地址原样保留。
 * Relative lib links join the site base only — the press site lives at
 * `${BASE_URL}ew-solid-press/`, and adding the locale prefix would 404.
 */
const libHref = (href: string): string =>
  /^https?:/i.test(href) ? href : `${import.meta.env.BASE_URL}${href.replace(/^\.?\//, '')}`

/**
 * 首页落地页：外壳（导航、语言、搜索、主题切换、页脚之外的部分）全部复用 press 主题，
 * 这里只保留主视觉与各内容区块；站内链接按当前语言与站点 base 拼成 path 路由。
 * Landing page: the shell (nav, locale, search, theme switcher) comes from the press theme,
 * this page only owns the hero and content sections. Links are path routes built from the
 * current locale and the site base.
 */
export function HomePage(props: { lang: Lang }) {
  const t = () => COPY[props.lang]
  const href = (path: string): string =>
    `${import.meta.env.BASE_URL}${props.lang === 'zh' ? 'zh/' : ''}${path}`
  /** 分类卡片落到总览页对应的分组锚点 / Category cards deep-link into the overview page */
  const groupHref = (groupId: string): string => `${href('components')}#${groupId}`

  return (
    <div class="landing">
      {/* 主题的 Layout 已经提供唯一的 <main>，这里只能用 div，避免重复的主内容地标 */}
      {/* The theme Layout already owns the only <main>: a nested one would duplicate the landmark */}
      <div class="landing__main">
        <section class="landing__hero">
          <AuroraBackground class="landing__hero-bg" speed={24} opacity={0.6} />
          <p class="doc-hero__eyebrow">{t().eyebrow}</p>
          <h1>ew-solid-ui</h1>
          <p class="landing__sub">{t().sub}</p>
          <p class="landing__desc">{t().desc}</p>
          <div class="landing__cta">
            <Button variant="primary" size="lg" href={href('components/button')}>
              {t().start}
              <Icon name="arrow-right" size="sm" />
            </Button>
            <Button variant="ghost" size="lg" href={href('guide/overview')}>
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
              <b>6</b>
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
                  <Link class="doc-home__cat" href={groupHref(group.id)} underline={false}>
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
      </div>

      <footer class="landing__footer">
        <div class="landing__footer-inner">
          <span>MIT License · ew-solid-ui {VERSION}</span>
          <span class="doc-row" style={{ gap: '16px' }}>
            <Link class="landing__footer-link" href={href('guide/overview')} underline={false}>
              {props.lang === 'zh' ? '文档' : 'Documentation'}
            </Link>
            <Link class="landing__footer-link" href={href('components/button')} underline={false}>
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
                  href={libHref(link.href)}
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