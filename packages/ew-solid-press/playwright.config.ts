import { defineConfig, devices } from '@playwright/test'

/**
 * ew-solid-press 的 E2E / 视觉回归配置。
 * 三套主题的 dev server 共用同一个 Vite 预构建缓存，同时启动会互相把对方的
 * 依赖指纹判成过期（页面拿到 504 Outdated Optimize Dep），所以按主题串行启动，
 * 由 package.json 的 test:e2e 脚本依次跑 default / skins / theme，最后跑 preview。
 * preview 会先 build 再静态服务 dist，因为只有构建产物里才有预渲染 HTML，水合用例必须跑它。
 * 视觉快照只跑默认主题，基线按平台区分，建议在本机或 CI 固定镜像里更新。
 * 需要 Node.js ^20.19.0 || >=22.12.0（CLI 会校验）。
 */
const THEMES = {
  default: { port: 4318, base: '/', config: '', projects: ['default-mobile', 'default-desktop'] },
  skins: {
    port: 4319,
    // skins 预览站挂在子路径下
    base: '/ew-solid-ui/ew-solid-press/themes/skins/',
    config: 'ew-solid-press.config.skins.ts',
    projects: ['skins-mobile'],
  },
  theme: {
    port: 4320,
    base: '/',
    config: 'ew-solid-press.config.theme.ts',
    projects: ['theme-mobile', 'theme-desktop'],
  },
  // 水合回归只能跑构建产物：dev 返回的是客户端外壳，看不到预渲染 HTML
  // Hydration tests need the build output: dev only serves a client shell
  preview: { port: 4321, base: '/', config: '', projects: ['preview-desktop'] },
} as const

type ThemeName = keyof typeof THEMES
const themeName = (process.env.EW_E2E_THEME ?? 'default') as ThemeName
const theme = THEMES[themeName] ?? THEMES.default
const isPreview = themeName === 'preview'

const mobile = { viewport: { width: 375, height: 667 } }
const desktop = { viewport: { width: 1280, height: 800 } }

const projects = [
  {
    name: 'default-mobile',
    testMatch: ['**/mobile-nav.spec.ts', '**/visual-mobile.spec.ts'],
    use: { ...devices['Desktop Chrome'], ...mobile, baseURL: `http://localhost:${THEMES.default.port}` },
  },
  {
    name: 'default-desktop',
    testMatch: ['**/desktop-nav.spec.ts', '**/visual-desktop.spec.ts'],
    use: { ...devices['Desktop Chrome'], ...desktop, baseURL: `http://localhost:${THEMES.default.port}` },
  },
  {
    name: 'skins-mobile',
    testMatch: '**/mobile-nav.spec.ts',
    use: {
      ...devices['Desktop Chrome'],
      ...mobile,
      baseURL: `http://localhost:${THEMES.skins.port}${THEMES.skins.base}`,
    },
  },
  {
    name: 'theme-mobile',
    testMatch: ['**/mobile-nav.spec.ts', '**/theme-mobile-layout.spec.ts'],
    use: { ...devices['Desktop Chrome'], ...mobile, baseURL: `http://localhost:${THEMES.theme.port}` },
  },
  {
    // ew-solid-ui 主题的桌面布局 / 视觉回归：布局断言依赖三栏骨架，移动端看另一组用例
    // Desktop layout and visual regression for the ew-solid-ui theme
    name: 'theme-desktop',
    testMatch: ['**/theme-layout.spec.ts', '**/theme-visual.spec.ts'],
    use: { ...devices['Desktop Chrome'], ...desktop, baseURL: `http://localhost:${THEMES.theme.port}` },
  },
  {
    name: 'preview-desktop',
    testMatch: ['**/hydration.spec.ts'],
    use: { ...devices['Desktop Chrome'], ...desktop, baseURL: `http://localhost:${THEMES.preview.port}` },
  },
]

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  expect: {
    toHaveScreenshot: { animations: 'disabled', maxDiffPixelRatio: 0.02 },
  },
  use: {
    ...devices['Desktop Chrome'],
    trace: 'retain-on-failure',
  },
  projects: projects.filter(project => (theme.projects as readonly string[]).includes(project.name)),
  webServer: isPreview
    ? {
        // 先构建再静态服务 dist：只有构建产物里才有预渲染 HTML
        // Build first, then serve dist statically: only the build output has prerendered HTML
        command: [
          'node',
          'bin/ew-solid-press.mjs',
          'build',
          '--root',
          'fixtures/basic',
          '&&',
          'node',
          'bin/ew-solid-press.mjs',
          'preview',
          '--root',
          'fixtures/basic',
          '--port',
          String(theme.port),
        ].join(' '),
        port: theme.port,
        // 不复用已有服务：复用会拿上一次的 dist 跑，改过的组件测不出效果
        // Never reuse: a stale server would serve the previous dist and hide the change
        reuseExistingServer: false,
        timeout: 180_000,
      }
    : {
        command: [
          'node',
          'bin/ew-solid-press.mjs',
          'dev',
          '--root',
          'fixtures/basic',
          ...(theme.config ? ['--config', theme.config] : []),
          '--port',
          String(theme.port),
        ].join(' '),
        // 用 port 探活：dev 插件只对浏览器的导航请求返回 HTML，HTTP 探针会拿到 404
        port: theme.port,
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
      },
})