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

/** 读取现有 Storage，访问本身可能抛错（如 Node 的 --experimental-webstorage 未配文件） */
/** Read the existing Storage; the access itself may throw (Node's --experimental-webstorage) */
const readExisting = (name: string): unknown => {
  try {
    return (globalThis as Record<string, unknown>)[name]
  } catch {
    return undefined
  }
}

export const installSsrStorage = (): void => {
  for (const name of ['localStorage', 'sessionStorage'] as const) {
    if (typeof readExisting(name) !== 'undefined') continue
    try {
      Object.defineProperty(globalThis, name, {
        value: createMemoryStorage(),
        configurable: true,
        writable: true,
      })
    } catch {
      // 属性不可配置时放弃安装，渲染仍按「无存储」降级 / Give up when not configurable
    }
  }
}

let muted = false

/**
 * SSR 里没有 window，ew-responsive-store 会把「storage 不可用」当异常上报，然后回退到内存存储。
 * 这是预渲染的预期状态，逐页打出来会淹掉真实报错；这里只屏蔽这一条，其余日志照常输出。
 * 构建进程内一直生效，进程结束即消失。
 *
 * In SSR there is no window, so ew-responsive-store reports "storage unavailable" and falls back
 * to memory. That is expected while prerendering and would drown real errors; drop exactly that
 * line and keep the rest. It lasts for the build process only.
 */
export const muteSsrStorageNotice = (): void => {
  if (muted) return
  muted = true
  const originalError = console.error
  // 该库的日志形如 console.error('[rds error]: (unavailable)', Error(...))，只匹配前缀
  // The library logs console.error('[rds error]: (unavailable)', Error(...)), so match the prefix
  const ssrStorageNotice = /^\[rds error\]: \(unavailable\)/
  console.error = (...args: unknown[]) => {
    const first = args[0]
    if (typeof first === 'string' && ssrStorageNotice.test(first)) return
    originalError(...(args as Parameters<typeof console.error>))
  }
}

// dev 的 SSR 走 Vite 模块图，入口导入即生效；build 侧的预渲染由 ssr 插件提前调用一次
// Dev SSR runs inside Vite's module graph, so importing the entry is enough; the build-time
// prerender calls it earlier from the ssr plugin
installSsrStorage()

export {}