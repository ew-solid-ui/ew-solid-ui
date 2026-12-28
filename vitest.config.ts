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
      return 'export const demoSource = () => undefined\n'
        + 'export const demoHighlighted = () => undefined\n'
        + 'export const loadDemoModule = async () => ({})\n'
        + 'export default {}'
    },
  }
}

export default defineConfig({
  plugins: [solid(), pressVirtualStub()],
  resolve: {
    alias: {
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
    ],
    setupFiles: ['./vitest.setup.ts'],
  },
})
