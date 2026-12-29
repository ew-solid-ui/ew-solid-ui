import { Show, batch, createEffect, createMemo, createSignal, onCleanup } from 'solid-js'
import {
  Avatar,
  BubbleList,
  Button,
  Conversations,
  Icon,
  InputField,
  Markdown,
  Modal,
  PasswordField,
  Prompts,
  Select,
  Sender,
  StatusBadge,
  Welcome,
  confirmDialog,
  toast,
  useTheme,
  type BubbleItem,
  type ConversationItem,
} from 'ew-solid-ui'
import { createChat } from 'ew-solid-ui/headless'
import { MODELS } from './config'
import { CHAT_TEXT, type ChatLang } from './i18n'
import { createChatRequest } from './request'
import {
  DEFAULT_SETTINGS,
  createSession,
  loadSessions,
  loadSettings,
  saveSessions,
  saveSettings,
  type ChatSession,
  type ChatSettings,
} from './storage'
import './chat.css'

export interface ChatAppProps {
  lang?: ChatLang
  /** 顶部标题，默认按语言取 */
  title?: string
  /** localStorage 前缀：文档站与独立项目各存一份，互不干扰 */
  storageKey?: string
}

const formatTime = (value: number) => new Date(value).toLocaleString()

/**
 * 在线对话应用：会话管理 + 流式回答 + Markdown 渲染。
 * 组件本身不关心模型来源，request 由 createChatRequest 提供；
 * 依赖宿主挂载 ThemeProvider / LocaleProvider / Toasts / ConfirmHost。
 */
export function ChatApp(props: ChatAppProps) {
  const lang = () => props.lang ?? 'zh'
  const text = () => CHAT_TEXT[lang()]
  const sessionKey = () => `${props.storageKey ?? 'ew-chat'}-sessions`
  const settingsKey = () => `${props.storageKey ?? 'ew-chat'}-settings`

  const [settings, setSettings] = createSignal<ChatSettings>(loadSettings(settingsKey()))
  const [sessions, setSessions] = createSignal<ChatSession[]>(loadSessions(sessionKey()))
  const [currentId, setCurrentId] = createSignal(sessions()[0]?.id ?? '')
  const [draft, setDraft] = createSignal('')
  const [sideOpen, setSideOpen] = createSignal(false)
  const [settingsOpen, setSettingsOpen] = createSignal(false)
  const [settingsDraft, setSettingsDraft] = createSignal<ChatSettings>(settings())
  const [renaming, setRenaming] = createSignal<ChatSession | null>(null)
  const [renameDraft, setRenameDraft] = createSignal('')

  const { theme, setTheme } = useTheme()

  const chat = createChat({
    request: createChatRequest({ getSettings: settings, lang }),
    onError: error => toast.error(`${text().errorMessage}${error.message}`),
  })

  // 首次渲染时没有历史会话就补一条空的，保证 currentId 始终有效
  if (!sessions().length) {
    const first = createSession()
    setSessions([first])
    setCurrentId(first.id)
  }
  chat.setMessages(sessions()[0]?.messages ?? [])

  const currentSession = createMemo(() => sessions().find(session => session.id === currentId()))

  const sessionTitle = (session: ChatSession | undefined) => {
    if (!session) return text().newChatTitle
    if (session.title) return session.title
    const first = session.messages.find(message => message.role === 'user')
    return first ? first.content.slice(0, 24) : text().newChatTitle
  }

  // 消息变化（含流式追加）时同步回当前会话
  createEffect(() => {
    const messages = chat.messages()
    const id = currentId()
    if (!id) return
    setSessions(list =>
      list.map(session => (session.id === id ? { ...session, messages } : session)),
    )
  })

  // 会话落盘：流式输出期间合并写入，避免每个字符都写一次 localStorage
  let persistTimer: number | undefined
  createEffect(() => {
    const list = sessions()
    window.clearTimeout(persistTimer)
    persistTimer = window.setTimeout(() => saveSessions(sessionKey(), list), 300)
  })
  // 卸载时先补一次同步写入：宿主重建实例（如文档站切换语言）会销毁本实例，
  // 丢弃待写快照就会丢掉刚显示的最新消息
  // Flush synchronously on unmount: when the host rebuilds the app (e.g. a docs site locale
  // switch) the pending snapshot must not be dropped, or the newest messages disappear
  onCleanup(() => {
    window.clearTimeout(persistTimer)
    saveSessions(sessionKey(), sessions())
  })

  const createNewSession = () => {
    chat.abort()
    const session = createSession()
    batch(() => {
      setSessions(list => [session, ...list])
      setCurrentId(session.id)
      chat.setMessages([])
    })
    setDraft('')
    setSideOpen(false)
  }

  const selectSession = (id: string) => {
    setSideOpen(false)
    if (id === currentId()) return
    const session = sessions().find(item => item.id === id)
    if (!session) return
    chat.abort()
    batch(() => {
      setCurrentId(id)
      chat.setMessages(session.messages)
    })
  }

  const removeSession = async (id: string) => {
    const ok = await confirmDialog({
      title: text().delete,
      message: text().confirmDelete,
      confirmText: text().confirm,
      cancelText: text().cancel,
      danger: true,
    })
    if (!ok) return
    chat.abort()
    const rest = sessions().filter(session => session.id !== id)
    if (!rest.length) {
      const session = createSession()
      batch(() => {
        setSessions([session])
        setCurrentId(session.id)
        chat.setMessages([])
      })
    } else if (id === currentId()) {
      batch(() => {
        setSessions(rest)
        setCurrentId(rest[0].id)
        chat.setMessages(rest[0].messages)
      })
    } else {
      setSessions(rest)
    }
    toast.success(text().deleteSuccess)
  }

  const clearHistory = async () => {
    const ok = await confirmDialog({
      title: text().clearHistory,
      message: text().confirmClear,
      confirmText: text().confirm,
      cancelText: text().cancel,
      danger: true,
    })
    if (!ok) return
    chat.abort()
    const session = createSession()
    batch(() => {
      setSessions([session])
      setCurrentId(session.id)
      chat.setMessages([])
    })
    toast.success(text().clearSuccess)
  }

  const openRename = (id: string) => {
    const session = sessions().find(item => item.id === id)
    if (!session) return
    setRenaming(session)
    setRenameDraft(sessionTitle(session))
  }

  const submitRename = () => {
    const session = renaming()
    if (!session) return
    const title = renameDraft().trim()
    setSessions(list =>
      list.map(item => (item.id === session.id ? { ...item, title: title || undefined } : item)),
    )
    setRenaming(null)
    toast.success(text().renameSuccess)
  }

  const submitDraft = (value: string) => {
    setDraft('')
    void chat.send(value)
  }

  const bubbleItems = createMemo<BubbleItem[]>(() =>
    chat.messages().map(message => ({
      key: message.id,
      role: message.role === 'user' ? 'user' : 'assistant',
      content:
        message.status === 'error' && !message.content
          ? text().errorMessage.trim()
          : message.content,
      loading: message.status === 'loading',
      copyable: message.role === 'assistant' && Boolean(message.content),
      contentRender:
        message.role === 'assistant'
          ? (value: string) => <Markdown content={value} breaks />
          : undefined,
    })),
  )

  const conversationItems = createMemo<ConversationItem[]>(() =>
    sessions().map(session => ({ key: session.id, label: sessionTitle(session) })),
  )

  const exportChat = () => {
    const list = chat.messages().filter(message => message.content.trim())
    if (!list.length) {
      toast.info(text().exportEmpty)
      return
    }
    const title = sessionTitle(currentSession())
    const lines = [`# ${title}`, '', `> ${formatTime(Date.now())}`, '']
    for (const message of list) {
      lines.push(
        `## ${message.role === 'user' ? text().me : text().assistant}`,
        '',
        message.content.trim(),
        '',
      )
    }
    const url = URL.createObjectURL(
      new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' }),
    )
    const link = document.createElement('a')
    link.href = url
    link.download = `${title}.md`
    link.click()
    URL.revokeObjectURL(url)
  }

  const openSettings = () => {
    setSettingsDraft(settings())
    setSettingsOpen(true)
  }

  const patchSettings = (patch: Partial<ChatSettings>) =>
    setSettingsDraft(prev => ({ ...prev, ...patch }))

  const modelOptions = createMemo(() => {
    const list = MODELS.map(model => ({ value: model.id, label: model.label }))
    const current = settingsDraft().model
    // 历史设置里存的自定义模型也保留在下拉中，避免选中项丢失
    return MODELS.some(model => model.id === current)
      ? list
      : [...list, { value: current, label: current }]
  })

  const modelDesc = (value: string) => MODELS.find(model => model.id === value)?.desc

  const modelLabel = () =>
    MODELS.find(model => model.id === settings().model)?.label ?? settings().model

  const submitSettings = () => {
    const value = settingsDraft()
    const next: ChatSettings = {
      apiKey: value.apiKey.trim(),
      model: value.model.trim() || DEFAULT_SETTINGS.model,
      baseUrl: value.baseUrl.trim() || DEFAULT_SETTINGS.baseUrl,
    }
    setSettings(next)
    saveSettings(settingsKey(), next)
    setSettingsOpen(false)
    toast.success(text().saveSuccess)
  }

  return (
    <div class="ew-chat-app">
      <aside class="ew-chat__side" classList={{ 'is-open': sideOpen() }}>
        <div class="ew-chat__side-head">
          <Button variant="primary" block onClick={createNewSession}>
            <Icon name="plus" size="sm" />
            {text().newChat}
          </Button>
        </div>
        <p class="ew-chat__side-title">{text().history}</p>
        <div class="ew-chat__sessions">
          <Conversations
            items={conversationItems()}
            activeKey={currentId()}
            onActiveChange={selectSession}
            menu={item => [
              { key: 'rename', label: text().rename, onClick: () => openRename(item.key) },
              {
                key: 'delete',
                label: text().delete,
                danger: true,
                onClick: () => void removeSession(item.key),
              },
            ]}
          />
        </div>
        <div class="ew-chat__side-foot">
          <Button variant="ghost" size="sm" block onClick={() => void clearHistory()}>
            <Icon name="trash" size="sm" />
            {text().clearHistory}
          </Button>
        </div>
      </aside>

      <Show when={sideOpen()}>
        <div class="ew-chat__mask" onClick={() => setSideOpen(false)} />
      </Show>

      <section class="ew-chat__main">
        <header class="ew-chat__top">
          <Button
            variant="ghost"
            size="sm"
            class="ew-chat__nav"
            aria-label={text().history}
            onClick={() => setSideOpen(value => !value)}
          >
            <Icon name="menu" size="sm" />
          </Button>
          <div class="ew-chat__brand">
            <span class="ew-chat__logo">
              <Icon name="spark" size={18} />
            </span>
            <div class="ew-chat__brand-text">
              <p class="ew-chat__title">{props.title ?? text().title}</p>
              <p class="ew-chat__subtitle">{sessionTitle(currentSession())}</p>
            </div>
          </div>
          <StatusBadge
            label={settings().apiKey ? text().connected : text().demo}
            tone={settings().apiKey ? 'success' : 'muted'}
          />
          <div class="ew-chat__actions">
            <Button
              variant="ghost"
              size="sm"
              title={text().export}
              aria-label={text().export}
              onClick={exportChat}
            >
              <Icon name="download" size="sm" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              title={text().theme}
              aria-label={text().theme}
              onClick={() => setTheme(theme().dark ? 'classic' : 'ink')}
            >
              <Icon name={theme().dark ? 'sun' : 'moon'} size="sm" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              title={text().settings}
              aria-label={text().settings}
              onClick={openSettings}
            >
              <Icon name="key" size="sm" />
            </Button>
          </div>
        </header>

        <Show
          when={chat.messages().length}
          fallback={
            <div class="ew-chat__welcome">
              <Welcome
                title={text().welcomeTitle}
                description={text().welcomeDesc}
                extra={
                  <Prompts
                    items={text().prompts.map(prompt => ({
                      key: prompt.key,
                      label: prompt.label,
                      description: prompt.key,
                    }))}
                    wrap
                    onItemClick={item => setDraft(item.key)}
                  />
                }
              />
            </div>
          }
        >
          <BubbleList class="ew-chat__list" items={bubbleItems()} roles={{
            user: {
              placement: 'end',
              shape: 'round',
              avatar: <Avatar text={text().me} size="sm" />,
            },
            assistant: {
              placement: 'start',
              variant: 'outlined',
              avatar: <Avatar text="AI" size="sm" />,
            },
          }} />
        </Show>

        <div class="ew-chat__composer">
          <Sender
            value={draft()}
            onChange={setDraft}
            onSubmit={submitDraft}
            onCancel={() => chat.abort()}
            loading={chat.sending()}
            placeholder={text().placeholder}
            autoSize={{ minRows: 2, maxRows: 8 }}
            prefix={
              <Show when={chat.messages().length}>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={chat.sending()}
                  onClick={() => void chat.reload()}
                >
                  <Icon name="refresh" size="sm" />
                  {text().regenerate}
                </Button>
              </Show>
            }
          />
          <p class="ew-chat__disclaimer">
            {text().disclaimer} · {modelLabel()}
          </p>
        </div>
      </section>

      <Modal
        open={settingsOpen()}
        title={text().settingsTitle}
        onClose={() => setSettingsOpen(false)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setSettingsOpen(false)}>
              {text().cancel}
            </Button>
            <Button variant="primary" onClick={submitSettings}>
              {text().save}
            </Button>
          </>
        }
      >
        <div class="ew-chat__form">
          <PasswordField
            full
            label={text().apiKey}
            hint={text().apiKeyHint}
            placeholder="sk-or-v1-..."
            value={settingsDraft().apiKey}
            onInput={value => patchSettings({ apiKey: value })}
          />
          <div class="ew-chat__field">
            <span class="ew-chat__field-label">{text().model}</span>
            <Select
              full
              value={settingsDraft().model}
              options={modelOptions()}
              onSelect={value => patchSettings({ model: value })}
              renderLabel={option => (
                <span class="ew-chat__model">
                  <span>{option.label}</span>
                  <Show when={modelDesc(option.value)}>
                    <span class="ew-chat__model-desc">{modelDesc(option.value)}</span>
                  </Show>
                </span>
              )}
            />
            <p class="ew-chat__field-hint">{text().modelHint}</p>
          </div>
          <InputField
            full
            label={text().baseUrl}
            placeholder={DEFAULT_SETTINGS.baseUrl}
            value={settingsDraft().baseUrl}
            onInput={value => patchSettings({ baseUrl: value })}
          />
        </div>
      </Modal>

      <Modal
        open={Boolean(renaming())}
        title={text().renameTitle}
        onClose={() => setRenaming(null)}
        footer={
          <>
            <Button variant="ghost" onClick={() => setRenaming(null)}>
              {text().cancel}
            </Button>
            <Button variant="primary" onClick={submitRename}>
              {text().save}
            </Button>
          </>
        }
      >
        <InputField
          full
          placeholder={text().newChatTitle}
          value={renameDraft()}
          onInput={setRenameDraft}
          onKeyDown={event => {
            if (event.key === 'Enter') submitRename()
          }}
        />
      </Modal>
    </div>
  )
}