import { For, Show, createMemo, type Component } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import type { DocDemo, Localized, RouteRecord } from '../types'
import { CodeSource, PageMeta, isZh, resolveDocEntries, useDocs } from 'ew-solid-press/runtime'
import type { PageModule } from './DocPage'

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
                <section class="ew-doc-demo">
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
          </>
        )}
      </Show>
    </article>
  )
}