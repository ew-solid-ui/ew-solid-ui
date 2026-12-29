import * as solid from 'solid-js'
import { isServer } from 'solid-js/web'

/**
 * solid-js 没有把 sharedConfig 写进公开类型，这里只借用它的 context 标记：
 * 有 context 说明正在水合，此时新建的 DOM 会先去注册表里按 hydration key 找预渲染节点，
 * 找不到就退回模板（`Dynamic` 传字符串时没有模板可退，直接抛错）。
 * solid-js keeps sharedConfig out of its public types; only its context flag is borrowed here.
 * A truthy context means hydration is running, so freshly created DOM looks its data-hk up in
 * the registry and falls back to the template — a string Dynamic has no template and throws.
 */
const config = (solid as unknown as { sharedConfig?: { context?: unknown } }).sharedConfig

/**
 * 在不属于预渲染输出的位置新建 DOM 时调用：临时离开水合上下文，
 * 让节点按普通方式创建，既不查 hydration key，也不会打乱后面的节点。
 * 典型场景是按钮内容、浮层内容这种「服务端只输出静态标记、真实节点在客户端才建」的结构。
 * Call it wherever DOM is created outside the prerendered output: it leaves the hydration
 * context so the nodes are created normally without looking up hydration keys, which would
 * otherwise shift every node after them. Typical cases are button and popup content, where the
 * server emits static markup only and the real nodes are built on the client.
 */
export const withoutHydration = <T>(fn: () => T): T => {
  // 服务端必须保留 context，否则 ssr 元素拿不到 hydration key 会直接报错
  // The server must keep its context: removing it makes ssr elements fail with
  // "getNextContextId cannot be used under non-hydrating context".
  if (isServer || !config?.context) return fn()
  const context = config.context
  config.context = undefined
  try {
    return fn()
  } finally {
    config.context = context
  }
}