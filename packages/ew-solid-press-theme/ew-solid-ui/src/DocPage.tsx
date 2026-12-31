import { Show, createMemo } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { Button, Container, Text } from 'ew-solid-ui'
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
    <Container
      as="article"
      size="none"
      class="ew-doc-page"
      classList={{ 'ew-doc-page--image-preview': preview.enabled() }}
      onClick={preview.onClick}
    >
      <PageMeta
        title={composeTitle(props.route.title, docs.config.title)}
        description={description()}
      />
      <Show when={props.route.title}>
        {/* 页面级字号由主题按层级控制（32 / 22 / 18），Title 的令牌字号会顶掉它，保留原生 h1 */}
        {/* Page headings are sized by the theme; Title's token sizes would override them, so h1 stays native */}
        <h1 class="ew-doc-page__title">{props.route.title}</h1>
      </Show>
      <Show when={props.mod.blocks} fallback={<Dynamic component={props.mod.default} />}>
        <DocContent blocks={props.mod.blocks as DocBlock[]} />
      </Show>
      <Show when={editLink()}>
        <Text as="p" class="ew-doc-page__edit">
          <a href={editLink()} target="_blank" rel="noreferrer">
            {docs.themeConfig.editLink?.text ?? docs.t('editPage')}
          </a>
        </Text>
      </Show>
      {/* 上一页 / 下一页在 820px 断点改成纵向，Flex 的内联 direction 会压过媒体查询，保留原生 nav */}
      {/* Prev/next stacks vertically at the 820px breakpoint; Flex's inline direction would beat
          that media query, so this nav stays native */}
      <nav class="ew-doc-prevnext">
        <Show when={links().prev}>
          {item => (
            <Button
              variant="plain"
              href={withBase(docs.config.base, item().path)}
              class="ew-doc-prevnext__link ew-doc-prevnext__link--prev"
            >
              <Text as="span" class="ew-doc-prevnext__label">
                {docs.t('previous')}
              </Text>
              <Text as="span" class="ew-doc-prevnext__title">
                {item().title}
              </Text>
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
              <Text as="span" class="ew-doc-prevnext__label">
                {docs.t('next')}
              </Text>
              <Text as="span" class="ew-doc-prevnext__title">
                {item().title}
              </Text>
            </Button>
          )}
        </Show>
      </nav>
    </Container>
  )
}

export const PageLayout = (props: DocsPageProps) => {
  const docs = useDocs()
  return (
    <Container size="none" class="ew-doc-page ew-doc-page--full">
      <PageMeta title={composeTitle(props.route.title, docs.config.title)} />
      <Dynamic component={props.mod.default} />
    </Container>
  )
}

export const NotFound = () => {
  const docs = useDocs()
  return (
    <Container size="none" class="ew-doc-notfound">
      <PageMeta title={`404 · ${docs.config.title}`} />
      <Text as="p" class="ew-doc-notfound__code">
        404
      </Text>
      {/* 404 标题字号同样由主题控制，保留原生 h1 / The 404 heading size is theme-owned too, so h1 stays native */}
      <h1>{docs.t('notFoundTitle')}</h1>
      <Text as="p">{docs.t('notFoundText')}</Text>
      <Button variant="primary" href={withBase(docs.config.base, localeLink('/', docs.localeBase))}>
        {docs.t('backHome')}
      </Button>
    </Container>
  )
}