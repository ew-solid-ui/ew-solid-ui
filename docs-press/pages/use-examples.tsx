import { For, Show, createMemo, createSignal } from 'solid-js'
import { Button, EWImage, Icon, InputField, Modal } from 'ew-solid-ui'
import { useExamples, type UseExample } from '../../docs/data/use-examples.generated'
import type { Lang } from '../../docs/types'

/** 提交案例 issue 模板地址 / Issue template for new submissions */
export const USE_CASE_SUBMIT_URL =
  'https://github.com/ew-solid-ui/ew-solid-ui/issues/new?template=use-example.yml'

/**
 * 静态资源按站点 base 补全：数据里的截图与演示站地址都是相对形式，
 * path 路由下相对地址会跟随当前路由解析，必须显式拼上 base。
 * Join asset paths with the site base: screenshots and demo URLs in the data are relative,
 * and with path routing a relative URL resolves against the current route instead.
 * 协议名按大小写不敏感匹配，`HTTPS://` 这类写法也要原样保留。
 * The protocol match is case-insensitive so `HTTPS://` style URLs are kept as-is.
 */
export const assetUrl = (path: string): string => {
  if (/^https?:/i.test(path)) return path
  return `${import.meta.env.BASE_URL}${path.replace(/^\.?\//, '')}`
}

/**
 * 案例正文里的本地图片同样是相对形式，插入前补上站点 base；外链、绝对路径与 data: 保持原样。
 * Local images inside the body HTML are relative too: join them with the site base before
 * insertion, leaving external, root-absolute and data: URLs untouched.
 */
const LOCAL_IMG_SRC = /(<img\b[^>]*?\ssrc=["'])(?:\.\/)?(?![a-z][a-z0-9+.-]*:|\/\/|\/)/gi
export const htmlWithBase = (html: string): string =>
  html.replace(LOCAL_IMG_SRC, `$1${import.meta.env.BASE_URL}`)

/** 使用案例页：语言由内容包装层传入，页面里不调 useDocs() */
export function UseExamplesPage(props: { lang: Lang }) {
  const t = (zh: string, en: string) => (props.lang === 'zh' ? zh : en)
  const [query, setQuery] = createSignal('')
  const [tag, setTag] = createSignal('')
  const [active, setActive] = createSignal<UseExample | null>(null)

  const tags = createMemo(() =>
    Array.from(new Set(useExamples.flatMap(item => item.tags))).sort((a, b) => a.localeCompare(b)),
  )

  const filtered = createMemo(() => {
    const keyword = query().trim().toLowerCase()
    return useExamples.filter(item => {
      if (tag() && !item.tags.includes(tag())) return false
      if (!keyword) return true
      return [
        item.title,
        item.titleEn ?? '',
        item.summary,
        item.summaryEn ?? '',
        item.author,
        ...item.tags,
      ].some(value => value.toLowerCase().includes(keyword))
    })
  })

  const titleOf = (item: UseExample) =>
    props.lang === 'zh' ? item.title : item.titleEn || item.title
  const summaryOf = (item: UseExample) =>
    props.lang === 'zh' ? item.summary : item.summaryEn || item.summary

  const links = {
    /**
     * 官方演示的绝对地址原样保留：press 产物只交付文档页，没有 admin / full 演示目录，
     * 改写成 `${BASE_URL}admin/` 只会得到 404。
     * Keep the official absolute URLs: the press build ships docs pages only and has no
     * admin / full demo directories, so rewriting them to `${BASE_URL}admin/` would 404.
     */
    site: (item: UseExample): string | undefined =>
      item.site ? assetUrl(item.site) : undefined,
  }

  const submit = () => window.open(USE_CASE_SUBMIT_URL, '_blank', 'noopener')

  return (
    <div class="doc-page use-cases">
      <div class="doc-page__headline">
        <h1>{t('使用案例', 'Use cases')}</h1>
        <div class="doc-page__actions">
          <Button size="sm" onClick={submit}>
            <Icon name="external-link" size="sm" />
            {t('提交你的案例', 'Submit your case')}
          </Button>
        </div>
      </div>
      <p class="doc-lead">
        {t(
          '这里收录使用 ew-solid-ui 构建的项目。提交 issue 后，维护者会整理进仓库并随文档站一起发布。',
          'Projects built with ew-solid-ui. Open an issue and a maintainer will add it to the repo, then it ships with the docs site.',
        )}
      </p>

      <Show when={useExamples.length}>
        <div class="use-cases__toolbar">
          <div class="use-cases__search">
            <InputField
              full
              size="sm"
              value={query()}
              placeholder={t('搜索项目、作者或标签', 'Search projects, authors or tags')}
              onInput={value => setQuery(value)}
            />
          </div>
          <div class="use-cases__tags">
            <Button
              size="sm"
              variant={tag() ? 'ghost' : 'default'}
              aria-pressed={!tag()}
              onClick={() => setTag('')}
            >
              {t('全部', 'All')}
            </Button>
            <For each={tags()}>
              {item => (
                <Button
                  size="sm"
                  variant={tag() === item ? 'default' : 'ghost'}
                  aria-pressed={tag() === item}
                  onClick={() => setTag(tag() === item ? '' : item)}
                >
                  {item}
                </Button>
              )}
            </For>
          </div>
        </div>
      </Show>

      <Show
        when={filtered().length}
        fallback={
          <div class="use-cases__empty">
            <p>
              {useExamples.length
                ? t('没有匹配的案例，换个关键词试试。', 'No matching cases. Try another keyword.')
                : t('案例征集中，欢迎提交第一个项目。', 'No cases yet — be the first to submit one.')}
            </p>
            <Button size="sm" onClick={submit}>
              {t('提交案例', 'Submit a case')}
            </Button>
          </div>
        }
      >
        <div class="use-cases__grid">
          <For each={filtered()}>
            {item => (
              <article class="use-case-card">
                <Show when={item.screenshot}>
                  <div class="use-case-card__cover">
                    <EWImage
                      src={assetUrl(item.screenshot!)}
                      alt={titleOf(item)}
                      height={150}
                      preview={false}
                    />
                  </div>
                </Show>
                <h3>{titleOf(item)}</h3>
                <p>{summaryOf(item)}</p>
                <Show when={item.tags.length}>
                  <div class="use-case-card__tags">
                    <For each={item.tags}>
                      {name => <span class="use-case-card__tag">{name}</span>}
                    </For>
                  </div>
                </Show>
                <div class="use-case-card__foot">
                  <span class="use-case-card__author">
                    <Show when={item.authorUrl} fallback={`@${item.author}`}>
                      <a href={item.authorUrl} target="_blank" rel="noreferrer">
                        @{item.author}
                      </a>
                    </Show>
                  </span>
                  <div class="use-case-card__links">
                    <Show when={links.site(item)}>
                      {url => (
                        <a href={url()} target="_blank" rel="noreferrer">
                          {t('在线', 'Live')}
                        </a>
                      )}
                    </Show>
                    <Show when={item.repo}>
                      <a href={item.repo} target="_blank" rel="noreferrer">
                        {t('源码', 'Source')}
                      </a>
                    </Show>
                    <Button size="sm" variant="ghost" onClick={() => setActive(item)}>
                      {t('详情', 'Details')}
                    </Button>
                  </div>
                </div>
              </article>
            )}
          </For>
        </div>
      </Show>

      <Modal
        open={active() !== null}
        title={active() ? titleOf(active()!) : ''}
        wide
        onClose={() => setActive(null)}
        footer={
          <Show when={active()}>
            {item => (
              <div class="use-case-detail__links">
                <Show when={links.site(item())}>
                  {url => (
                    <a href={url()} target="_blank" rel="noreferrer">
                      {t('访问项目', 'Visit project')} →
                    </a>
                  )}
                </Show>
                <Show when={item().repo}>
                  <a href={item().repo} target="_blank" rel="noreferrer">
                    {t('查看源码', 'View source')} →
                  </a>
                </Show>
              </div>
            )}
          </Show>
        }
      >
        <Show when={active()}>
          {item => (
            <div class="use-case-detail">
              <p class="use-case-detail__meta">
                <span>@{item().author}</span>
                <span>{item().date}</span>
                <For each={item().tags}>
                  {name => <span class="use-case-card__tag">{name}</span>}
                </For>
              </p>
              <Show when={item().components.length}>
                <p class="use-case-detail__components">
                  {t('用到的组件', 'Components')}:{' '}
                  <For each={item().components}>{name => <code>{name}</code>}</For>
                </p>
              </Show>
              <div class="use-case-detail__html" innerHTML={htmlWithBase(item().html)} />
            </div>
          )}
        </Show>
      </Modal>
    </div>
  )
}