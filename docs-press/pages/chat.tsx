import { Show, createSignal, onMount } from 'solid-js'
import { ConfirmHost } from 'ew-solid-ui'
import { ChatApp } from '../../packages/cli/templates/chat/src/ChatApp'
import type { Lang } from '../../docs/types'

/**
 * 在线对话页：直接复用 CLI chat 模板的聊天应用源码，
 * 文档站与生成的项目只是宿主不同（Provider、挂载方式），对话能力完全一致。
 * 语言由内容包装层传入，页面里不调 useDocs()（SSG 阶段拿不到 provider）。
 *
 * 聊天应用启动时读 localStorage、起落盘定时器，服务端渲染既无意义、水合也必然对不上
 * （服务端首屏永远没有历史会话），所以只在挂载后渲染。
 * AI chat page: reuses the chat app from the CLI template, so the docs site and generated
 * projects only differ in the host (provider, mounting). The locale comes from the content
 * wrapper: this page must not call useDocs(), which has no provider during SSG.
 *
 * The chat app reads localStorage and starts persist timers on startup: rendering it on the
 * server is pointless and can never hydrate (the server never has saved sessions), so it is
 * mounted on the client only.
 */
export function ChatPage(props: { lang: Lang }) {
  const [ready, setReady] = createSignal(false)
  onMount(() => setReady(true))

  return (
    <div class="doc-chat">
      <Show when={ready()}>
        {/* 删除会话、清空历史都走 confirmDialog，宿主由本页随聊天一起挂载 / The host for confirmDialog */}
        <ConfirmHost />
        <ChatApp lang={props.lang} storageKey="ew-solid-ui-docs-chat" />
      </Show>
    </div>
  )
}