import { For, Show } from 'solid-js'
import { Icon } from 'ew-solid-ui'
import { entries, navGroups } from '../../docs/registry'
import { pick, type Lang } from '../../docs/types'
import { COMPONENT_COUNT } from '../../docs/version'
import { GROUP_ICONS } from './home'

/**
 * 组件总览：按分组列出全部组件页，作为首页分类卡片与导航「组件」的落地页。
 * 语言由内容包装层传入，页面里不调 useDocs()。
 * Component overview: every component page listed per group. It is the landing target for the
 * home category cards and the nav entry. The locale comes from the content wrapper.
 */
export function ComponentsPage(props: { lang: Lang }) {
  const t = (zh: string, en: string) => (props.lang === 'zh' ? zh : en)
  const href = (path: string): string =>
    `${import.meta.env.BASE_URL}${props.lang === 'zh' ? 'zh/' : ''}${path}`

  return (
    <div class="doc-page doc-page--wide">
      <h1>{t('组件总览', 'All components')}</h1>
      <p class="doc-lead">
        {t(
          `共 ${entries.length} 个组件页面（${COMPONENT_COUNT} 个核心组件，加上 pro / bits / charts 扩展包与变体页面）。点击卡片进入示例、代码与 API 文档。`,
          `${entries.length} component pages (${COMPONENT_COUNT} core components plus the pro / bits / charts packages and variant pages). Click a card for examples, code and API docs.`,
        )}
      </p>

      <For each={navGroups}>
        {group => {
          const list = entries.filter(entry => entry.group === group.id)
          return (
            <Show when={list.length}>
              <section class="doc-gallery__group" id={group.id}>
                <h2 class="doc-gallery__title">
                  <Icon name={GROUP_ICONS[group.id] ?? 'spark'} size="sm" />
                  {props.lang === 'zh' ? group.zh : group.en}
                  <span class="doc-gallery__count">{list.length}</span>
                </h2>
                <div class="doc-gallery__grid">
                  <For each={list}>
                    {entry => (
                      <a class="doc-gallery__card" href={href(`components/${entry.id}`)}>
                        <span class="doc-gallery__name">
                          {pick(entry.name, props.lang)}
                          <Show when={entry.badge}>
                            {badge => <span class="doc-badge">{pick(badge(), props.lang)}</span>}
                          </Show>
                        </span>
                        <span class="doc-gallery__desc">{pick(entry.desc, props.lang)}</span>
                      </a>
                    )}
                  </For>
                </div>
              </section>
            </Show>
          )
        }}
      </For>
    </div>
  )
}