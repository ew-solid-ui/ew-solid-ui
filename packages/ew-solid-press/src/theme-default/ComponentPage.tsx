import { For, Show, createMemo, type Component } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import type { DocDemo, Localized, RouteRecord } from '../types'
import {
  CodeSource,
  PageMeta,
  demoAnchor,
  isZh,
  resolveDocEntries,
  resolvePrevNext,
  useDocs,
  withBase,
} from 'ew-solid-press/runtime'
import type { PageModule } from './DocPage'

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
 * 组件文档模式：直接消费现有文档站的 DocEntry 数据形态，
 * 标题、版本角标、示例、源码与 API 表都由框架渲染。
 */
export const ComponentPage = (props: { route: RouteRecord; mod: PageModule }) => {
  const docs = useDocs()
  const zh = () => isZh(docs.lang)
  const entries = () => resolveDocEntries(props.mod)
  const entry = createMemo(() => entries().find(item => item.id === props.route.id))
  const label = (zhText: string, enText: string): string => (zh() ? zhText : enText)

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
            <p>Component "{props.route.id}" is not exported from {props.route.file}.</p>
          </div>
        }
      >
        {current => (
          <>
            <header class="ew-doc-page__headline">
              <h1 class="ew-doc-page__title">{pick(current().name, zh())}</h1>
              <Show when={pick(current().badge, zh())}>
                <span class="ew-doc-badge">{pick(current().badge, zh())}</span>
              </Show>
            </header>
            <Show when={pick(current().desc, zh())}>
              <p class="ew-doc-lead">{pick(current().desc, zh())}</p>
            </Show>

            <For each={demos()}>
              {demo => (
                <section class="ew-doc-demo" id={demo.anchor}>
                  <header class="ew-doc-demo__head">
                    <h3>{demo.title}</h3>
                    <Show when={docs.config.componentDocs.versionBadge && demo.since}>
                      <span class="ew-doc-badge">
                        {docs.t('version')} {demo.since}
                      </span>
                    </Show>
                  </header>
                  <Show when={demo.desc}>
                    <p class="ew-doc-demo__desc">{demo.desc}</p>
                  </Show>
                  <div class="ew-doc-demo__preview">
                    <Dynamic component={demo.demo} />
                  </div>
                  <Show when={demo.code}>
                    <CodeSource code={demo.code} label={label('查看代码', 'View code')} />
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
            {/* 组件页与文档页共用翻页：顺序由侧栏生成，样式沿用 .ew-doc-prevnext。
                侧栏范围里只有当前页时没有邻居，整块不渲染，避免留下一条空的分隔线。 */}
            {/* Component pages share the pager with doc pages: the order comes from the sidebar
                and the styling stays on .ew-doc-prevnext. When the sidebar scope holds only this
                page there is no neighbour, so the whole block is skipped instead of leaving an
                empty separator behind. */}
            <Show when={links().prev || links().next}>
              <nav class="ew-doc-prevnext">
                <Show when={links().prev}>
                  {item => (
                    <a
                      class="ew-doc-prevnext__link ew-doc-prevnext__link--prev"
                      href={withBase(docs.config.base, item().path)}
                    >
                      <span class="ew-doc-prevnext__label">{docs.t('previous')}</span>
                      <span class="ew-doc-prevnext__title">{item().title}</span>
                    </a>
                  )}
                </Show>
                <Show when={links().next}>
                  {item => (
                    <a
                      class="ew-doc-prevnext__link ew-doc-prevnext__link--next"
                      href={withBase(docs.config.base, item().path)}
                    >
                      <span class="ew-doc-prevnext__label">{docs.t('next')}</span>
                      <span class="ew-doc-prevnext__title">{item().title}</span>
                    </a>
                  )}
                </Show>
              </nav>
            </Show>
          </>
        )}
      </Show>
    </article>
  )
}