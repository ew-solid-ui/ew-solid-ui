import { Show, createMemo } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { Button, Container, Link, Text, Title } from 'ew-solid-ui'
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
    resolvePrevNext(docs.themeConfig, docs.routes, props.route, docs.localeBase, {
      groups: docs.config.componentDocs.groups,
      lang: docs.lang,
    }),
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
        {/* Title 只输出 h1 与语义，32 / 22 / 18 的字号层级仍由主题的 .ew-doc-page__title 控制 */}
        {/* Title only renders the h1; the 32 / 22 / 18 scale stays with .ew-doc-page__title */}
        <Title as="h1" level={1} class="ew-doc-page__title">
          {props.route.title}
        </Title>
      </Show>
      <Show when={props.mod.blocks} fallback={<Dynamic component={props.mod.default} />}>
        <DocContent blocks={props.mod.blocks as DocBlock[]} />
      </Show>
      <Show when={editLink()}>
        <Text as="p" class="ew-doc-page__edit">
          {/* 与组件页的「更多」一致，正文链接统一交给 Typography.Link */}
          {/* Matches the component page's "more" link: prose links all go through Typography.Link */}
          <Link href={editLink()} target="_blank" rel="noreferrer">
            {docs.themeConfig.editLink?.text ?? docs.t('editPage')}
          </Link>
        </Text>
      </Show>
      {/* 上一页 / 下一页在 820px 断点改成纵向：Container 只给 nav 地标，display 与 direction
          都留在主题样式里，所以媒体查询不会被内联样式压掉 */}
      {/* Prev/next stacks vertically at the 820px breakpoint: Container only supplies the nav
          landmark, leaving display and direction to the theme stylesheet, so the media query holds */}
      <Container as="nav" size="none" class="ew-doc-prevnext">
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
      </Container>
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
      {/* 404 标题交给 Title，字号仍由 .ew-doc-notfound h1 决定 / The 404 heading renders through Title */}
      <Title as="h1" level={1}>{docs.t('notFoundTitle')}</Title>
      <Text as="p">{docs.t('notFoundText')}</Text>
      <Button variant="primary" href={withBase(docs.config.base, localeLink('/', docs.localeBase))}>
        {docs.t('backHome')}
      </Button>
    </Container>
  )
}