import { For, Show, createMemo } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import type { DocDemo, DocEntry, Localized, RouteRecord } from 'ew-solid-press/runtime'
import { CodeSource, PageMeta, demoAnchor, isZh, useDocs } from 'ew-solid-press/runtime'
import type { PageModule } from './DocPage'

const pick = (value: Localized | string | undefined, zh: boolean): string => {
  if (!value) return ''
  return typeof value === 'string' ? value : zh ? value.zh : value.en
}

/**
 * 组件文档页：消费 DocEntry[]，渲染标题、示例、源码与 API 表。
 * Component docs page: renders entries (demos, source, props) from DocEntry[].
 */
export const ComponentPage = (props: { route: RouteRecord; mod: PageModule }) => {
  const docs = useDocs()
  const zh = () => isZh(docs.lang)
  const entries = () => (props.mod.default as unknown as DocEntry[]) ?? []
  const entry = createMemo(() => entries().find(item => item.id === props.route.id))
  const label = (zhText: string, enText: string): string => (zh() ? zhText : enText)

  const demos = createMemo<DocDemo[]>(() => {
    const current = entry()
    if (!current) return []
    return [
      ...(current.demo
        ? [{ title: { zh: '基础用法', en: 'Basic usage' }, demo: current.demo, code: current.code ?? '' }]
        : []),
      ...(current.demos ?? []),
    ]
  })

  return (
    <article class="ewp-page">
      <PageMeta
        title={entry() ? `${pick(entry()!.name, zh())} · ${docs.config.title}` : docs.config.title}
        description={pick(entry()?.desc, zh()) || docs.config.description}
      />
      <Show
        when={entry()}
        fallback={
          <p class="ewp-missing">
            Component "{props.route.id}" is not exported from {props.route.file}.
          </p>
        }
      >
        {current => (
          <>
            <h1 class="ewp-page__title">{pick(current().name, zh())}</h1>
            <Show when={pick(current().desc, zh())}>
              <p class="ewp-lead">{pick(current().desc, zh())}</p>
            </Show>

            <For each={demos()}>
              {(demo, index) => (
                <section class="ewp-demo" id={demoAnchor(index())}>
                  <header class="ewp-demo__head">
                    <h3>{pick(demo.title, zh())}</h3>
                    <Show when={docs.config.componentDocs.versionBadge && demo.since}>
                      <span class="ewp-badge">
                        {docs.t('version')} {demo.since}
                      </span>
                    </Show>
                  </header>
                  <Show when={pick(demo.desc, zh())}>
                    <p class="ewp-demo__desc">{pick(demo.desc, zh())}</p>
                  </Show>
                  <div class="ewp-demo__preview">
                    <Dynamic component={demo.demo} />
                  </div>
                  <Show when={demo.code}>
                    <CodeSource
                      class="ewp-demo__source"
                      code={demo.code}
                      label={label('查看代码', 'View code')}
                    />
                  </Show>
                </section>
              )}
            </For>

            <Show when={docs.config.componentDocs.propsTable && current().props?.length}>
              <section class="ewp-props" id="props">
                <h2>API</h2>
                <div class="ewp-table">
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
                <p class="ewp-page__more">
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