/**
 * SSG 期间的 Storage 兜底。
 *
 * 预渲染跑在 Node 里，没有 `localStorage` / `sessionStorage`；组件与 demo 只要在渲染期
 * 读一次（例如 ControlPanel 用它持久化面板状态）就会抛 `localStorage is not available`。
 * 这里装一份内存实现，API 与浏览器一致，进程结束即丢弃——只影响服务端这一份 HTML，
 * 客户端接管后仍用真实存储。
 *
 * Storage shim for SSG. Prerendering runs in Node where neither `localStorage` nor
 * `sessionStorage` exists; any component reading one during render (ControlPanel persisting its
 * panel state, for instance) throws. A memory-backed implementation with the same API keeps the
 * server render working and is discarded with the process, while the client keeps the real storage.
 */
const createMemoryStorage = (): Storage => {
  const entries = new Map<string, string>()

  return {
    get length() {
      return entries.size
    },
    clear: () => {
      entries.clear()
    },
    getItem: (key: string) => (entries.has(key) ? (entries.get(key) as string) : null),
    key: (index: number) => Array.from(entries.keys())[index] ?? null,
    removeItem: (key: string) => {
      entries.delete(key)
    },
    setItem: (key: string, value: string) => {
      entries.set(key, String(value))
    },
  }
}

export const installSsrStorage = (): void => {
  for (const name of ['localStorage', 'sessionStorage'] as const) {
    if (typeof (globalThis as Record<string, unknown>)[name] === 'undefined') {
      Object.defineProperty(globalThis, name, {
        value: createMemoryStorage(),
        configurable: true,
        writable: true,
      })
    }
  }
}

// dev 的 SSR 走 Vite 模块图，入口导入即生效；build 侧的预渲染由 ssr 插件提前调用一次
// Dev SSR runs inside Vite's module graph, so importing the entry is enough; the build-time
// prerender calls it earlier from the ssr plugin
installSsrStorage()

export {}