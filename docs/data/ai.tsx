import { For, Show, createMemo, createSignal } from 'solid-js'
import {
  Avatar,
  Bubble,
  BubbleList,
  Button,
  Conversations,
  Icon,
  Prompts,
  Sender,
  Suggestion,
  Text,
  Welcome,
  toast,
} from 'ew-solid-ui'
import type { BubbleItem } from 'ew-solid-ui'
import { createChat } from 'ew-solid-ui/headless'
import type { DocEntry } from '../types'
import { useDocT } from '../demo-i18n'

function BubbleDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Bubble
        role="user"
        content={t('Help me write a product slogan.', '帮我写一句产品标语。')}
        avatar={<Avatar text={t('Me', '我')} size="sm" />}
        copyable
      />
      <Bubble
        role="assistant"
        header={t('AI assistant', 'AI 助手')}
        content={t('Let every click echo.', '让每一次点击都有回响。')}
        avatar={<Avatar text="AI" size="sm" />}
        typing={{ step: 2, interval: 40 }}
        copyable
      />
      <Bubble role="assistant" loading avatar={<Avatar text="AI" size="sm" />} />
      <Bubble
        role="assistant"
        variant="outlined"
        shape="corner"
        content={
          <Text type="secondary">
            {t(
              'Any JSX content is supported, such as paragraphs, code blocks or cards.',
              '支持任意 JSX 内容，例如说明段落、代码块或卡片。',
            )}
          </Text>
        }
      />
    </div>
  )
}

const BUBBLE_VARIANTS = ['filled', 'outlined', 'shadow', 'borderless'] as const

function BubbleVariantDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <For each={BUBBLE_VARIANTS}>
        {variant => (
          <Bubble
            role="assistant"
            variant={variant}
            header={<Text type="secondary">variant={variant}</Text>}
            content={t(
              'All four variants share one layout; only background, border and shadow change.',
              '四种外观共用同一套布局，只改变背景、描边与阴影。',
            )}
          />
        )}
      </For>
      <div class="doc-note">
        {t(
          'filled is the default solid background, outlined only adds a border, shadow adds depth, borderless has no background; shape can further switch between round and corner.',
          'filled 为默认实底，outlined 仅描边，shadow 带阴影，borderless 无背景；shape 可再叠加 round / corner 改变圆角。',
        )}
      </div>
    </div>
  )
}

function BubbleSlotsDemo() {
  const t = useDocT()
  const [copied, setCopied] = createSignal(false)

  return (
    <div class="doc-col">
      <Bubble
        role="system"
        variant="borderless"
        content={t(
          'Session started; the following content will be recorded.',
          '会话已开始，以下内容会被记录。',
        )}
      />
      <Bubble
        role="assistant"
        header={<Text strong>{t('Code assistant', '代码助手')}</Text>}
        content="const sum = (a, b) => a + b"
        contentRender={text => <Text code>{text}</Text>}
        footer={
          <Text type="secondary">
            {copied()
              ? t('Copied to clipboard', '已复制到剪贴板')
              : t(
                  'contentRender renders the string as inline code',
                  'contentRender 把字符串渲染成行内代码',
                )}
          </Text>
        }
        copyable
        onCopy={() => setCopied(true)}
      />
      <Bubble
        role="user"
        shape="round"
        avatar={<Avatar text={t('Me', '我')} size="sm" />}
        content={t('This message only has an avatar and content.', '这条消息只有头像和内容。')}
      />
    </div>
  )
}

function BubbleListDemo() {
  const t = useDocT()
  const [items, setItems] = createSignal<BubbleItem[]>([
    {
      key: '1',
      role: 'user',
      content: t('Summarize the key points of this requirements doc.', '帮我总结一下这份需求文档的要点。'),
    },
    {
      key: '2',
      role: 'assistant',
      content: t(
        'Three key points: target users, core flow and acceptance criteria.',
        '要点有三：目标用户、核心流程与验收标准。',
      ),
      copyable: true,
    },
  ])
  let count = 0

  const append = () => {
    count += 1
    setItems(list => [
      ...list,
      {
        key: `m${count}`,
        role: count % 2 === 1 ? 'user' : 'assistant',
        content: t(
          `Message ${list.length + 1}, used to demo auto scroll and back-to-bottom.`,
          `第 ${list.length + 1} 条消息，用于演示自动滚动与「回到底部」。`,
        ),
      },
    ])
  }

  return (
    <div class="doc-col">
      <div style={{ height: '260px', display: 'grid' }}>
        <BubbleList
          items={items()}
          roles={{ assistant: { avatar: <Avatar text="AI" size="sm" /> } }}
        />
      </div>
      <div class="doc-row">
        <Button size="sm" onClick={append}>
          {t('Append message', '追加消息')}
        </Button>
      </div>
    </div>
  )
}

function BubbleListRolesDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <div style={{ height: '260px', display: 'grid' }}>
        <BubbleList
          items={[
            {
              key: 'u1',
              role: 'user',
              content: t('What is the positioning of this component library?', '这个组件库的定位是什么？'),
            },
            {
              key: 'a1',
              role: 'assistant',
              content: t(
                'A Solid component library for internal admin systems, focused on accessibility and theme tokens.',
                '面向内部中后台的 Solid 组件库，强调可访问性与主题令牌。',
              ),
              copyable: true,
            },
            {
              key: 'u2',
              role: 'user',
              content: t('Does it support custom themes?', '支持自定义主题吗？'),
            },
            {
              key: 'a2',
              role: 'assistant',
              content: t(
                'Yes, override the theme colors with CSS variables.',
                '支持，主题色通过 CSS 变量覆盖即可。',
              ),
            },
          ]}
          roles={{
            user: {
              placement: 'end',
              variant: 'filled',
              shape: 'round',
              avatar: <Avatar text={t('Me', '我')} size="sm" />,
            },
            assistant: {
              placement: 'start',
              variant: 'outlined',
              avatar: <Avatar text="AI" size="sm" />,
            },
          }}
        />
      </div>
      <div class="doc-note">
        {t(
          'roles configures placement / variant / shape / avatar per role; the same field on a single item takes priority.',
          'roles 按角色统一配置 placement / variant / shape / avatar；单条 items 上的同名字段优先级更高。',
        )}
      </div>
    </div>
  )
}

function BubbleListTypingDemo() {
  const t = useDocT()
  const full: BubbleItem[] = [
    { key: 'u1', role: 'user', content: t('Explain streaming output in one sentence.', '用一句话解释什么是流式输出。') },
    {
      key: 'a1',
      role: 'assistant',
      content: t(
        'Streaming output returns content as it is generated, so users see the beginning without waiting for the whole reply.',
        '流式输出是边生成边返回，用户不用等全部内容生成完就能看到开头。',
      ),
      typing: { step: 2, interval: 45 },
      copyable: true,
    },
  ]
  const [items, setItems] = createSignal<BubbleItem[]>(full)

  const replay = () => {
    setItems(full.slice(0, 1))
    window.setTimeout(() => setItems([...full]), 0)
  }

  return (
    <div class="doc-col">
      <div style={{ height: '220px', display: 'grid' }}>
        <BubbleList items={items()} />
      </div>
      <div class="doc-row">
        <Button size="sm" onClick={replay}>
          {t('Replay', '重新播放')}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setItems([])}>
          {t('Clear', '清空')}
        </Button>
      </div>
      <div class="doc-note">
        {t(
          'typing only affects string content; remounting the bubble replays the typing effect, and an emptied list leaves a blank container.',
          'typing 仅对字符串内容生效，重新挂载气泡即可重播逐字效果；清空后列表只剩空白容器。',
        )}
      </div>
    </div>
  )
}

function SenderDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal('')
  const [loading, setLoading] = createSignal(false)
  const [sent, setSent] = createSignal<string[]>([])

  const submit = (text: string) => {
    setSent(list => [...list, text])
    setValue('')
  }

  return (
    <div class="doc-col">
      <Sender
        value={value()}
        onChange={setValue}
        onSubmit={submit}
        loading={loading()}
        allowSpeech
        onCancel={() => setLoading(false)}
        actions={
          <Button size="sm" variant="ghost" aria-label={t('Attach', '附件')}>
            <Icon name="attach" size="sm" />
          </Button>
        }
      />
      <div class="doc-row">
        <Button size="sm" onClick={() => setLoading(v => !v)}>
          {t('Toggle loading', '切换 loading')}
        </Button>
        <Show when={sent().length}>
          <Text type="secondary">
            {t('Sent:', '已发送：')}
            {sent().join(' / ')}
          </Text>
        </Show>
      </div>
    </div>
  )
}

function SenderSpeechDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal('')

  return (
    <div class="doc-col">
      <Sender
        value={value()}
        onChange={setValue}
        allowSpeech
        placeholder={t(
          'Click the mic to dictate (browser support required)',
          '点击麦克风语音输入（需浏览器支持 Web Speech API）',
        )}
        autoSize={{ minRows: 2, maxRows: 4 }}
        onSubmit={text => {
          toast.success(t(`Sent: ${text}`, `已发送：${text}`))
          setValue('')
        }}
      />
      <div class="doc-note">
        {t(
          'allowSpeech renders the mic button only when the browser provides SpeechRecognition; passing an object to autoSize limits the box to 2–4 rows.',
          'allowSpeech 仅当浏览器提供 SpeechRecognition 时渲染麦克风按钮；autoSize 传对象可限制 2 至 4 行。',
        )}
      </div>
    </div>
  )
}

function SenderLoadingDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal(t('Write release notes for me', '帮我写一段发布说明'))
  const [loading, setLoading] = createSignal(false)
  const [count, setCount] = createSignal(0)

  const submit = () => {
    setValue('')
    setCount(c => c + 1)
    setLoading(true)
    window.setTimeout(() => setLoading(false), 1500)
  }

  return (
    <div class="doc-col">
      <Sender
        value={value()}
        onChange={setValue}
        loading={loading()}
        onSubmit={submit}
        onCancel={() => setLoading(false)}
        prefix={<Text type="secondary">{t('Model: ew-mini', '模型：ew-mini')}</Text>}
        actions={info => (
          <Button size="sm" variant="ghost" disabled={info.loading}>
            {t('Templates', '模板')}
          </Button>
        )}
      />
      <div class="doc-row">
        <Button size="sm" onClick={() => setLoading(v => !v)}>
          {t('Toggle loading', '切换 loading')}
        </Button>
        <Text type="secondary">
          {t(`Sent ${count()} messages`, `已发送 ${count()} 条`)}
        </Text>
      </div>
      <div class="doc-note">
        {t(
          'While loading the send button becomes a stop button and calls onCancel; actions as a function receives the current loading state.',
          'loading 时发送按钮切换为停止按钮并触发 onCancel；actions 传函数可以拿到当前 loading 状态。',
        )}
      </div>
    </div>
  )
}

function SenderLoadingIconDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal(t('Draft a changelog entry', '帮我起一段更新日志'))
  const [loading, setLoading] = createSignal(false)
  const [icon, setIcon] = createSignal<'stop' | 'spinner'>('stop')

  return (
    <div class="doc-col">
      <Sender
        value={value()}
        onChange={setValue}
        loading={loading()}
        loadingIcon={icon()}
        onSubmit={() => {
          setLoading(true)
          window.setTimeout(() => setLoading(false), 1500)
        }}
        onCancel={() => setLoading(false)}
      />
      <div class="doc-row">
        <Button size="sm" onClick={() => setLoading(v => !v)}>
          {t('Toggle loading', '切换 loading')}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => setIcon(current => (current === 'stop' ? 'spinner' : 'stop'))}
        >
          {t(`Loading icon: ${icon()}`, `loading 图标：${icon()}`)}
        </Button>
      </div>
      <div class="doc-note">
        {t(
          'loadingIcon="stop" keeps the button clickable for cancelling; "spinner" only shows a spinning icon and disables the button.',
          'loadingIcon 为 stop 时按钮可点击用于中断；设为 spinner 只展示转圈并禁用按钮。',
        )}
      </div>
    </div>
  )
}

function SenderSlotsDemo() {
  const t = useDocT()
  const [value, setValue] = createSignal('')
  const [attachments, setAttachments] = createSignal(['report.pdf', 'chart.png'])

  return (
    <div class="doc-col">
      <Sender
        value={value()}
        onChange={setValue}
        onSubmit={() => setValue('')}
        status={
          <div class="doc-row">
            <Text type="secondary">
              {t('Attachments:', '附件：')}
              {attachments().join(' / ') || '—'}
            </Text>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setAttachments(list => [...list, `file-${list.length + 1}.pdf`])}
            >
              {t('Add', '添加')}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setAttachments([])}>
              {t('Clear', '清空')}
            </Button>
          </div>
        }
        footer={
          <Text type="secondary">
            {t('Shift + Enter for a new line · 8 turns left today', 'Shift + Enter 换行 · 今日剩余 8 次')}
          </Text>
        }
      />
    </div>
  )
}

function ConversationsDemo() {
  const t = useDocT()
  const [active, setActive] = createSignal('c1')

  return (
    <Conversations
      groupable
      activeKey={active()}
      onActiveChange={setActive}
      items={[
        { key: 'c1', label: t('Product copy polish', '产品文案优化'), group: t('Today', '今天') },
        {
          key: 'c2',
          label: t('API naming discussion', '接口字段命名讨论'),
          group: t('Today', '今天'),
          icon: <Icon name="info" size="sm" />,
        },
        { key: 'c3', label: t('Weekly meeting notes', '周会纪要整理'), group: t('Yesterday', '昨天') },
        {
          key: 'c4',
          label: t('Release checklist', '发布 checklist'),
          group: t('Yesterday', '昨天'),
          disabled: true,
        },
      ]}
      menu={item => [
        {
          key: 'rename',
          label: t('Rename', '重命名'),
          onClick: () => toast.info(t(`Rename ${item.key}`, `重命名 ${item.key}`)),
        },
        {
          key: 'delete',
          label: t('Delete', '删除'),
          danger: true,
          onClick: () => toast.success(t('Deleted', '已删除')),
        },
      ]}
    />
  )
}

function ConversationsGroupDemo() {
  const t = useDocT()
  const [active, setActive] = createSignal('g1')

  return (
    <div class="doc-col" style={{ 'max-width': '320px' }}>
      <Conversations
        groupable
        activeKey={active()}
        onActiveChange={setActive}
        items={[
          {
            key: 'g1',
            label: t('Product copy polish', '产品文案优化'),
            group: t('Today', '今天'),
            icon: <Icon name="spark" size="sm" />,
          },
          { key: 'g2', label: t('API naming discussion', '接口字段命名讨论'), group: t('Today', '今天') },
          { key: 'g3', label: t('Weekly meeting notes', '周会纪要整理'), group: t('Yesterday', '昨天') },
          {
            key: 'g4',
            label: t('Component acceptance checklist', '组件验收清单'),
            group: t('Earlier', '更早'),
            icon: <Icon name="check" size="sm" />,
          },
        ]}
      />
      <div class="doc-note">
        {t(
          'groupable groups items by the first appearance of each group value; without menu no more-actions entry is rendered.',
          'groupable 按 items 中 group 首次出现的顺序分组；不传 menu 时不会渲染「更多」入口。',
        )}
      </div>
    </div>
  )
}

function ConversationsSelectDemo() {
  const t = useDocT()
  const all = [
    { key: 'c1', label: t('Product copy polish', '产品文案优化') },
    { key: 'c2', label: t('API naming discussion', '接口字段命名讨论'), icon: <Icon name="link" size="sm" /> },
    { key: 'c3', label: t('Archived conversation', '已归档的会话'), disabled: true },
  ]
  const [items, setItems] = createSignal(all)
  const [active, setActive] = createSignal('c2')

  return (
    <div class="doc-col" style={{ 'max-width': '320px' }}>
      <Conversations items={items()} activeKey={active()} onActiveChange={setActive} />
      <div class="doc-row">
        <Button size="sm" onClick={() => setItems(items().length ? [] : all)}>
          {t('Toggle empty state', '切换空态')}
        </Button>
        <Text type="secondary">
          {t('Selected:', '当前选中：')}
          {active() || '—'}
        </Text>
      </div>
      <div class="doc-note">
        {t(
          'activeKey + onActiveChange form a controlled single select; an empty items list renders the Empty placeholder and disabled conversations are not clickable.',
          'activeKey + onActiveChange 组成受控单选；items 为空时渲染 Empty 占位，disabled 的会话不可点击。',
        )}
      </div>
    </div>
  )
}

function WelcomeDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Welcome />
      <Welcome
        title={t('What would you like to talk about?', '今天想聊点什么？')}
        description={t(
          'I can summarize documents, generate code, or help you shape product ideas.',
          '可以让我总结文档、生成代码，或帮你梳理产品思路。',
        )}
        extra={
          <>
            <Button size="sm" variant="ghost">
              {t('Write some copy', '写一段文案')}
            </Button>
            <Button size="sm" variant="ghost">
              {t('Summarize this article', '总结这篇文章')}
            </Button>
          </>
        }
      />
    </div>
  )
}

function WelcomeIconDemo() {
  const t = useDocT()
  return (
    <div class="doc-col">
      <Welcome
        icon={<Avatar text="AI" size="lg" />}
        title={t('Hi, I am the ew assistant', '你好，我是 ew 助手')}
        description={t(
          'Ask me about component usage, theme variables or build config.',
          '可以问我组件用法、主题变量或打包配置。',
        )}
      />
      <Welcome
        icon={<Icon name="robot" size={32} color="var(--ew-accent)" />}
        title={<Text strong>{t('Another icon', '换个图标')}</Text>}
        description={
          <Text type="secondary">
            {t(
              'icon / title / description all accept JSX.',
              'icon / title / description 都接受 JSX。',
            )}
          </Text>
        }
        extra={
          <Button size="sm" variant="primary">
            {t('Start chat', '开始对话')}
          </Button>
        }
      />
      <div class="doc-note">
        {t(
          'Without icon the built-in spark icon (size 28) is used; title and description fall back to the locale copy when omitted.',
          '不传 icon 时使用内置的 spark 图标，尺寸 28；标题与描述不传则取 locale 默认文案。',
        )}
      </div>
    </div>
  )
}

function WelcomeExtraDemo() {
  const t = useDocT()
  const [picked, setPicked] = createSignal('')

  return (
    <div class="doc-col">
      <Welcome
        title={t('Not sure what to ask?', '没有想好问什么？')}
        description={t('Start with one of the suggestions below.', '可以先从下面的建议开始。')}
        extra={
          <Suggestion
            items={[
              { key: 'usage', label: t('How do I use this component?', '这个组件怎么用？') },
              { key: 'theme', label: t('How do I change the theme color?', '如何改主题色？') },
              { key: 'a11y', label: t('Can I use the keyboard?', '键盘可以操作吗？') },
            ]}
            onSelect={item => setPicked(String(item.label))}
          />
        }
      />
      <Show when={picked()}>
        <div class="doc-note">
          {t('Selected:', '已选择：')}
          {picked()}
        </div>
      </Show>
    </div>
  )
}

function PromptsDemo() {
  const t = useDocT()
  const items = [
    {
      key: 'write',
      label: t('Write product copy', '写产品文案'),
      description: t('Hook users in one sentence', '一句话吸引用户'),
      icon: <Icon name="spark" size="sm" />,
    },
    {
      key: 'summary',
      label: t('Summarize a long text', '总结长文'),
      description: t('Extract three key points', '提炼三条要点'),
      icon: <Icon name="spark" size="sm" />,
    },
    {
      key: 'code',
      label: t('Generate code', '生成代码'),
      description: t('Turn a description into an implementation', '根据描述产出实现'),
      icon: <Icon name="spark" size="sm" />,
    },
  ]

  return (
    <div class="doc-col">
      <Prompts
        title={t('Try these', '可以试试这些')}
        items={items}
        wrap
        onItemClick={item => toast.info(t(`Selected: ${item.key}`, `选中：${item.key}`))}
      />
      <Prompts
        title={t('Vertical layout', '纵向排列')}
        vertical
        items={items}
        onItemClick={item => toast.info(t(`Selected: ${item.key}`, `选中：${item.key}`))}
      />
    </div>
  )
}

function PromptsVerticalDemo() {
  const t = useDocT()
  const items = [
    {
      key: 'outline',
      label: t('Write an outline', '写大纲'),
      description: t('Structure first, content later', '先列结构再填内容'),
      icon: <Icon name="edit" size="sm" />,
    },
    {
      key: 'polish',
      label: t('Polish the copy', '润色文案'),
      description: t('Make the wording more concise', '让表达更简洁'),
      icon: <Icon name="spark" size="sm" />,
    },
    {
      key: 'review',
      label: t('Code review', '代码评审'),
      description: t('Check for potential risks', '检查潜在风险'),
      icon: <Icon name="check" size="sm" />,
      disabled: true,
    },
  ]

  return (
    <div class="doc-col" style={{ 'max-width': '280px' }}>
      <Prompts
        title={t('Sidebar scenario', '侧栏场景')}
        vertical
        items={items}
        onItemClick={item => toast.info(t(`Selected: ${item.key}`, `选中：${item.key}`))}
      />
      <div class="doc-note">
        {t(
          'vertical fits narrow sidebars: cards stack and fill the width; disabled cards keep their slot but cannot be clicked.',
          'vertical 适合窄侧栏，卡片纵排并占满宽度；disabled 的卡片仍保留布局位置但不可点击。',
        )}
      </div>
    </div>
  )
}

function PromptsPlainDemo() {
  const t = useDocT()
  const labels = [
    t('Write an opening line', '写一段开场白'),
    t('Explain a concept', '解释一个概念'),
    t('List three suggestions', '列出三条建议'),
    t('Make it more conversational', '改成更口语的表达'),
    t('Generate test cases', '生成测试用例'),
  ]
  const [last, setLast] = createSignal('')

  return (
    <div class="doc-col">
      <Prompts
        items={labels.map((label, index) => ({
          key: `p${index}`,
          label,
          disabled: index === labels.length - 1,
        }))}
        onItemClick={item => setLast(String(item.label))}
      />
      <Show when={last()}>
        <div class="doc-note">
          {t('Last clicked:', '最近点击：')}
          {last()}
        </div>
      </Show>
      <div class="doc-note">
        {t(
          'Without wrap the cards scroll horizontally; without icon / description only the label renders. Cards are rendered by Button, so Tab focuses and Enter triggers them.',
          '不传 wrap 时卡片横向滚动，不传 icon / description 时只渲染纯文字；卡片由 Button 渲染，Tab 可聚焦、Enter 可触发。',
        )}
      </div>
    </div>
  )
}

function SuggestionDemo() {
  const t = useDocT()
  const items = [
    { key: 'summary', label: t('Summarize this for me', '帮我总结一下') },
    { key: 'polish', label: t('Polish this paragraph', '润色这段文字') },
    { key: 'translate', label: t('Translate to English', '翻译成英文') },
    { key: 'code', label: t('Explain this code', '解释这段代码') },
  ]
  const [picked, setPicked] = createSignal('')

  return (
    <div class="doc-col">
      <Suggestion items={items} onSelect={item => setPicked(item.key)} />
      <Suggestion
        items={items}
        maxVisible={2}
        wrap
        onSelect={item => setPicked(item.key)}
      />
      <Show when={picked()}>
        <Text type="secondary">
          {t('Selected:', '已选择：')}
          {picked()}
        </Text>
      </Show>
    </div>
  )
}

function SuggestionOverflowDemo() {
  const t = useDocT()
  const items = [
    { key: 's1', label: t('Summarize', '总结一下') },
    { key: 's2', label: t('Polish the text', '润色文字') },
    { key: 's3', label: t('Translate to English', '翻译成英文') },
    { key: 's4', label: t('Make it more formal', '改成正式语气') },
    { key: 's5', label: t('List the key points', '列出要点') },
    { key: 's6', label: t('Show sample code', '给出示例代码') },
  ]
  const [picked, setPicked] = createSignal('')

  return (
    <div class="doc-col">
      <Suggestion items={items} maxVisible={2} onSelect={item => setPicked(String(item.label))} />
      <div class="doc-note">
        {t(
          'With maxVisible=2 only the first two items stay inline, the rest collapse into a More popover that closes after any selection. Current:',
          'maxVisible=2 时只平铺前两条，其余收进「更多」浮层；选中任意一项后浮层自动关闭。当前选择：',
        )}
        {picked() || '—'}
      </div>
    </div>
  )
}

function SuggestionValueDemo() {
  const t = useDocT()
  const items = [
    {
      key: 'shorter',
      label: t('Shorter', '更短一些'),
      value: t('Condense the answer to three sentences', '把答案压缩到三句话以内'),
    },
    {
      key: 'formal',
      label: t('More formal', '更正式'),
      value: t('Please rewrite in a formal written tone', '请用正式书面语重写'),
      disabled: true,
    },
    {
      key: 'example',
      label: t('Give an example', '举个例子'),
      value: t('Please add a concrete example', '请补充一个实际例子'),
    },
  ]
  const [text, setText] = createSignal('')

  return (
    <div class="doc-col">
      <Suggestion
        wrap
        items={items}
        onSelect={item => setText(item.value ?? String(item.label))}
      />
      <Sender
        value={text()}
        onChange={setText}
        placeholder={t('Pick a suggestion above to fill it in', '选择上方建议后会自动填入')}
      />
      <div class="doc-note">
        {t(
          'When value is set it is emitted instead of label, so the full instruction can fill the input; disabled items cannot be clicked.',
          '传 value 时回传 value 而不是 label，可把完整指令直接填进输入框；disabled 的项不可点击。',
        )}
      </div>
    </div>
  )
}

function ChatDemo() {
  const t = useDocT()
  const chat = createChat({
    initialMessages: [
      {
        id: 'seed-1',
        role: 'assistant',
        content: t(
          'Hi, ask me anything and the answer will stream back character by character.',
          '你好，试试向我提问，回答会逐字流式返回。',
        ),
        status: 'done',
        createdAt: Date.now(),
      },
    ],
    request: async ({ messages, signal }) => {
      const question = messages[messages.length - 1]?.content ?? ''
      const answer = t(
        `You asked "${question}". This is a streaming demo: createChat appends every chunk to the last assistant message.`,
        `你问的是「${question}」。这是流式示例：createChat 会把每个分片追加到最后一条 assistant 消息上。`,
      )
      return new ReadableStream<string>({
        async start(controller) {
          for (const char of answer) {
            if (signal.aborted) break
            await new Promise(resolve => setTimeout(resolve, 25))
            controller.enqueue(char)
          }
          controller.close()
        },
      })
    },
  })
  const [value, setValue] = createSignal('')

  const items = createMemo<BubbleItem[]>(() =>
    chat.messages().map(message => ({
      key: message.id,
      role: message.role,
      content: message.content,
      loading: message.status === 'loading',
      copyable: message.role === 'assistant' && message.status === 'done',
      avatar: <Avatar text={message.role === 'user' ? t('Me', '我') : 'AI'} size="sm" />,
    })),
  )

  return (
    <div class="doc-col">
      <div style={{ height: '320px', display: 'grid' }}>
        <BubbleList items={items()} />
      </div>
      <Sender
        value={value()}
        onChange={setValue}
        loading={chat.sending()}
        onSubmit={async text => {
          setValue('')
          await chat.send(text)
        }}
        onCancel={chat.abort}
        actions={
          <>
            <Button size="sm" variant="ghost" disabled={chat.sending()} onClick={() => void chat.reload()}>
              {t('Resend', '重发')}
            </Button>
            <Button size="sm" variant="ghost" disabled={chat.sending()} onClick={chat.clear}>
              {t('Clear', '清空')}
            </Button>
          </>
        }
      />
    </div>
  )
}

function ChatStatusDemo() {
  const t = useDocT()
  const chat = createChat({
    request: async ({ messages, signal }) => {
      const question = messages[messages.length - 1]?.content ?? ''
      const answer = t(
        `Received "${question}"; this is a streaming answer used to observe the status transitions.`,
        `收到「${question}」，这是一段用于观察状态流转的流式回答。`,
      )
      return new ReadableStream<string>({
        async start(controller) {
          for (const char of answer) {
            if (signal.aborted) break
            await new Promise(resolve => setTimeout(resolve, 30))
            controller.enqueue(char)
          }
          controller.close()
        },
      })
    },
  })

  const items = createMemo<BubbleItem[]>(() =>
    chat.messages().map(message => ({
      key: message.id,
      role: message.role,
      content: message.content,
      loading: message.status === 'loading',
      avatar: <Avatar text={message.role === 'user' ? t('Me', '我') : 'AI'} size="sm" />,
    })),
  )

  return (
    <div class="doc-col">
      <div style={{ height: '200px', display: 'grid' }}>
        <BubbleList items={items()} />
      </div>
      <div class="doc-row">
        <Button
          size="sm"
          variant="primary"
          disabled={chat.sending()}
          onClick={() => void chat.send(t('Introduce createChat', '介绍一下 createChat'))}
        >
          {t('Send', '发送')}
        </Button>
        <Button size="sm" disabled={!chat.sending()} onClick={chat.abort}>
          {t('Abort', '中止')}
        </Button>
        <Button size="sm" disabled={chat.sending()} onClick={() => void chat.reload()}>
          {t('Resend', '重发')}
        </Button>
        <Button size="sm" variant="ghost" onClick={chat.clear}>
          {t('Clear', '清空')}
        </Button>
      </div>
      <div class="doc-note">
        sending = {String(chat.sending())} · {t('messages', '消息数')} = {chat.messages().length} ·{' '}
        {t('last status', '最后一条状态')} = {chat.messages()[chat.messages().length - 1]?.status ?? '—'}
      </div>
    </div>
  )
}

function ChatErrorDemo() {
  const t = useDocT()
  const chat = createChat({
    onError: error =>
      toast.error(t(`Request failed: ${error.message}`, `请求失败：${error.message}`)),
    request: async ({ messages }) => {
      const question = messages[messages.length - 1]?.content ?? ''
      await new Promise(resolve => setTimeout(resolve, 400))
      if (question.includes('error') || question.includes('错误')) {
        throw new Error(t('Simulated server error', '模拟的服务端异常'))
      }
      return t(
        `Received "${question}"; this answer is returned as one complete string.`,
        `收到「${question}」，本次回答由完整字符串一次性返回。`,
      )
    },
  })

  const items = createMemo<BubbleItem[]>(() =>
    chat.messages().map(message => ({
      key: message.id,
      role: message.role,
      content:
        message.status === 'error'
          ? t(
              'Generation failed. Click "Retry" to send it again.',
              '生成失败，可以点「重试」再发一次。',
            )
          : message.content,
      loading: message.status === 'loading',
      variant: message.status === 'error' ? 'outlined' : undefined,
      footer: <Text type="secondary">status: {message.status}</Text>,
    })),
  )

  return (
    <div class="doc-col">
      <div style={{ height: '200px', display: 'grid' }}>
        <BubbleList items={items()} />
      </div>
      <div class="doc-row">
        <Button
          size="sm"
          variant="primary"
          disabled={chat.sending()}
          onClick={() => void chat.send(t('Hello', '你好'))}
        >
          {t('Normal question', '正常提问')}
        </Button>
        <Button
          size="sm"
          variant="danger"
          disabled={chat.sending()}
          onClick={() => void chat.send(t('Trigger error', '触发错误'))}
        >
          {t('Trigger error', '触发错误')}
        </Button>
        <Button size="sm" disabled={chat.sending()} onClick={() => void chat.reload()}>
          {t('Retry', '重试')}
        </Button>
      </div>
      <div class="doc-note">
        {t(
          'When request throws, the message turns into error and onError is called (not on abort); reload drops the old answer and resends the last user message.',
          'request 抛错时该条消息状态变为 error 并调用 onError（中止不会触发）；reload 会移除旧回答后重发最后一条用户消息。',
        )}
      </div>
    </div>
  )
}

export const aiEntries: DocEntry[] = [
  {
    id: 'bubble',
    group: 'ai',
    name: { zh: 'Bubble 对话气泡', en: 'Bubble' },
    desc: {
      zh: '头像 + 头部 + 内容 + 底部的消息气泡，支持角色镜像对齐、四种外观、逐字输出与生成中动画。',
      en: 'Message bubble with avatar, header, content and footer; role alignment, four variants, typing and loading.',
    },
    demo: () => <BubbleDemo />,
    code: `import { Avatar, Bubble } from 'ew-solid-ui'

<Bubble role="user" content="Help me write a product slogan." avatar={<Avatar text="Me" size="sm" />} copyable />

<Bubble
  role="assistant"
  header="AI assistant"
  content="Let every click echo."
  typing={{ step: 2, interval: 40 }}
  copyable
/>

<Bubble role="assistant" loading />`,
    demos: [
      {
        title: { zh: '四种外观', en: 'Four variants' },
        desc: {
          zh: 'variant 控制背景与描边：filled 实底、outlined 描边、shadow 阴影、borderless 无背景，布局与对齐方式保持一致。',
          en: 'variant switches background and border: filled, outlined, shadow and borderless keep the same layout.',
        },
        demo: () => <BubbleVariantDemo />,
        code: `import { For, Bubble, Text } from 'ew-solid-ui'

const variants = ['filled', 'outlined', 'shadow', 'borderless'] as const

<For each={variants}>
  {variant => (
    <Bubble
      role="assistant"
      variant={variant}
      header={<Text type="secondary">variant={variant}</Text>}
      content="All four variants share one layout; only background, border and shadow change."
    />
  )}
</For>`,
      },
      {
        title: { zh: '头部、底部与自定义渲染', en: 'Header, footer and contentRender' },
        desc: {
          zh: 'header / footer 承接自定义节点，contentRender 负责把字符串内容改写成任意结构，copyable 悬停出现复制按钮。',
          en: 'header / footer accept custom nodes, contentRender rewrites the string content, copyable adds a hover copy button.',
        },
        demo: () => <BubbleSlotsDemo />,
        code: `import { Avatar, Bubble, Text } from 'ew-solid-ui'
import { createSignal } from 'solid-js'

const [copied, setCopied] = createSignal(false)

<Bubble role="system" variant="borderless" content="Session started; the following content will be recorded." />

<Bubble
  role="assistant"
  header={<Text strong>Code assistant</Text>}
  content="const sum = (a, b) => a + b"
  contentRender={text => <Text code>{text}</Text>}
  footer={<Text type="secondary">{copied() ? 'Copied to clipboard' : 'Rendered as inline code'}</Text>}
  copyable
  onCopy={() => setCopied(true)}
/>

<Bubble role="user" shape="round" avatar={<Avatar text="Me" size="sm" />} content="Only avatar and content." />`,
      },
    ],
    props: [
      { name: 'content', type: 'string | JSX.Element', desc: { zh: '消息内容', en: 'Message content' } },
      { name: 'role', type: "'user' | 'assistant' | 'system'", default: "'assistant'", desc: { zh: '角色，user 默认右对齐', en: 'Role; user aligns end' } },
      { name: 'placement', type: "'start' | 'end'", default: 'Derived from role', desc: { zh: '对齐方向', en: 'Placement' } },
      { name: 'variant', type: "'filled' | 'outlined' | 'shadow' | 'borderless'", default: "'filled'", desc: { zh: '外观', en: 'Variant' } },
      { name: 'shape', type: "'default' | 'round' | 'corner'", default: "'default'", desc: { zh: '圆角形态', en: 'Shape' } },
      { name: 'avatar / header / footer', type: 'JSX.Element', desc: { zh: '头像、头部与底部插槽', en: 'Avatar, header and footer slots' } },
      { name: 'loading', type: 'boolean', default: 'false', desc: { zh: '生成中三点动画', en: 'Loading dots' } },
      { name: 'typing', type: 'boolean | { step?: number; interval?: number }', desc: { zh: '逐字输出，仅字符串内容生效', en: 'Typing effect for string content' } },
      { name: 'contentRender', type: '(content: string) => JSX.Element', desc: { zh: '自定义字符串渲染（如 Markdown）', en: 'Custom string renderer' } },
      { name: 'copyable / onCopy', type: 'boolean / (text: string) => void', desc: { zh: '复制按钮与回调', en: 'Copy button and callback' } },
    ],
  },
  {
    id: 'bubble-list',
    group: 'ai',
    name: { zh: 'BubbleList 对话列表', en: 'BubbleList' },
    desc: {
      zh: '逐条渲染气泡，按角色统一外观，新消息自动滚到底部；用户上滚后暂停并显示「回到底部」。',
      en: 'Renders bubbles with role presets and auto-scroll; pauses when the user scrolls up and shows a back-to-bottom button.',
    },
    demo: () => <BubbleListDemo />,
    code: `import { Avatar, BubbleList } from 'ew-solid-ui'

<BubbleList
  items={items()}
  roles={{ assistant: { avatar: <Avatar text="AI" size="sm" /> } }}
/>`,
    demos: [
      {
        title: { zh: '角色预设', en: 'Role presets' },
        desc: {
          zh: 'roles 按角色统一气泡外观与头像，单条消息上的同名字段优先级更高，适合创建即定好对话风格。',
          en: 'roles sets per-role appearance and avatar; per-message fields win when both are present.',
        },
        demo: () => <BubbleListRolesDemo />,
        code: `import { Avatar, BubbleList } from 'ew-solid-ui'

<BubbleList
  items={items}
  roles={{
    user: {
      placement: 'end',
      variant: 'filled',
      shape: 'round',
      avatar: <Avatar text="Me" size="sm" />,
    },
    assistant: {
      placement: 'start',
      variant: 'outlined',
      avatar: <Avatar text="AI" size="sm" />,
    },
  }}
/>`,
      },
      {
        title: { zh: '逐字输出与空态', en: 'Typing and empty state' },
        desc: {
          zh: 'typing 仅对字符串内容生效；清空 items 后列表只剩空白容器，重新挂载气泡即可重播逐字效果。',
          en: 'typing only affects string content; clearing items leaves an empty container, remounting restarts the typing.',
        },
        demo: () => <BubbleListTypingDemo />,
        code: `import { BubbleList, Button } from 'ew-solid-ui'
import { createSignal } from 'solid-js'
import type { BubbleItem } from 'ew-solid-ui'

const full: BubbleItem[] = [
  { key: 'u1', role: 'user', content: 'Explain streaming output in one sentence.' },
  {
    key: 'a1',
    role: 'assistant',
    content: 'Streaming returns content as it is generated, so users see the beginning without waiting for the whole reply.',
    typing: { step: 2, interval: 45 },
    copyable: true,
  },
]
const [items, setItems] = createSignal<BubbleItem[]>(full)

<div style={{ height: '220px', display: 'grid' }}>
  <BubbleList items={items()} />
</div>

<Button size="sm" onClick={() => { setItems(full.slice(0, 1)); setTimeout(() => setItems([...full]), 0) }}>
  Replay
</Button>
<Button size="sm" variant="ghost" onClick={() => setItems([])}>Clear</Button>`,
      },
    ],
    props: [
      { name: 'items', type: 'BubbleItem[]', desc: { zh: 'Bubble 属性 + key', en: 'Bubble props plus key' } },
      { name: 'roles', type: "Record<string, Pick<BubbleProps, 'placement' | 'variant' | 'shape' | 'avatar'>>", desc: { zh: '按角色统一外观', en: 'Per-role presets' } },
      { name: 'autoScroll', type: 'boolean', default: 'true', desc: { zh: '自动滚动到底部', en: 'Auto scroll to bottom' } },
      { name: 'class', type: 'string', desc: { zh: '外层 class', en: 'Wrapper class' } },
    ],
  },
  {
    id: 'sender',
    group: 'ai',
    name: { zh: 'Sender 消息输入框', en: 'Sender' },
    desc: {
      zh: '自动增高的多行输入，Enter 发送、Shift + Enter 换行（忽略输入法组合态），loading 时切换为停止按钮。',
      en: 'Auto-growing textarea; Enter sends, Shift + Enter breaks line (IME safe), loading turns the send button into stop.',
    },
    demo: () => <SenderDemo />,
    code: `import { Sender } from 'ew-solid-ui'

<Sender
  value={value()}
  onChange={setValue}
  onSubmit={text => send(text)}
  loading={loading()}
  onCancel={abort}
  allowSpeech
/>`,
    demos: [
      {
        title: { zh: '语音输入与行数限制', en: 'Speech input and row limits' },
        desc: {
          zh: 'allowSpeech 在浏览器支持 Web Speech API 时渲染麦克风按钮；autoSize 传对象可指定最少与最多行数。',
          en: 'allowSpeech renders a mic when the Web Speech API exists; autoSize accepts minRows and maxRows.',
        },
        demo: () => <SenderSpeechDemo />,
        code: `import { Sender } from 'ew-solid-ui'

<Sender
  value={value()}
  onChange={setValue}
  onSubmit={text => {
    send(text)
    setValue('')
  }}
  allowSpeech
  placeholder="Click the mic to dictate (browser support required)"
  autoSize={{ minRows: 2, maxRows: 4 }}
/>`,
      },
      {
        title: { zh: 'loading 与自定义操作', en: 'Loading and custom actions' },
        desc: {
          zh: 'loading 时发送按钮变成停止按钮并触发 onCancel；prefix 放模型标识，actions 传函数可读取当前 loading 状态。',
          en: 'loading swaps send for stop and calls onCancel; prefix holds model info, actions as a function receives loading.',
        },
        demo: () => <SenderLoadingDemo />,
        code: `import { Button, Sender, Text } from 'ew-solid-ui'

<Sender
  value={value()}
  onChange={setValue}
  loading={loading()}
  onSubmit={submit}
  onCancel={() => setLoading(false)}
  prefix={<Text type="secondary">Model: ew-mini</Text>}
  actions={info => (
    <Button size="sm" variant="ghost" disabled={info.loading}>
      Templates
    </Button>
  )}
/>

<Button size="sm" onClick={() => setLoading(v => !v)}>Toggle loading</Button>`,
      },
      {
        title: { zh: 'loading 按钮形态', en: 'Loading button form' },
        since: '0.0.14-beta.4',
        desc: {
          zh: 'loadingIcon 控制生成中按钮的形态：stop 保持可点击用于中断，spinner 只展示转圈并禁用按钮，适合不允许中途打断的场景。',
          en: 'loadingIcon decides the busy button: stop stays clickable to cancel, spinner only spins and is disabled, which suits flows that must not be interrupted.',
        },
        demo: () => <SenderLoadingIconDemo />,
        code: `import { Button, Sender } from 'ew-solid-ui'

<Sender
  value={value()}
  onChange={setValue}
  loading={loading()}
  loadingIcon="spinner"
  onSubmit={submit}
/>`,
      },
      {
        title: { zh: '状态行与底部扩展', en: 'Status row and footer' },
        since: '0.0.11',
        desc: {
          zh: 'status 渲染在输入区下方、工具条上方，适合放附件、字数与模型提示；footer 渲染在工具条之后，放计数或额度提示。',
          en: 'status renders below the input and above the toolbar for attachments, counters or model hints; footer renders after the toolbar for quotas or other hints.',
        },
        demo: () => <SenderSlotsDemo />,
        code: `import { createSignal } from 'solid-js'
import { Button, Sender, Text } from 'ew-solid-ui'

const [attachments, setAttachments] = createSignal(['report.pdf'])

<Sender
  value={value()}
  onChange={setValue}
  onSubmit={text => send(text)}
  status={
    <>
      <Text type="secondary">Attachments: {attachments().join(', ') || '—'}</Text>
      <Button size="sm" variant="ghost" onClick={() => setAttachments(list => [...list, 'new.pdf'])}>
        Add
      </Button>
    </>
  }
  footer={<Text type="secondary">Shift + Enter for a new line · 8 turns left today</Text>}
/>`,
      },
    ],
    props: [
      { name: 'value / onChange', type: 'string / (value: string) => void', desc: { zh: '受控内容', en: 'Controlled value' } },
      { name: 'onSubmit', type: '(value: string) => void', desc: { zh: '发送回调，值为 trim 后内容', en: 'Submit handler with trimmed value' } },
      { name: 'onCancel', type: '() => void', desc: { zh: '停止生成', en: 'Cancel handler' } },
      { name: 'loading / disabled', type: 'boolean', default: 'false', desc: { zh: '生成中 / 禁用', en: 'Loading / disabled' } },
      { name: 'loadingIcon', type: "'stop' | 'spinner'", default: "'stop'", desc: { zh: '生成中按钮形态，spinner 只展示转圈并禁用按钮（0.0.14-beta.4 起）', en: 'Busy button form; spinner only spins and disables the button (since 0.0.14-beta.4)' } },
      { name: 'placeholder', type: 'string', desc: { zh: '占位文案，默认取 locale', en: 'Placeholder, defaults to locale' } },
      { name: 'allowSpeech', type: 'boolean', default: 'false', desc: { zh: '支持语音时才渲染麦克风按钮', en: 'Render mic only when speech API exists' } },
      { name: 'autoSize', type: 'boolean | { minRows?: number; maxRows?: number }', default: 'true', desc: { zh: '自动增高范围', en: 'Auto-size range' } },
      { name: 'header / prefix / attachments', type: 'JSX.Element', desc: { zh: '顶部与工具条插槽', en: 'Header and toolbar slots' } },
      { name: 'status', type: 'JSX.Element', desc: { zh: '输入区下方的状态行，放附件列表、字数统计或模型提示', en: 'Status row below the input for attachments, counters or model hints' } },
      { name: 'footer', type: 'JSX.Element', desc: { zh: '工具条下方的自定义内容', en: 'Custom content below the toolbar' } },
      { name: 'actions', type: 'JSX.Element | ((info: { loading: boolean }) => JSX.Element)', desc: { zh: '发送按钮前的自定义操作', en: 'Actions before the send button' } },
    ],
  },
  {
    id: 'conversations',
    group: 'ai',
    name: { zh: 'Conversations 会话列表', en: 'Conversations' },
    desc: {
      zh: '会话单选列表，可按 group 分组，更多操作复用 Dropdown，菜单支持 danger 危险项。',
      en: 'Single-select conversation list with grouping; extra actions reuse Dropdown and support danger items.',
    },
    demo: () => <ConversationsDemo />,
    code: `import { Conversations } from 'ew-solid-ui'

<Conversations
  groupable
  activeKey={active()}
  onActiveChange={setActive}
  items={items}
  menu={item => [
    { key: 'rename', label: 'Rename', onClick: () => rename(item.key) },
    { key: 'delete', label: 'Delete', danger: true, onClick: () => remove(item.key) },
  ]}
/>`,
    demos: [
      {
        title: { zh: '按日期分组', en: 'Grouped by date' },
        desc: {
          zh: 'groupable 按 items 中 group 首次出现的顺序分组，分组标题即 group 文本；不传 menu 时不渲染「更多」入口。',
          en: 'groupable groups items by first-seen group value and uses it as the heading; no menu means no more button.',
        },
        demo: () => <ConversationsGroupDemo />,
        code: `import { Conversations, Icon } from 'ew-solid-ui'

<Conversations
  groupable
  activeKey={active()}
  onActiveChange={setActive}
  items={[
    { key: 'g1', label: 'Product copy polish', group: 'Today', icon: <Icon name="spark" size="sm" /> },
    { key: 'g2', label: 'API naming discussion', group: 'Today' },
    { key: 'g3', label: 'Weekly meeting notes', group: 'Yesterday' },
    { key: 'g4', label: 'Component acceptance checklist', group: 'Earlier', icon: <Icon name="check" size="sm" /> },
  ]}
/>`,
      },
      {
        title: { zh: '选中与空态', en: 'Selection and empty state' },
        desc: {
          zh: 'activeKey + onActiveChange 组成受控单选，disabled 的会话不可点击；items 为空时渲染 Empty 占位。',
          en: 'activeKey + onActiveChange make a controlled single select; disabled items are not clickable and an empty list renders Empty.',
        },
        demo: () => <ConversationsSelectDemo />,
        code: `import { Conversations, Button } from 'ew-solid-ui'
import { createSignal } from 'solid-js'

const all = [
  { key: 'c1', label: 'Product copy polish' },
  { key: 'c2', label: 'API naming discussion' },
  { key: 'c3', label: 'Archived conversation', disabled: true },
]
const [items, setItems] = createSignal(all)
const [active, setActive] = createSignal('c2')

<Conversations items={items()} activeKey={active()} onActiveChange={setActive} />
<Button size="sm" onClick={() => setItems(items().length ? [] : all)}>Toggle empty state</Button>`,
      },
    ],
    props: [
      { name: 'items', type: 'ConversationItem[]', desc: { zh: '{ key, label, group?, icon?, disabled? }', en: '{ key, label, group?, icon?, disabled? }' } },
      { name: 'activeKey', type: 'string', desc: { zh: '当前选中会话', en: 'Active key' } },
      { name: 'onActiveChange', type: '(key: string) => void', desc: { zh: '切换回调', en: 'Change handler' } },
      { name: 'groupable', type: 'boolean', default: 'false', desc: { zh: '按 group 分组', en: 'Group by item.group' } },
      { name: 'menu', type: '(item: ConversationItem) => ConversationMenuItem[]', desc: { zh: '更多操作菜单', en: 'More actions menu' } },
    ],
  },
  {
    id: 'welcome',
    group: 'ai',
    name: { zh: 'Welcome 欢迎区', en: 'Welcome' },
    desc: {
      zh: '对话首页的居中欢迎区，默认使用 spark 图标与 locale 文案，可替换图标、标题、描述与扩展区。',
      en: 'Centered welcome block with spark icon and locale copy; icon, title, description and extra are customizable.',
    },
    demo: () => <WelcomeDemo />,
    code: `import { Welcome } from 'ew-solid-ui'

<Welcome
  title="What would you like to talk about?"
  description="I can summarize documents, generate code, or help you shape product ideas."
  extra={<Button size="sm" variant="ghost">Write some copy</Button>}
/>`,
    demos: [
      {
        title: { zh: '自定义图标', en: 'Custom icon' },
        desc: {
          zh: 'icon 可以换成 Avatar 或任意图标；title 与 description 也接受 JSX，默认值取自 locale。',
          en: 'icon accepts an Avatar or any icon; title and description also take JSX and default to locale copy.',
        },
        demo: () => <WelcomeIconDemo />,
        code: `import { Avatar, Button, Icon, Text, Welcome } from 'ew-solid-ui'

<Welcome
  icon={<Avatar text="AI" size="lg" />}
  title="Hi, I am the ew assistant"
  description="Ask me about component usage, theme variables or build config."
/>

<Welcome
  icon={<Icon name="robot" size={32} color="var(--ew-accent)" />}
  title={<Text strong>Another icon</Text>}
  description={<Text type="secondary">icon / title / description all accept JSX.</Text>}
  extra={<Button size="sm" variant="primary">Start chat</Button>}
/>`,
      },
      {
        title: { zh: '扩展区放快捷回复', en: 'Quick replies in extra' },
        desc: {
          zh: 'extra 是自由插槽，通常放按钮组或 Suggestion，形成「欢迎语 + 引导问题」的首屏。',
          en: 'extra is a free slot, often a button group or Suggestion, forming a welcome plus starter questions.',
        },
        demo: () => <WelcomeExtraDemo />,
        code: `import { Suggestion, Welcome } from 'ew-solid-ui'
import { Show, createSignal } from 'solid-js'

const [picked, setPicked] = createSignal('')

<Welcome
  title="Not sure what to ask?"
  description="Start with one of the suggestions below."
  extra={
    <Suggestion
      items={[
        { key: 'usage', label: 'How do I use this component?' },
        { key: 'theme', label: 'How do I change the theme color?' },
        { key: 'a11y', label: 'Can I use the keyboard?' },
      ]}
      onSelect={item => setPicked(String(item.label))}
    />
  }
/>

<Show when={picked()}>
  <p>Selected: {picked()}</p>
</Show>`,
      },
    ],
    props: [
      { name: 'icon', type: 'JSX.Element', desc: { zh: '图标，默认 spark', en: 'Icon, defaults to spark' } },
      { name: 'title / description', type: 'JSX.Element | string', desc: { zh: '标题与描述，默认取 locale', en: 'Title and description, defaults to locale' } },
      { name: 'extra', type: 'JSX.Element', desc: { zh: '扩展区（按钮组等）', en: 'Extra slot' } },
    ],
  },
  {
    id: 'prompts',
    group: 'ai',
    name: { zh: 'Prompts 提示词卡片', en: 'Prompts' },
    desc: {
      zh: '横向或纵向的提示词卡片组，卡片用 Button 渲染保证键盘可达，支持图标、描述与禁用。',
      en: 'Horizontal or vertical prompt cards rendered with Button for keyboard access, with icon, description and disabled.',
    },
    demo: () => <PromptsDemo />,
    code: `import { Prompts } from 'ew-solid-ui'

<Prompts
  title="Try these"
  wrap
  items={items}
  onItemClick={item => apply(item)}
/>`,
    demos: [
      {
        title: { zh: '竖排侧栏', en: 'Vertical sidebar' },
        desc: {
          zh: 'vertical 让卡片纵向排列并占满容器宽度，适合窄侧栏；disabled 的卡片保留位置但不可点击。',
          en: 'vertical stacks cards and fills the width, fitting narrow sidebars; disabled cards keep their slot but cannot be clicked.',
        },
        demo: () => <PromptsVerticalDemo />,
        code: `import { Icon, Prompts } from 'ew-solid-ui'

const items = [
  { key: 'outline', label: 'Write an outline', description: 'Structure first, content later', icon: <Icon name="edit" size="sm" /> },
  { key: 'polish', label: 'Polish the copy', description: 'Make the wording more concise', icon: <Icon name="spark" size="sm" /> },
  { key: 'review', label: 'Code review', description: 'Check for potential risks', icon: <Icon name="check" size="sm" />, disabled: true },
]

<div style={{ 'max-width': '280px' }}>
  <Prompts title="Sidebar scenario" vertical items={items} onItemClick={item => apply(item)} />
</div>`,
      },
      {
        title: { zh: '纯文字卡片', en: 'Text-only cards' },
        desc: {
          zh: '不传 icon / description 时只渲染标签文字；不传 wrap 时横向滚动，卡片由 Button 渲染，键盘可聚焦触发。',
          en: 'Without icon / description only the label renders; without wrap cards scroll horizontally and stay keyboard accessible.',
        },
        demo: () => <PromptsPlainDemo />,
        code: `import { Prompts } from 'ew-solid-ui'

const labels = ['Write an opening line', 'Explain a concept', 'List three suggestions', 'Make it more conversational', 'Generate test cases']

<Prompts
  items={labels.map((label, index) => ({
    key: 'p' + index,
    label,
    disabled: index === labels.length - 1,
  }))}
  onItemClick={item => apply(item)}
/>`,
      },
    ],
    props: [
      { name: 'items', type: 'PromptItem[]', desc: { zh: '{ key, label, description?, icon?, disabled? }', en: '{ key, label, description?, icon?, disabled? }' } },
      { name: 'title', type: 'JSX.Element | string', desc: { zh: '分组标题', en: 'Group title' } },
      { name: 'wrap', type: 'boolean', default: 'false', desc: { zh: '允许换行，默认横向滚动', en: 'Wrap items, otherwise horizontal scroll' } },
      { name: 'vertical', type: 'boolean', default: 'false', desc: { zh: '纵向排列', en: 'Vertical layout' } },
      { name: 'onItemClick', type: '(item: PromptItem) => void', desc: { zh: '点击回调', en: 'Click handler' } },
    ],
  },
  {
    id: 'suggestion',
    group: 'ai',
    name: { zh: 'Suggestion 快捷回复', en: 'Suggestion' },
    desc: {
      zh: '胶囊样式的快捷回复组，超出 maxVisible 的选项收进 Popover「更多」，选中后自动关闭浮层。',
      en: 'Pill-style quick replies; items beyond maxVisible collapse into a Popover that closes after selection.',
    },
    demo: () => <SuggestionDemo />,
    code: `import { Suggestion } from 'ew-solid-ui'

<Suggestion
  items={[
    { key: 'summary', label: 'Summarize this for me' },
    { key: 'translate', label: 'Translate to English' },
  ]}
  maxVisible={1}
  onSelect={item => setValue(item.label as string)}
/>`,
    demos: [
      {
        title: { zh: '溢出收进「更多」', en: 'Overflow into More' },
        desc: {
          zh: 'maxVisible 控制平铺条数，其余收进 Popover；选中任意一项后浮层自动关闭。',
          en: 'maxVisible caps inline items and the rest go into a Popover that closes after selection.',
        },
        demo: () => <SuggestionOverflowDemo />,
        code: `import { Suggestion } from 'ew-solid-ui'

<Suggestion
  items={[
    { key: 's1', label: 'Summarize' },
    { key: 's2', label: 'Polish the text' },
    { key: 's3', label: 'Translate to English' },
    { key: 's4', label: 'Make it more formal' },
    { key: 's5', label: 'List the key points' },
  ]}
  maxVisible={2}
  onSelect={item => setPicked(String(item.label))}
/>`,
      },
      {
        title: { zh: 'value 与禁用项', en: 'Value and disabled items' },
        desc: {
          zh: '传 value 时回传 value 而不是 label，可直接填入输入框；disabled 的项不可点击，wrap 允许换行。',
          en: 'value is emitted instead of label so it can fill the input; disabled items are not clickable and wrap allows line breaks.',
        },
        demo: () => <SuggestionValueDemo />,
        code: `import { Sender, Suggestion } from 'ew-solid-ui'
import { createSignal } from 'solid-js'

const [text, setText] = createSignal('')
const items = [
  { key: 'shorter', label: 'Shorter', value: 'Condense the answer to three sentences' },
  { key: 'formal', label: 'More formal', value: 'Please rewrite in a formal written tone', disabled: true },
  { key: 'example', label: 'Give an example', value: 'Please add a concrete example' },
]

<Suggestion wrap items={items} onSelect={item => setText(item.value ?? String(item.label))} />
<Sender value={text()} onChange={setText} placeholder="Pick a suggestion above to fill it in" />`,
      },
    ],
    props: [
      { name: 'items', type: 'SuggestionItem[]', desc: { zh: '{ key, label, value?, disabled? }', en: '{ key, label, value?, disabled? }' } },
      { name: 'maxVisible', type: 'number', desc: { zh: '平铺条数上限，超出收进「更多」', en: 'Max inline items; the rest go into More' } },
      { name: 'wrap', type: 'boolean', default: 'false', desc: { zh: '允许换行，默认横向滚动', en: 'Wrap items, otherwise horizontal scroll' } },
      { name: 'onSelect', type: '(item: SuggestionItem) => void', desc: { zh: '选中回调', en: 'Select handler' } },
    ],
  },
  {
    id: 'create-chat',
    group: 'ai',
    name: { zh: 'createChat 流式对话', en: 'createChat' },
    desc: {
      zh: '无 UI 的对话状态机：发送、流式追加、中止、重发与清空；配合 Sender + BubbleList 就是完整对话闭环。',
      en: 'Headless chat state machine: send, stream, abort, reload and clear; Sender + BubbleList complete the loop.',
    },
    demo: () => <ChatDemo />,
    code: `import { createChat } from 'ew-solid-ui/headless'

const chat = createChat({
  request: ({ messages, signal }) =>
    fetch('/api/chat', { method: 'POST', body: JSON.stringify({ messages }), signal })
      .then(res => res.body!.pipeThrough(new TextDecoderStream())),
})

<BubbleList items={items()} />
<Sender
  value={value()}
  onChange={setValue}
  loading={chat.sending()}
  onSubmit={text => chat.send(text)}
  onCancel={chat.abort}
/>`,
    demos: [
      {
        title: { zh: '状态机控制', en: 'State machine controls' },
        desc: {
          zh: 'sending 与 messages 是只读状态；send 会在末尾追加占位消息，abort 把生成中的消息置为 done，reload 重发最后一条用户消息。',
          en: 'sending and messages are read-only; send appends a placeholder, abort marks it done, reload resends the last user message.',
        },
        demo: () => <ChatStatusDemo />,
        code: `import { createChat } from 'ew-solid-ui/headless'

const chat = createChat({
  request: async ({ messages, signal }) => new ReadableStream<string>({
    async start(controller) {
      const last = messages[messages.length - 1]?.content ?? ''
      for (const char of 'Received: ' + last) {
        if (signal.aborted) break
        await new Promise(resolve => setTimeout(resolve, 30))
        controller.enqueue(char)
      }
      controller.close()
    },
  }),
})

<Button disabled={chat.sending()} onClick={() => void chat.send('Introduce createChat')}>Send</Button>
<Button disabled={!chat.sending()} onClick={chat.abort}>Abort</Button>
<Button disabled={chat.sending()} onClick={() => void chat.reload()}>Resend</Button>
<Button variant="ghost" onClick={chat.clear}>Clear</Button>

<p>sending = {String(chat.sending())}, messages = {chat.messages().length}</p>`,
      },
      {
        title: { zh: '异常与重试', en: 'Errors and retry' },
        desc: {
          zh: 'request 抛错时消息状态变为 error 并调用 onError（中止不触发）；reload 会移除旧回答后重新请求。',
          en: 'A thrown request marks the message error and calls onError (not on abort); reload drops the old reply and refetches.',
        },
        demo: () => <ChatErrorDemo />,
        code: `import { createChat } from 'ew-solid-ui/headless'
import { toast } from 'ew-solid-ui'

const chat = createChat({
  onError: error => toast.error('Request failed: ' + error.message),
  request: async ({ messages }) => {
    const question = messages[messages.length - 1]?.content ?? ''
    if (question.includes('error')) throw new Error('Simulated server error')
    return 'Received "' + question + '". This reply returns in one piece.'
  },
})

const items = createMemo(() =>
  chat.messages().map(message => ({
    key: message.id,
    role: message.role,
    content: message.status === 'error' ? 'Generation failed. Click "Retry" to send it again.' : message.content,
    loading: message.status === 'loading',
    variant: message.status === 'error' ? 'outlined' : undefined,
    footer: <Text type="secondary">status: {message.status}</Text>,
  })),
)

<BubbleList items={items()} />
<Button onClick={() => void chat.send('Trigger error')}>Trigger error</Button>
<Button onClick={() => void chat.reload()}>Retry</Button>`,
      },
    ],
    props: [
      { name: 'request', type: '(params: { messages, signal }) => Promise<string | ReadableStream<string>>', desc: { zh: '返回完整文本或流式分片', en: 'Return full text or a string stream' } },
      { name: 'initialMessages', type: 'ChatMessage[]', desc: { zh: '初始消息', en: 'Initial messages' } },
      { name: 'createId', type: '() => string', desc: { zh: '自定义消息 id', en: 'Custom message id' } },
      { name: 'onError', type: '(error: Error) => void', desc: { zh: '异常回调（中止不触发）', en: 'Error handler (not called on abort)' } },
      { name: 'messages / sending', type: 'Accessor<ChatMessage[]> / Accessor<boolean>', desc: { zh: '只读状态', en: 'Read-only state' } },
      { name: 'send', type: '(content: string) => Promise<void>', desc: { zh: '发送并等待回答完成', en: 'Send and await the reply' } },
      { name: 'abort', type: '() => void', desc: { zh: '中止当前生成', en: 'Abort current generation' } },
      { name: 'reload / clear / setMessages', type: 'Function', desc: { zh: '重发上一条、清空、替换消息', en: 'Reload, clear, replace messages' } },
    ],
  },
]
