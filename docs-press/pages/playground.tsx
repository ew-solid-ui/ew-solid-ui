import { For, Show, createEffect, createMemo, createSignal, onCleanup, type JSX } from 'solid-js'
import { Dynamic } from 'solid-js/web'
import { createEditor, type EditorInstance } from 'ew-iframe-editor'
import {
  Button,
  Checkbox,
  CodeBlock,
  ColorPicker,
  Icon,
  InputField,
  Select,
  StatusBadge,
  type SelectOption,
} from 'ew-solid-ui'
import type { Lang } from '../../docs/types'
import { useDocT } from '../../docs/demo-i18n'

interface Sample {
  id: string
  zh: string
  en: string
  code: string
  /** 注入在线编辑器的完整可运行代码（Solid TypeScript） */
  editor: string
  demo: () => JSX.Element
}

function ButtonsSample() {
  const t = useDocT()
  const [saved, setSaved] = createSignal(false)
  return (
    <div class="doc-col">
      <div class="doc-row">
        <Button variant="primary" onClick={() => setSaved(true)}>
          <Icon name="check" size="sm" />
          {t('Save', '保存')}
        </Button>
        <Button onClick={() => setSaved(false)}>
          <Icon name="refresh" size="sm" />
          {t('Reset', '重置')}
        </Button>
        <Button variant="ghost">
          <Icon name="upload" size="sm" />
          {t('Upload', '上传')}
        </Button>
        <Button variant="danger">
          <Icon name="trash" size="sm" />
          {t('Delete', '删除')}
        </Button>
      </div>
      <Show when={saved()}>
        <StatusBadge label={t('Saved', '已保存')} tone="success" />
      </Show>
    </div>
  )
}

function FormSample() {
  const t = useDocT()
  const [title, setTitle] = createSignal('ew-solid-ui')
  const [visibility, setVisibility] = createSignal('public')
  const [agree, setAgree] = createSignal(true)
  const options = (): SelectOption[] => [
    { label: t('Public', '公开'), value: 'public' },
    { label: t('Signed-in only', '登录可见'), value: 'login' },
    { label: t('Specific people', '指定可见'), value: 'custom' },
  ]
  return (
    <div class="doc-col">
      <InputField
        label={t('Title', '标题')}
        value={title()}
        onInput={setTitle}
        hint={`${title().length} / 40`}
      />
      <Select value={visibility()} options={options()} onSelect={setVisibility} />
      <Checkbox
        checked={agree()}
        onChange={setAgree}
        label={t('I agree to the publishing terms', '同意发布协议')}
      />
      <div class="doc-row">
        <Button variant="primary" disabled={!agree()}>
          {t('Publish', '发布')}
        </Button>
      </div>
    </div>
  )
}

function ColorSample() {
  const t = useDocT()
  const [color, setColor] = createSignal('#2d8f73')
  const [host, setHost] = createSignal<HTMLDivElement>()

  createEffect(() => {
    const element = host()
    const value = color()
    if (!element) return
    element.style.setProperty('--ew-accent', value)
    element.style.setProperty('--ew-accent-strong', value)
    element.style.setProperty('--ewcp-color-primary', value)
    element.style.setProperty('--ewcp-color-primary-hover', value)
  })

  return (
    <div class="doc-grid" ref={setHost}>
      <ColorPicker
        label={t('Brand color', '品牌色')}
        value={color()}
        onChange={setColor}
        presets={['#9a5b33', '#2d8f73', '#c96286', '#2e6fb4', '#1e2b3a']}
      />
      <div class="doc-col">
        <Button variant="primary">{t('Primary button follows the brand color', '主按钮跟随品牌色')}</Button>
        <StatusBadge
          label={t('Scoped --ew-accent override', '局部覆写 --ew-accent')}
          tone="primary"
        />
      </div>
    </div>
  )
}

const SAMPLES: Sample[] = [
  {
    id: 'buttons',
    zh: '按钮与图标',
    en: 'Buttons & icons',
    demo: () => <ButtonsSample />,
    code: `import { Button, Icon } from 'ew-solid-ui'

<Button variant="primary">
  <Icon name="check" size="sm" />
  Save
</Button>
<Button>
  <Icon name="refresh" size="sm" />
  Reset
</Button>`,
    editor: `import { createSignal } from 'solid-js'
import { render } from 'solid-js/web'
import { Button, Icon, StatusBadge } from 'ew-solid-ui'

const App = () => {
  const [saved, setSaved] = createSignal(false)

  return (
    <div class="app">
      <div class="row">
        <Button variant="primary" onClick={() => setSaved(true)}>
          <Icon name="check" size="sm" /> Save
        </Button>
        <Button onClick={() => setSaved(false)}>
          <Icon name="refresh" size="sm" /> Reset
        </Button>
        <Button variant="ghost">
          <Icon name="upload" size="sm" /> Upload
        </Button>
        <Button variant="danger">
          <Icon name="trash" size="sm" /> Delete
        </Button>
      </div>
      {saved() && <StatusBadge label="Saved" tone="success" />}
    </div>
  )
}

render(() => <App />, document.getElementById('root'))`,
  },
  {
    id: 'form',
    zh: '表单',
    en: 'Form',
    demo: () => <FormSample />,
    code: `import { Button, Checkbox, InputField, Select } from 'ew-solid-ui'

const [title, setTitle] = createSignal('ew-solid-ui')
const [agree, setAgree] = createSignal(true)

<InputField label="Title" value={title()} onInput={setTitle} hint={title().length + ' / 40'} />
<Select value={visibility()} options={options} onSelect={setVisibility} />
<Checkbox checked={agree()} onChange={setAgree} label="I agree to the publishing terms" />
<Button variant="primary" disabled={!agree()}>Publish</Button>`,
    editor: `import { createSignal } from 'solid-js'
import { render } from 'solid-js/web'
import { Button, Checkbox, InputField, Select } from 'ew-solid-ui'

const App = () => {
  const [title, setTitle] = createSignal('ew-solid-ui')
  const [visibility, setVisibility] = createSignal('public')
  const [agree, setAgree] = createSignal(true)
  const options = [
    { label: 'Public', value: 'public' },
    { label: 'Signed-in only', value: 'login' },
    { label: 'Specific people', value: 'custom' },
  ]

  return (
    <div class="app">
      <InputField
        label="Title"
        value={title()}
        onInput={setTitle}
        hint={title().length + ' / 40'}
      />
      <Select value={visibility()} options={options} onSelect={setVisibility} />
      <Checkbox checked={agree()} onChange={setAgree} label="I agree to the publishing terms" />
      <div>
        <Button variant="primary" disabled={!agree()}>Publish</Button>
      </div>
    </div>
  )
}

render(() => <App />, document.getElementById('root'))`,
  },
  {
    id: 'color',
    zh: '取色与局部主题',
    en: 'Color & local theme',
    demo: () => <ColorSample />,
    code: `// Write brand tokens onto the wrapper; the subtree picks them up
const [color, setColor] = createSignal('#2d8f73')
let host

const apply = () => {
  const value = color()
  if (!host) return
  host.style.setProperty('--ew-accent', value)
  host.style.setProperty('--ew-accent-strong', value)
  host.style.setProperty('--ewcp-color-primary', value)
  host.style.setProperty('--ewcp-color-primary-hover', value)
}

createEffect(apply)

<div class="app" ref={el => { host = el; apply() }}>
  <ColorPicker value={color()} onChange={setColor} presets={presets} />
  <Button variant="primary">Primary button</Button>
</div>`,
    editor: `import { createEffect, createSignal } from 'solid-js'
import { render } from 'solid-js/web'
import { Button, ColorPicker, StatusBadge } from 'ew-solid-ui'

const App = () => {
  const [color, setColor] = createSignal('#2d8f73')
  let host

  // 把品牌色写成 CSS 变量，子树里的组件会自动跟随
  const apply = () => {
    const value = color()
    if (!host) return
    host.style.setProperty('--ew-accent', value)
    host.style.setProperty('--ew-accent-strong', value)
    host.style.setProperty('--ewcp-color-primary', value)
    host.style.setProperty('--ewcp-color-primary-hover', value)
  }

  createEffect(apply)

  return (
    <div class="app" ref={el => { host = el; apply() }}>
      <ColorPicker
        label="Brand color"
        value={color()}
        onChange={setColor}
        presets={['#9a5b33', '#2d8f73', '#c96286', '#2e6fb4', '#1e2b3a']}
      />
      <Button variant="primary">Primary button follows the brand color</Button>
      <StatusBadge label="Scoped --ew-accent override" tone="primary" />
    </div>
  )
}

render(() => <App />, document.getElementById('root'))`,
  },
]

/** 注入在线编辑器的示例基础样式 */
const EDITOR_CSS = `body { margin: 0; padding: 20px; background: #f6f4ef; font-family: system-ui, sans-serif; }
.app { display: flex; flex-direction: column; gap: 12px; }
.row { display: flex; flex-wrap: wrap; gap: 8px; }`

/** 内嵌 iframe 的尺寸与外观 */
const EDITOR_IFRAME_STYLE = `.ew-iframe { display: block; width: 100%; height: 620px; border: 1px solid rgba(0, 0, 0, 0.12); border-radius: 12px; background: #fff; }`

/**
 * 新窗口承载页：编辑器只在 iframe 里才会向父级发送 ready，
 * 所以用 public/editor.html 内嵌编辑器，收到 ready 后再注入代码。
 */
function openEditorWithCode(code: string) {
  const messages = [
    { type: 'framework', content: 'solid-ts' },
    { type: 'html', content: '<div id="root"></div>' },
    { type: 'css', content: EDITOR_CSS },
    { type: 'js', content: code },
  ]
  // 承载页躺在站点部署根目录，必须按 BASE_URL 定位：path 路由下
  // `${BASE_URL}zh/playground` 会相对解析成 `/zh/editor.html`，带尾斜杠时还会落到页面目录里
  // The carrier page lives at the deploy root, so resolve it against BASE_URL: under path
  // routing a page-relative URL becomes `/zh/editor.html`, or the page directory on a
  // trailing-slash URL.
  const base = `${import.meta.env.BASE_URL.replace(/\/*$/, '/')}editor.html`
  const carrier = new URL(base, window.location.origin)
  carrier.hash = encodeURIComponent(JSON.stringify(messages))
  window.open(carrier.href, '_blank')
}

/** Playground：语言由内容包装层传入，页面里不调 useDocs() */
export function PlaygroundPage(props: { lang: Lang }) {
  const t = (zh: string, en: string) => (props.lang === 'zh' ? zh : en)
  const [active, setActive] = createSignal(SAMPLES[0].id)

  const sample = createMemo(() => SAMPLES.find(item => item.id === active()) ?? SAMPLES[0])

  let editorHost: HTMLDivElement | undefined
  let editor: EditorInstance | undefined

  // 切换示例时重建内嵌编辑器，并注入当前示例的 Solid TypeScript 代码
  createEffect(() => {
    const current = sample()
    if (!editorHost) return
    editor?.destroy()
    editor = createEditor({
      container: editorHost,
      code: {
        html: '<div id="root"></div>',
        css: EDITOR_CSS,
        js: current.editor,
        framework: 'solid-ts',
      },
      iframeStyle: EDITOR_IFRAME_STYLE,
    })
  })

  onCleanup(() => editor?.destroy())

  return (
    <div class="doc-page doc-page--full">
      <h1>Playground</h1>
      <p class="doc-lead">
        {t(
          '左侧选择示例，右侧直接交互；代码块即示例源码。需要自由改代码时，可在新窗口打开在线编辑器。',
          'Pick a sample and interact with it; the code block is the source. For free-form editing, open the online editor in a new window.',
        )}
      </p>

      <div class="doc-row">
        <For each={SAMPLES}>
          {item => (
            <Button
              size="sm"
              variant={active() === item.id ? 'primary' : 'default'}
              onClick={() => setActive(item.id)}
            >
              {item[props.lang]}
            </Button>
          )}
        </For>
      </div>

      <div class="doc-playground">
        <div class="doc-preview">
          <Dynamic component={sample().demo} />
        </div>
        <CodeBlock language="tsx" code={sample().code} />
      </div>

      <h2>{t('在线代码编辑器', 'Online code editor')}</h2>
      <p class="doc-note">
        {t(
          '下方内嵌基于 ew-code-editor 的在线编辑器，已注入当前示例的 Solid TypeScript 代码，可直接运行、修改并实时预览。',
          'The embedded ew-code-editor below already contains the current sample as Solid TypeScript code — run, edit and preview it in place.',
        )}
      </p>
      <div class="doc-embed" ref={editorHost} />

      <p class="doc-note">
        {t(
          '需要独立窗口时，可在新页面打开同一个编辑器，当前示例代码会一并注入。',
          'Prefer a standalone window? Open the same editor in a new page — the current sample is injected as well.',
        )}
      </p>
      <Button variant="primary" onClick={() => openEditorWithCode(sample().editor)}>
        <Icon name="link" size="sm" />
        {t('在新窗口打开在线编辑器', 'Open online editor in new window')}
      </Button>
    </div>
  )
}