import { Show, createMemo } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import type { DocBlock, DocsPageModule, RouteRecord } from 'ew-solid-press/runtime'
import { DocContent, PageMeta, localeLink, resolvePrevNext, useDocs, withBase } from 'ew-solid-press/runtime'

export type PageModule = DocsPageModule

/** 标题即站点名时不重复拼接，首页只会得到一份站点标题 / Skip the suffix when the page is the site home */
const composeTitle = (title: string | undefined, siteTitle: string): string =>
  title && title !== siteTitle ? `${title} · ${siteTitle}` : siteTitle

export const DocPage = (props: { route: RouteRecord; mod: PageModule }) => {
  const docs = useDocs()
  const links = createMemo(() =>
    resolvePrevNext(docs.themeConfig, docs.routes, props.route, docs.localeBase, {
      groups: docs.config.componentDocs.groups,
      lang: docs.lang,
    }),
  )
  const description = () =>
    (props.route.meta?.description as string | undefined) ?? docs.config.description

  return (
    <article class="ewp-page">
      <PageMeta
        title={composeTitle(props.route.title, docs.config.title)}
        description={description()}
      />
      <Show when={props.route.title}>
        <h1 class="ewp-page__title">{props.route.title}</h1>
      </Show>
      <Show when={props.mod.blocks} fallback={<Dynamic component={props.mod.default} />}>
        <DocContent blocks={props.mod.blocks as DocBlock[]} />
      </Show>
      <nav class="ewp-prevnext">
        <Show when={links().prev}>
          {item => (
            <a class="ewp-prevnext__link" href={withBase(docs.config.base, item().path)}>
              <span class="ewp-prevnext__label">{docs.t('previous')}</span>
              <span>{item().title}</span>
            </a>
          )}
        </Show>
        <Show when={links().next}>
          {item => (
            <a class="ewp-prevnext__link ewp-prevnext__link--next" href={withBase(docs.config.base, item().path)}>
              <span class="ewp-prevnext__label">{docs.t('next')}</span>
              <span>{item().title}</span>
            </a>
          )}
        </Show>
      </nav>
    </article>
  )
}

/** 自定义页面：直接渲染页面模块的默认导出 */
export const PageLayout = (props: { route: RouteRecord; mod: PageModule }) => {
  const docs = useDocs()
  return (
    <div class="ewp-page">
      <PageMeta
        title={composeTitle(props.route.title, docs.config.title)}
      />
      <Dynamic component={props.mod.default} />
    </div>
  )
}

export const NotFound = () => {
  const docs = useDocs()
  return (
    <div class="ewp-notfound">
      <PageMeta title={`404 · ${docs.config.title}`} />
      <p class="ewp-notfound__code">404</p>
      <h1>{docs.t('notFoundTitle')}</h1>
      <p>{docs.t('notFoundText')}</p>
      <a
        class="ewp-button"
        href={withBase(docs.config.base, localeLink('/', docs.localeBase))}
      >
        {docs.t('backHome')}
      </a>
    </div>
  )
}