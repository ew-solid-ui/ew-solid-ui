import { For, Show, createEffect, createMemo, createSignal, on, type Component } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { Badge, Button, CodeBlock } from 'ew-solid-ui'
import {
  PageMeta,
  isZh,
  resolveDocEntries,
  useDocs,
  type DocDemo,
  type DocsPageProps,
  type Localized,
} from 'ew-solid-press/runtime'

const pick = (value: Localized | string | undefined, zh: boolean): string => {
  if (!value) return ''
  return typeof value === 'string' ? value : zh ? value.zh : value.en
}

interface RenderDemo {
  key: string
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
        key: 'basic',
        title: label('基础用法', 'Basic usage'),
        desc: '',
        demo: current.demo,
        code: current.code ?? '',
      })
    }
    for (const [index, demo] of (current.demos ?? []).entries()) {
      list.push({
        key: `demo-${index}`,
        title: pick((demo as DocDemo).title, zh()),
        desc: pick(demo.desc, zh()),
        since: demo.since,
        demo: demo.demo,
        code: demo.code,
      })
    }
    return list
  })

  return (
    <article class="ew-doc-page">
      <PageMeta
        title={entry() ? `${pick(entry()!.name, zh())} · ${docs.config.title}` : docs.config.title}
        description={pick(entry()?.desc, zh()) || docs.config.description}
      />
      <Show
        when={entry()}
        fallback={
          <div class="ew-doc-missing">
            <p>
              Component "{props.route.id}" is not exported from {props.route.file}.
            </p>
          </div>
        }
      >
        {current => (
          <>
            <header class="ew-doc-page__headline">
              <h1 class="ew-doc-page__title">{pick(current().name, zh())}</h1>
              <Show when={pick(current().badge, zh())}>
                <Badge tone="primary">{pick(current().badge, zh())}</Badge>
              </Show>
              <Show when={demos().some(demo => demo.code)}>
                <div class="ew-doc-page__actions">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setAllOpen(value => value !== true)}
                  >
                    {allOpen()
                      ? docs.t('collapseCode')
                      : docs.t('expandCode')}
                  </Button>
                </div>
              </Show>
            </header>
            <Show when={pick(current().desc, zh())}>
              <p class="ew-doc-lead">{pick(current().desc, zh())}</p>
            </Show>

            <For each={demos()}>
              {demo => (
                <section class="ew-doc-demo">
                  <header class="ew-doc-demo__head">
                    <h3>{demo.title}</h3>
                    <Show when={docs.config.componentDocs.versionBadge && demo.since}>
                      <Badge tone="primary">
                        {docs.t('version')} {demo.since}
                      </Badge>
                    </Show>
                  </header>
                  <Show when={demo.desc}>
                    <p class="ew-doc-demo__desc">{demo.desc}</p>
                  </Show>
                  <div class="ew-doc-demo__preview">
                    <Dynamic component={demo.demo} />
                  </div>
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
                </section>
              )}
            </For>

            <Show when={docs.config.componentDocs.propsTable && current().props?.length}>
              {/* props 有独立锚点，搜索命中属性后可以直接跳到这里 */}
              {/* Props get their own anchor so a prop hit can jump straight here */}
              <section class="ew-doc-props" id="props">
                <h2>{label('API', 'API')}</h2>
                <div class="ew-doc-table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>{label('属性', 'Prop')}</th>
                        <th>{label('类型', 'Type')}</th>
                        <th>{label('默认值', 'Default')}</th>
                        <th>{label('说明', 'Description')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <For each={current().props}>
                        {prop => (
                          <tr>
                            <td>
                              <code>{prop.name}</code>
                            </td>
                            <td>
                              <code>{prop.type}</code>
                            </td>
                            <td>{prop.default ?? '—'}</td>
                            <td>{pick(prop.desc, zh())}</td>
                          </tr>
                        )}
                      </For>
                    </tbody>
                  </table>
                </div>
              </section>
            </Show>

            <Show when={current().more}>
              {more => (
                <p class="ew-doc-page__edit">
                  <a href={more().href} target="_blank" rel="noreferrer">
                    {pick(more().label, zh()) || more().href}
                  </a>
                </p>
              )}
            </Show>
          </>
        )}
      </Show>
    </article>
  )
}