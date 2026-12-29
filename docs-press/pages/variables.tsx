import { For, Show, createMemo, createSignal } from 'solid-js'
import { CodeBlock, InputField, type TableColumn } from 'ew-solid-ui'
import { GuideTable } from '../../docs/components/GuideTable'
import { componentVariables, globalTokens, type VariableRow } from '../../docs/data/variables.generated'
import { findEntry } from '../../docs/registry'
import type { Lang } from '../../docs/types'

interface Section {
  component: string
  label: string
  blocks: { selector: string; vars: VariableRow[] }[]
}

const hit = (row: VariableRow, keyword: string) => {
  if (!keyword) return true
  const note = `${row.note?.zh ?? ''} ${row.note?.en ?? ''}`.toLowerCase()
  return row.name.toLowerCase().includes(keyword) || note.includes(keyword)
}

/**
 * 设计变量页：全局令牌与组件变量都直接从 `variables.generated` 读，
 * 组件名走 `registry`，与服务端生成的文档保持一致。
 * Language comes from the content wrapper, so the page never calls useDocs().
 */
export function VariablesPage(props: { lang: Lang }) {
  const [query, setQuery] = createSignal('')
  const zh = () => props.lang === 'zh'
  const keyword = () => query().trim().toLowerCase()

  const sections = createMemo<Section[]>(() => {
    const merged = new Map<string, Section>()
    for (const group of componentVariables) {
      const entry = findEntry(group.component)
      const current = merged.get(group.component) ?? {
        component: group.component,
        label: entry ? entry.name[props.lang] : group.component,
        blocks: [],
      }
      current.blocks.push({ selector: group.selector, vars: group.vars })
      merged.set(group.component, current)
    }
    const key = keyword()
    const result: Section[] = []
    for (const section of merged.values()) {
      if (key) {
        const byName =
          `${section.component} ${section.label}`.toLowerCase().includes(key) ||
          section.blocks.some(block => block.selector.toLowerCase().includes(key))
        if (!byName) {
          const blocks = section.blocks
            .map(block => ({ ...block, vars: block.vars.filter(row => hit(row, key)) }))
            .filter(block => block.vars.length)
          if (!blocks.length) continue
          result.push({ ...section, blocks })
          continue
        }
      }
      result.push(section)
    }
    return result
  })

  const tokens = createMemo(() => globalTokens.filter(row => hit(row, keyword())))
  const total = createMemo(() => {
    const keywordValue = keyword()
    if (!keywordValue) return componentVariables.reduce((n, group) => n + group.vars.length, 0)
    return sections().reduce(
      (n, section) => n + section.blocks.reduce((m, block) => m + block.vars.length, 0),
      0,
    )
  })

  const tokenColumns = (): TableColumn<VariableRow>[] => [
    { key: 'name', title: zh() ? '变量' : 'Variable', render: row => <code>{row.name}</code> },
    { key: 'value', title: zh() ? '默认值' : 'Default', render: row => <code>{row.value}</code> },
    {
      key: 'note',
      title: zh() ? '说明' : 'Description',
      render: row => (row.note ? row.note[props.lang] || row.note.zh : '—'),
    },
  ]

  const varColumns = (selector: string): TableColumn<VariableRow>[] => [
    ...tokenColumns(),
    {
      key: 'selector',
      title: zh() ? '作用域' : 'Selector',
      render: () => <code>{selector}</code>,
    },
  ]

  return (
    <div class="doc-page">
      <h1>{zh() ? '设计变量' : 'Design variables'}</h1>
      <p class="doc-lead">
        {zh()
          ? '整套组件库的主题都由 CSS 变量驱动：全局令牌决定品牌色、字号、圆角、间距与动效，组件变量决定单个组件的外观。两者都可以整层替换，不需要重新编译样式，也不需要覆盖组件选择器。'
          : 'The whole theme is driven by CSS variables: global tokens cover brand color, type scale, radius, spacing and motion, while component variables cover a single component. Both layers can be replaced wholesale without rebuilding styles or overriding component selectors.'}
      </p>

      <CodeBlock
        language="css"
        code={`/* Global tokens: every component follows */
:root {
  --ew-accent: #2e6fb4;
  --ew-font-size: 15px;
  --ew-radius-sm: 6px;
}

/* Component variables: only the card changes */
.ew-card {
  --ew-card-bg: #ffffff;
  --ew-card-radius: 10px;
  --ew-card-padding-x: 20px;
}

/* Scope a different theme to part of the page */
.dark-zone {
  --ew-surface: #212329;
  --ew-text-color: #e8e4dd;
}`}
      />

      <div class="doc-vars-toolbar">
        <div class="doc-vars-search">
          <InputField
            full
            size="sm"
            value={query()}
            placeholder={zh() ? '搜索变量名、组件或说明' : 'Search variables, components or notes'}
            onInput={value => setQuery(value)}
          />
        </div>
        <span class="doc-note">
          {zh() ? `${total()} 个组件变量` : `${total()} component variables`}
        </span>
      </div>

      <Show when={tokens().length}>
        <h2>{zh() ? '全局令牌' : 'Global tokens'}</h2>
        <p class="doc-note">
          {zh()
            ? '定义在 :root 上，主题只是这组值的一份预设；覆写后所有组件自动跟随。'
            : 'Declared on :root. A theme is just a preset of these values; override them and every component follows.'}
        </p>
        <GuideTable columns={tokenColumns()} rows={tokens()} rowKey={row => row.name} />
      </Show>

      <h2>{zh() ? '组件变量' : 'Component variables'}</h2>
      <p class="doc-note">
        {zh()
          ? '每个组件都在根选择器的「可定制变量」注释块里声明自己的变量，命名规则为 --ew-<组件>-<属性>；直接覆写即可，无需提高选择器权重。'
          : 'Each component declares its variables in a “Customizable variables” comment block at its root selector, named --ew-<component>-<property>. Override them directly; no specificity bump needed.'}
      </p>

      <Show
        when={sections().length}
        fallback={<p class="doc-note">{zh() ? '没有匹配的变量。' : 'No matching variables.'}</p>}
      >
        <For each={sections()}>
          {section => (
            <div class="doc-vars-section">
              <h3>
                {section.label} <code class="doc-vars-component">{section.component}</code>
              </h3>
              <For each={section.blocks}>
                {block => (
                  <GuideTable
                    columns={varColumns(block.selector)}
                    rows={block.vars}
                    rowKey={row => row.name}
                  />
                )}
              </For>
            </div>
          )}
        </For>
      </Show>
    </div>
  )
}