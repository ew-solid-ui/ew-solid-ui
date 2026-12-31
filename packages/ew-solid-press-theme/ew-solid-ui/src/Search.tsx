import { For, Show, createEffect, createMemo, createSignal } from 'solid-js'
import type MiniSearch from 'minisearch'
import { Button, Container, Flex, InputField, Modal, Text } from 'ew-solid-ui'
import { normalizePath, useDocs, withBase, type SearchDoc } from 'ew-solid-press/runtime'
import { createSearchEngine, createSnippet } from 'ew-solid-press/runtime/search'

/**
 * 本地搜索：构建期生成 search-index.json，运行时按需加载。
 * 弹窗、输入框与结果项分别复用 ew-solid-ui 的 Modal / InputField / Button。
 * Local search: the index is generated at build time and loaded on demand. The
 * dialog, input and result rows reuse ew-solid-ui's Modal / InputField / Button.
 */
export const Search = (props: { open: boolean; onClose: () => void }) => {
  const docs = useDocs()
  const [query, setQuery] = createSignal('')
  // 缓存整站记录，按当前语言分片：语言切换后重新生成 items 与引擎，不再沿用首次加载的语言
  // Cache the whole index and slice it by locale: after a locale switch both the items and the
  // engine are rebuilt instead of reusing whatever locale loaded first.
  const [all, setAll] = createSignal<SearchDoc[] | null>(null)
  const [loading, setLoading] = createSignal(false)

  const load = async (): Promise<void> => {
    if (all() || loading()) return
    setLoading(true)
    try {
      const response = await fetch(withBase(docs.config.base, 'search-index.json'))
      setAll((await response.json()) as SearchDoc[])
    } finally {
      setLoading(false)
    }
  }

  /** 当前语言的记录 / Records of the active locale */
  const items = createMemo<SearchDoc[]>(() => {
    const list = all() ?? []
    const locale = docs.route?.locale
    return locale ? list.filter(item => item.locale === locale) : list
  })

  // 索引是整站一份、按 locale 字段区分；只搜当前语言，避免中英结果混在一起
  // The index covers the whole site and carries a locale field: search only the active locale
  // so Chinese and English results never mix
  const engine = createMemo<MiniSearch<SearchDoc> | null>(() =>
    items().length ? createSearchEngine(items()) : null,
  )

  const results = createMemo(() => {
    const value = query().trim()
    if (!value) return []
    const index = engine()
    if (!index) return []
    const max =
      docs.themeConfig.search === false ? 0 : (docs.themeConfig.search?.maxResults ?? 12)
    return index
      .search(value)
      .slice(0, max)
      .map(hit => items().find(item => item.id === hit.id))
      .filter((item): item is SearchDoc => Boolean(item))
  })

  const close = (): void => {
    props.onClose()
    setQuery('')
  }

  const go = (doc: SearchDoc): void => {
    close()
    // navigate 内部会处理 #锚点：等目标页渲染后滚动到对应标题
    docs.navigate(normalizePath(doc.path))
  }

  createEffect(() => {
    if (!props.open) return
    void load()
    // 弹窗用 Portal 渲染到 body，挂载后再聚焦输入框
    queueMicrotask(() => {
      document.querySelector<HTMLInputElement>('.ew-doc-search__field input')?.focus()
    })
  })

  return (
    <Modal
      open={props.open}
      title={docs.t('search')}
      onClose={close}
      class="ew-doc-search-modal"
      showClose={false}
    >
      <Flex direction="column" class="ew-doc-search">
        <InputField
          class="ew-doc-search__field"
          type="search"
          full
          placeholder={docs.t('searchPlaceholder')}
          value={query()}
          autocomplete="off"
          onInput={value => {
            void load()
            setQuery(value)
          }}
        />
        <Container size="none" class="ew-doc-search__results">
          <Show
            when={query().trim()}
            fallback={
              <Text as="p" class="ew-doc-search__hint">
                {docs.t('searchPlaceholder')}
              </Text>
            }
          >
            <Show
              when={results().length}
              fallback={
                <Text as="p" class="ew-doc-search__hint">
                  {loading() ? docs.t('searchPlaceholder') : docs.t('searchEmpty')}
                </Text>
              }
            >
              <For each={results()}>
                {doc => (
                  <Button
                    variant="plain"
                    class="ew-doc-search__item"
                    onClick={() => go(doc)}
                  >
                    <Text as="span" class="ew-doc-search__title">
                      {doc.titles ?? doc.title}
                    </Text>
                    <Show when={createSnippet(doc.text, query())}>
                      {snippet => (
                        <Text as="span" class="ew-doc-search__snippet">
                          {snippet()}
                        </Text>
                      )}
                    </Show>
                    <Text as="span" class="ew-doc-search__path">
                      {doc.path}
                    </Text>
                  </Button>
                )}
              </For>
            </Show>
          </Show>
        </Container>
      </Flex>
    </Modal>
  )
}