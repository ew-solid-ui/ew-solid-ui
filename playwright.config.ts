import { defineConfig, devices } from '@playwright/test'

/**
 * 组件库文档站的 E2E / 无障碍 / 视觉回归配置。
 * 只覆盖根包（ew-solid-ui）自身的组件文档页；ew-solid-press 的 E2E 在
 * packages/ew-solid-press/playwright.config.ts，两者互不影响。
 * `pnpm test`（vitest）保持独立，本配置不参与。
 */
const PORT = 4330
const BASE_URL = `http://localhost:${PORT}`

export default defineConfig({
  testDir: './e2e/components',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  expect: {
    toHaveScreenshot: { animations: 'disabled', maxDiffPixelRatio: 0.02 },
  },
  use: {
    ...devices['Desktop Chrome'],
    viewport: { width: 1280, height: 900 },
    baseURL: BASE_URL,
    trace: 'retain-on-failure',
  },
  webServer: {
    // 用构建产物而不是 docs:dev：dev server 首次发现新依赖（echarts / lottie / hls 等懒加载包）
    // 会强制整页刷新，跑到一半的用例状态会被清掉；产物预览没有 HMR，也顺带校验了真实输出。
    // Serve the production build instead of docs:dev: the dev server force-reloads the page when it
    // discovers a new dependency (echarts / lottie / hls are lazy-loaded), wiping state mid-test.
    command: `pnpm docs:build && pnpm exec vite preview --config docs/vite.config.ts --port ${PORT} --strictPort`,
    url: BASE_URL,
    // 端口被占用时直接报错，避免悄悄复用到带 HMR 的 dev server
    // Fail fast when the port is taken instead of silently reusing a dev server with HMR
    reuseExistingServer: false,
    timeout: 240_000,
  },
})