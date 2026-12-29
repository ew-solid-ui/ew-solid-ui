import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'
import type { Plugin } from 'vite'
import solid from 'vite-plugin-solid'

/**
 * press 的 virtual:ew-solid-press/* 由构建插件生成，单元测试里没有那层插件，
 * 引到运行时（如主题包的 DocPage）时需要给个空实现，否则解析直接失败。
 * The press virtual modules are produced by its build plugin; unit tests that reach the
 * runtime (theme DocPage, for example) need an empty stand-in instead of a resolve error.
 */
const pressVirtualStub = (): Plugin => {
  const prefix = '\0virtual:ew-solid-press/'
  return {
    name: 'ew-solid-press-virtual-stub',
    resolveId(id) {
      return id.startsWith('virtual:ew-solid-press/') ? prefix + id.slice('virtual:ew-solid-press/'.length) : null
    },
    load(id) {
      if (!id.startsWith(prefix)) return null
      // loadDemoModule 的契约是同步返回 loader 或 undefined，调用方会直接执行返回值
      // loadDemoModule synchronously returns a loader or undefined; callers invoke the result
      return 'export const demoSource = () => undefined\n'
        + 'export const demoHighlighted = () => undefined\n'
        + 'export const loadDemoModule = () => undefined\n'
        + 'export default {}'
    },
  }
}

export default defineConfig({
  plugins: [solid(), pressVirtualStub()],
  resolve: {
    alias: {
      // 子路径要排在包名前面，否则 'ew-solid-ui' 会把 'ew-solid-ui/headless' 一起吃掉
      // Subpath aliases must come before the package name, otherwise 'ew-solid-ui' swallows
      // 'ew-solid-ui/headless' too
      'ew-solid-ui/headless': fileURLToPath(new URL('./src/headless/index.ts', import.meta.url)),
      'ew-solid-ui': fileURLToPath(new URL('./src/index.ts', import.meta.url)),
      'ew-solid-pro': fileURLToPath(new URL('./packages/pro-components/src/index.ts', import.meta.url)),
    },
  },
  test: {
    environment: 'happy-dom',
    globals: true,
    include: [
      'src/**/*.test.{ts,tsx}',
      'packages/*/src/**/*.{test,spec}.{ts,tsx}',
      'packages/*/*/src/**/*.{test,spec}.{ts,tsx}',
      // CLI 模板的用例放在 templates 之外，避免被复制进生成的项目
      // CLI template tests live outside templates so they are not copied into generated projects
      'packages/cli/tests/**/*.{test,spec}.{ts,tsx}',
      // 文档站的页面工具函数（资源地址拼装等）也在这里覆盖
      // Docs site page helpers (asset URL joining, for example) are covered here too
      'docs-press/**/*.{test,spec}.{ts,tsx}',
    ],
    setupFiles: ['./vitest.setup.ts'],
  },
})
