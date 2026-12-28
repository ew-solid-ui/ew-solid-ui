import { Show, createMemo } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { Button } from 'ew-solid-ui'
import {
  DocContent,
  PageMeta,
  localeLink,
  resolvePrevNext,
  useDocs,
  withBase,
  type DocBlock,
  type DocsPageProps,
} from 'ew-solid-press/runtime'
import { createImagePreview } from './image-preview'

/** 标题即站点名时不重复拼接，首页只会得到一份站点标题 / Skip the suffix when the page is the site home */
const composeTitle = (title: string | undefined, siteTitle: string): string =>
  title && title !== siteTitle ? `${title} · ${siteTitle}` : siteTitle

/** Markdown 文档页：正文由框架的 DocContent 渲染，翻页用 Button 的 plain 形态保留链接语义 */
export const DocPage = (props: DocsPageProps) => {
  const docs = useDocs()
  const preview = createImagePreview()
  const links = createMemo(() =>
    resolvePrevNext(docs.themeConfig, docs.routes, props.route, docs.localeBase),
  )
  const description = () =>
    (props.route.meta?.description as string | undefined) ?? docs.config.description
  const editLink = () => {
    const pattern = docs.themeConfig.editLink?.pattern
    if (!pattern) return ''
    return pattern.replace(':path', props.route.file.replace(/^\/+/, ''))
  }

  return (
    <article
      class="ew-doc-page"
      classList={{ 'ew-doc-page--image-preview': preview.enabled() }}
      onClick={preview.onClick}
    >
      <PageMeta
        title={composeTitle(props.route.title, docs.config.title)}
        description={description()}
      />
      <Show when={props.route.title}>
        <h1 class="ew-doc-page__title">{props.route.title}</h1>
      </Show>
      <Show when={props.mod.blocks} fallback={<Dynamic component={props.mod.default} />}>
        <DocContent blocks={props.mod.blocks as DocBlock[]} />
      </Show>
      <Show when={editLink()}>
        <p class="ew-doc-page__edit">
          <a href={editLink()} target="_blank" rel="noreferrer">
            {docs.themeConfig.editLink?.text ?? docs.t('editPage')}
          </a>
        </p>
      </Show>
      <nav class="ew-doc-prevnext">
        <Show when={links().prev}>
          {item => (
            <Button
              variant="plain"
              href={withBase(docs.config.base, item().path)}
              class="ew-doc-prevnext__link ew-doc-prevnext__link--prev"
            >
              <span class="ew-doc-prevnext__label">{docs.t('previous')}</span>
              <span class="ew-doc-prevnext__title">{item().title}</span>
            </Button>
          )}
        </Show>
        <Show when={links().next}>
          {item => (
            <Button
              variant="plain"
              href={withBase(docs.config.base, item().path)}
              class="ew-doc-prevnext__link ew-doc-prevnext__link--next"
            >
              <span class="ew-doc-prevnext__label">{docs.t('next')}</span>
              <span class="ew-doc-prevnext__title">{item().title}</span>
            </Button>
          )}
        </Show>
      </nav>
    </article>
  )
}

export const PageLayout = (props: DocsPageProps) => {
  const docs = useDocs()
  return (
    <div class="ew-doc-page ew-doc-page--full">
      <PageMeta title={composeTitle(props.route.title, docs.config.title)} />
      <Dynamic component={props.mod.default} />
    </div>
  )
}

export const NotFound = () => {
  const docs = useDocs()
  return (
    <div class="ew-doc-notfound">
      <PageMeta title={`404 · ${docs.config.title}`} />
      <p class="ew-doc-notfound__code">404</p>
      <h1>{docs.t('notFoundTitle')}</h1>
      <p>{docs.t('notFoundText')}</p>
      <Button variant="primary" href={withBase(docs.config.base, localeLink('/', docs.localeBase))}>
        {docs.t('backHome')}
      </Button>
    </div>
  )
}