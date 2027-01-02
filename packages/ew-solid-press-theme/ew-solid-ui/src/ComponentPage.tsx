import { For, Show, createEffect, createMemo, createSignal, on, type Component } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import {
  Badge,
  Button,
  CodeBlock,
  Container,
  DataTable,
  Flex,
  Link,
  Text,
  Title,
  type TableColumn,
} from 'ew-solid-ui'
import {
  PageMeta,
  demoAnchor,
  isZh,
  resolveDocEntries,
  resolvePrevNext,
  useDocs,
  withBase,
  type DocDemo,
  type DocsPageProps,
  type Localized,
  type PropRow,
} from 'ew-solid-press/runtime'

const pick = (value: Localized | string | undefined, zh: boolean): string => {
  if (!value) return ''
  return typeof value === 'string' ? value : zh ? value.zh : value.en
}

interface RenderDemo {
  /** 示例区块的锚点 id，与右侧目录里的条目一一对应 / Anchor id shared with the outline entry */
  anchor: string
  title: string
  desc: string
  since?: string
  demo: Component
  code: string
}

/**
 * 组件文档模式：版本角标用 Badge，源码用 CodeBlock（自带高亮与复制），
 * API 表保留语义化表格，只由主题提供令牌样式。
 * Component docs: version chips use Badge, source uses CodeBlock (highlight and
 * copy built in), and the API table stays semantic with theme-owned tokens.
 */
export const ComponentPage = (props: DocsPageProps) => {
  const docs = useDocs()
  const zh = () => isZh(docs.lang)
  const entries = () => resolveDocEntries(props.mod)
  const entry = createMemo(() => entries().find(item => item.id === props.route.id))
  const label = (zhText: string, enText: string): string => (zh() ? zhText : enText)
  // 全部展开 / 收起：undefined 表示还没点过，各块保持自己的默认折叠状态
  // Expand/collapse all: undefined means untouched, so every block keeps its own state
  const [allOpen, setAllOpen] = createSignal<boolean | undefined>(undefined)
  // 切到另一个组件页时复位批量状态，避免上一页的「全部展开」把新页面的代码块也撑开。
  // 用 false 而不是 undefined：CodeBlock 只响应布尔值，undefined 会保留已展开的块。
  // Reset the batch state when navigating to another component page, so "expand all" from the
  // previous page does not leave the new page's blocks open. Use false instead of undefined:
  // CodeBlock only reacts to booleans, so undefined would leave already-open blocks expanded.
  createEffect(on(() => props.route.id, () => setAllOpen(false), { defer: true }))

  const demos = createMemo<RenderDemo[]>(() => {
    const current = entry()
    if (!current) return []
    const list: RenderDemo[] = []
    if (current.demo) {
      list.push({
        anchor: '',
        title: label('基础用法', 'Basic usage'),
        desc: '',
        demo: current.demo,
        code: current.code ?? '',
      })
    }
    for (const demo of current.demos ?? []) {
      list.push({
        anchor: '',
        title: pick((demo as DocDemo).title, zh()),
        desc: pick(demo.desc, zh()),
        since: demo.since,
        demo: demo.demo,
        code: demo.code,
      })
    }
    // 锚点按渲染顺序统一编号，与运行时生成的目录用同一套 id
    // Anchors are numbered by render order and share the runtime outline's ids
    return list.map((demo, index) => ({ ...demo, anchor: demoAnchor(index) }))
  })

  const links = createMemo(() =>
    resolvePrevNext(docs.themeConfig, docs.routes, props.route, docs.localeBase, {
      groups: docs.config.componentDocs.groups,
      lang: docs.lang,
    }),
  )

  // API 表交给组件库的 DataTable：列定义只描述文档字段，边框、表头底色与悬停都由 .ew-table 负责
  // The API table is the library's DataTable: the columns only describe doc fields, while borders,
  // header fill and row hover stay with .ew-table
  const propColumns = createMemo<TableColumn<PropRow>[]>(() => [
    {
      key: 'name',
      title: label('属性', 'Prop'),
      width: '160px',
      render: prop => <Text code>{prop.name}</Text>,
    },
    {
      key: 'type',
      title: label('类型', 'Type'),
      width: '240px',
      render: prop => <Text code>{prop.type}</Text>,
    },
    {
      key: 'default',
      title: label('默认值', 'Default'),
      width: '120px',
      render: prop => prop.default ?? '—',
    },
    { key: 'desc', title: label('说明', 'Description'), render: prop => pick(prop.desc, zh()) },
  ])

  return (
    <Container as="article" size="none" class="ew-doc-page">
      <PageMeta
        title={entry() ? `${pick(entry()!.name, zh())} · ${docs.config.title}` : docs.config.title}
        description={pick(entry()?.desc, zh()) || docs.config.description}
      />
      <Show
        when={entry()}
        fallback={
          <Container size="none" class="ew-doc-missing">
            <Text as="p">
              Component "{props.route.id}" is not exported from {props.route.file}.
            </Text>
          </Container>
        }
      >
        {current => (
          <>
            <Flex as="header" align="center" gap={12} wrap class="ew-doc-page__headline">
              {/* Title 只负责输出 h1 与语义，字号、行高与间距仍由主题的 .ew-doc-page__title 掌控 */}
              {/* Title only renders the h1 and its semantics; size, line height and spacing stay
                  with the theme's .ew-doc-page__title */}
              <Title as="h1" level={1} class="ew-doc-page__title">
                {pick(current().name, zh())}
              </Title>
              <Show when={pick(current().badge, zh())}>
                <Badge tone="primary">{pick(current().badge, zh())}</Badge>
              </Show>
              <Show when={demos().some(demo => demo.code)}>
                <Flex align="center" gap={8} class="ew-doc-page__actions">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setAllOpen(value => value !== true)}
                  >
                    {allOpen()
                      ? docs.t('collapseCode')
                      : docs.t('expandCode')}
                  </Button>
                </Flex>
              </Show>
            </Flex>
            <Show when={pick(current().desc, zh())}>
              <Text as="p" class="ew-doc-lead">
                {pick(current().desc, zh())}
              </Text>
            </Show>

            <For each={demos()}>
              {demo => (
                <Container as="section" size="none" class="ew-doc-demo" id={demo.anchor}>
                  <Flex as="header" align="center" gap={10} class="ew-doc-demo__head">
                    {/* 示例标题同样交给 Title，卡片里的字号由 .ew-doc-demo__head h3 按住 */}
                    {/* Demo headings go through Title as well; the card's size stays with
                        .ew-doc-demo__head h3 */}
                    <Title as="h3" level={3}>
                      {demo.title}
                    </Title>
                    <Show when={docs.config.componentDocs.versionBadge && demo.since}>
                      <Badge tone="primary">
                        {docs.t('version')} {demo.since}
                      </Badge>
                    </Show>
                  </Flex>
                  <Show when={demo.desc}>
                    <Text as="p" class="ew-doc-demo__desc">
                      {demo.desc}
                    </Text>
                  </Show>
                  <Flex wrap gap={12} align="center" class="ew-doc-demo__preview">
                    <Dynamic component={demo.demo} />
                  </Flex>
                  <Show when={demo.code}>
                    <CodeBlock
                      class="ew-doc-demo__source"
                      code={demo.code}
                      language="tsx"
                      collapsible
                      maxHeight={220}
                      open={allOpen()}
                    />
                  </Show>
                </Container>
              )}
            </For>

            <Show when={docs.config.componentDocs.propsTable && current().props?.length}>
              {/* props 有独立锚点，搜索命中属性后可以直接跳到这里 */}
              {/* Props get their own anchor so a prop hit can jump straight here */}
              <Container as="section" size="none" class="ew-doc-props" id="props">
                {/* 分区标题用 Title 输出 h2，字号与下间距由 .ew-doc-props h2 按文档页 h2 的层级给出 */}
                {/* The section heading renders through Title; .ew-doc-props h2 sizes it like a doc h2 */}
                <Title as="h2" level={2}>
                  {label('API', 'API')}
                </Title>
                {/* 横向滚动、表头与单元格样式由 DataTable 自己的 .ew-table 提供 */}
                {/* Horizontal scrolling, header and cell styling come from DataTable's own .ew-table */}
                <DataTable
                  class="ew-doc-props-table"
                  columns={propColumns()}
                  data={current().props ?? []}
                  rowKey={prop => prop.name}
                />
              </Container>
            </Show>

            <Show when={current().more}>
              {more => (
                <Text as="p" class="ew-doc-page__edit">
                  {/* 外链用 Typography.Link，字号与颜色跟随段落，悬停下划线由链接组件负责 */}
                  {/* External link goes through Typography.Link: size and color follow the
                      paragraph, and the hover underline belongs to the link component */}
                  <Link href={more().href} target="_blank" rel="noreferrer">
                    {pick(more().label, zh()) || more().href}
                  </Link>
                </Text>
              )}
            </Show>
            {/* 组件页与文档页共用翻页：顺序由侧栏生成，样式沿用 .ew-doc-prevnext。
                侧栏范围里只有当前页时没有邻居，整块不渲染，避免留下一条空的分隔线。
                Component pages share the pager with doc pages: the order comes from the sidebar
                and the styling stays on .ew-doc-prevnext. When the sidebar scope holds only this
                page there is no neighbour, so the whole block is skipped instead of leaving an
                empty separator behind. */}
            <Show when={links().prev || links().next}>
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
            </Show>
          </>
        )}
      </Show>
    </Container>
  )
}