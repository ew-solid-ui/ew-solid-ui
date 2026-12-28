// 必须第一个导入：为 Node 里的渲染补上 localStorage / sessionStorage
// Must stay the first import: it installs localStorage / sessionStorage for the Node render
import './ssr-storage'
import { generateHydrationScript, renderToString } from 'solid-js/web'
import config from 'virtual:ew-solid-press/config'
import routes from 'virtual:ew-solid-press/routes'
import * as theme from 'virtual:ew-solid-press/theme'
// 与服务端渲染共享同一份运行时与主题 context
// Share the same runtime and theme context with the SSR render
import { App, matchRoute, type DocsPageModule, type PageMetaData } from 'ew-solid-press/runtime'

const escapeHtml = (input: string): string =>
  input.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** SSG 入口：按路径解析路由与内容模块，返回渲染结果、head 与 hydration 脚本 */
export const render = async (
  path: string,
): Promise<{ app: string; head: string; hydration: string }> => {
  const route = matchRoute(routes, path) ?? null
  const mod = route?.load ? ((await route.load()) as DocsPageModule) : null
  let captured: PageMetaData = { title: config.title, description: config.description }
  const app = renderToString(() => (
    <App
      config={config}
      routes={routes}
      theme={theme}
      initial={{ route, mod, path }}
      onPageMeta={meta => {
        captured = meta
      }}
    />
  ))
  const head = [
    `<title>${escapeHtml(captured.title)}</title>`,
    captured.description
      ? `<meta name="description" content="${escapeHtml(captured.description)}">`
      : '',
  ]
    .filter(Boolean)
    .join('\n    ')
  return { app, head, hydration: generateHydrationScript() }
}