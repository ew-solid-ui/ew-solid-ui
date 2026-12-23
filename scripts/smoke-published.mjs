#!/usr/bin/env node
/**
 * 发布后冒烟：临时目录安装 npm 上的真实产物，跑 tsc + vite build。
 * 覆盖主包、pro 包、文档框架与随主包发布的主题包。
 * Post-publish smoke: install the published packages in a temp dir, then run tsc + vite build.
 * Covers the root package, pro, the docs framework and the themes shipped with it.
 *
 * 用法 / Usage:
 *   node scripts/smoke-published.mjs          # 校验 npm 上的当前版本
 *   node scripts/smoke-published.mjs --local  # 打包工作区 dist 后校验（发布前自检，需先 pnpm build）
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const readPkg = path => JSON.parse(readFileSync(join(rootDir, path), 'utf8'))
const uiPkg = readPkg('package.json')
const proPkg = readPkg('packages/pro-components/package.json')
const pressPkg = readPkg('packages/ew-solid-press/package.json')
const minimalPkg = readPkg('packages/ew-solid-press-theme/minimal/package.json')
const skinsPkg = readPkg('packages/ew-solid-press-theme/skins/package.json')
const local = process.argv.includes('--local')
const workDir = mkdtempSync(join(tmpdir(), 'ew-ui-smoke-'))

const run = (command, args, cwd = workDir) =>
  execFileSync(command, args, { cwd, stdio: 'inherit' })

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

/**
 * npm 现在可能返回“正在处理，几分钟后才可用”，所以要轮询 registry 而不是查一次。
 * npm may answer "package is being processed"; poll the registry instead of failing fast.
 */
const waitForRegistry = async (name, version) => {
  const encoded = name.replace('/', '%2f')
  const url = `https://registry.npmjs.org/${encoded}`
  for (let attempt = 1; attempt <= 120; attempt += 1) {
    try {
      const response = await fetch(url, { headers: { 'cache-control': 'no-cache' } })
      if (response.ok) {
        const doc = await response.json()
        const manifest = doc.versions?.[version]
        // 刚发布的包可能先能查到版本号、manifest 却还不完整，npm 会报 `pkg@undefined`
        // A just-published version may exist before its manifest is complete, which makes npm report `pkg@undefined`
        if (manifest?.dist?.tarball) return
      }
    } catch {
      // 网络抖动继续重试 / retry on transient network errors
    }
    if (attempt === 120) {
      throw new Error(`${name}@${version} 在 npm 上不存在 / not found on npm after 10 minutes`)
    }
    if (attempt % 12 === 0) {
      console.log(`waiting for ${name}@${version} (${attempt * 5}s, npm may still be processing)`)
    }
    await sleep(5000)
  }
}

/** 打包工作区产物，返回 tarball 绝对路径 / pack a workspace package (pnpm rewrites workspace:*) */
const pack = (dir, pkg) => {
  run('pnpm', ['pack', '--pack-destination', workDir], dir)
  return join(workDir, `${pkg.name.replace('@', '').replace('/', '-')}-${pkg.version}.tgz`)
}

/**
 * 生态包的仓库版本可能停在尚未验证完的预发布号（例如单独发布的 pro 0.0.7-beta.1），
 * 预发布号不满足主包 peer 里的稳定区间，npm 会直接 ERESOLVE；稳定版发完冒烟时改用它已发布的 latest。
 * A companion may sit on an unfinished prerelease (such as pro 0.0.7-beta.1); prereleases never satisfy
 * the stable peer range of the root package, so npm fails with ERESOLVE. Smoke against its published
 * latest instead when validating a stable release.
 */
const stableCompanionVersion = async (name, version) => {
  if (!version.includes('-')) return version
  const response = await fetch(`https://registry.npmjs.org/${name.replace('/', '%2f')}`, {
    headers: { 'cache-control': 'no-cache' },
  })
  const latest = response.ok ? (await response.json())['dist-tags']?.latest : undefined
  if (!latest) fail(`${name} 的 latest 版本查不到 / cannot resolve the latest tag of ${name}`)
  console.log(`smoke: ${name}@${version} 是预发布，改用已发布的 ${latest}`)
  return latest
}

const fail = message => {
  throw new Error(message)
}

const readInstalled = file => readFileSync(join(workDir, 'node_modules', file), 'utf8')

let uiSpec
let proSpec
let pressSpec
let minimalSpec
let skinsSpec

try {
  if (local) {
    for (const dir of ['dist', 'packages/pro-components/dist', 'packages/ew-solid-press/dist']) {
      if (!existsSync(join(rootDir, dir))) {
        fail(`缺少 ${dir}，请先运行 pnpm build / run pnpm build first`)
      }
    }
    uiSpec = pack(rootDir, uiPkg)
    proSpec = pack(join(rootDir, 'packages/pro-components'), proPkg)
    pressSpec = pack(join(rootDir, 'packages/ew-solid-press'), pressPkg)
    minimalSpec = pack(join(rootDir, 'packages/ew-solid-press-theme/minimal'), minimalPkg)
    skinsSpec = pack(join(rootDir, 'packages/ew-solid-press-theme/skins'), skinsPkg)
  } else {
    await waitForRegistry(uiPkg.name, uiPkg.version)
    // 生态包若停在预发布号，冒烟改用其已发布的 latest，避免与主包的稳定 peer 区间冲突
    // Companions on a prerelease fall back to their published latest so the stable peer range still matches
    const proVersion = await stableCompanionVersion(proPkg.name, proPkg.version)
    const pressVersion = await stableCompanionVersion(pressPkg.name, pressPkg.version)
    const minimalVersion = await stableCompanionVersion(minimalPkg.name, minimalPkg.version)
    const skinsVersion = await stableCompanionVersion(skinsPkg.name, skinsPkg.version)
    await waitForRegistry(proPkg.name, proVersion)
    await waitForRegistry(pressPkg.name, pressVersion)
    await waitForRegistry(minimalPkg.name, minimalVersion)
    await waitForRegistry(skinsPkg.name, skinsVersion)
    uiSpec = `${uiPkg.name}@${uiPkg.version}`
    proSpec = `${proPkg.name}@${proVersion}`
    pressSpec = `${pressPkg.name}@${pressVersion}`
    minimalSpec = `${minimalPkg.name}@${minimalVersion}`
    skinsSpec = `${skinsPkg.name}@${skinsVersion}`
  }

  console.log(`smoke: ${uiSpec} + ${proSpec} + ${pressSpec} + ${minimalSpec} + ${skinsSpec}`)

  writeFileSync(
    join(workDir, 'package.json'),
    JSON.stringify({ name: 'ew-solid-ui-smoke', private: true, type: 'module' }, null, 2),
  )
  writeFileSync(
    join(workDir, 'tsconfig.json'),
    JSON.stringify(
      {
        compilerOptions: {
          target: 'ES2020',
          module: 'ESNext',
          moduleResolution: 'bundler',
          jsx: 'preserve',
          jsxImportSource: 'solid-js',
          lib: ['ES2020', 'DOM'],
          strict: true,
          noEmit: true,
          skipLibCheck: true,
        },
        include: ['src'],
      },
      null,
      2,
    ),
  )
  writeFileSync(
    join(workDir, 'index.html'),
    '<!doctype html><html><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>',
  )
  writeFileSync(
    join(workDir, 'vite.config.ts'),
    "import { fileURLToPath } from 'node:url'\nimport { defineConfig } from 'vite'\nimport solid from 'vite-plugin-solid'\n\nexport default defineConfig({\n  plugins: [solid()],\n  resolve: {\n    // 宿主站点的 ew-solid-press 插件会提供这个虚拟模块，冒烟里用空实现代替\n    alias: {\n      'virtual:ew-solid-press/demos': fileURLToPath(new URL('./src/virtual-demos.ts', import.meta.url)),\n    },\n  },\n})\n",
  )
  // 主题包引用框架的虚拟模块，宿主插件在真实站点里解析它；冒烟用一个空注册表替代
  mkdirSync(join(workDir, 'src'), { recursive: true })
  writeFileSync(
    join(workDir, 'src/virtual-demos.ts'),
    "export const loadDemoModule = (_name: string) => undefined\nexport const demoSource = (_name: string) => undefined\n",
  )
  // 主题包以源码发布，会引用框架的虚拟模块；宿主项目的 Vite 插件负责真正提供它，
  // 这里补一份最小声明，让 tsc 能校验主题包的导出。
  // Themes ship as source and reference the framework's virtual modules; declare them
  // here so tsc can typecheck the theme exports the way a host site would.
  writeFileSync(
    join(workDir, 'src/env.d.ts'),
    `declare module 'virtual:ew-solid-press/demos' {
  import type { Component } from 'solid-js'
  export const loadDemoModule: (name: string) => (() => Promise<{ default: Component }>) | undefined
  export const demoSource: (name: string) => string | undefined
}

interface ImportMeta {
  readonly env: Record<string, string | undefined>
}
`,
  )
  writeFileSync(
    join(workDir, 'src/main.tsx'),
    `import { createSignal } from 'solid-js'
import { render } from 'solid-js/web'
import { Button, ReadAloud } from 'ew-solid-ui'
import { useReadAloud, useImageCompress } from 'ew-solid-ui/headless'
import { ProDutyRoster } from 'ew-solid-pro'
import { Layout as MinimalLayout, NotFound as MinimalNotFound } from 'ew-solid-press-theme-minimal'
import { Layout as SkinsLayout, Home as SkinsHome } from 'ew-solid-press-theme-skins'
import 'ew-solid-ui/styles.css'
import 'ew-solid-pro/styles.css'
import 'ew-solid-press-theme-minimal/theme.css'
import 'ew-solid-press-theme-skins/theme.css'

const [text] = createSignal('发布冒烟 / release smoke')
const speech = useReadAloud({ text })
const compressor = useImageCompress()

function App() {
  return (
    <main>
      <Button onClick={() => speech.toggle()}>朗读</Button>
      <ReadAloud text={text} />
    </main>
  )
}

// 只验证导出存在，不构造具体 props
void ProDutyRoster
void compressor
// 主题契约：Layout 与 NotFound 必须能从主题包导出
void MinimalLayout
void MinimalNotFound
void SkinsLayout
void SkinsHome
render(() => <App />, document.getElementById('root')!)
`,
  )

  const installArgs = [
    'install',
    '--no-audit',
    '--no-fund',
    '--loglevel=error',
    // 刚发布的版本可能尚未完全同步，强制在线校验而不是复用旧 packument
    // A freshly published version may not be fully replicated; force online revalidation
    '--prefer-online',
    // 用独立缓存，避免 CI / 本地共用缓存导致权限或并发问题
    '--cache',
    join(workDir, '.npm-cache'),
    'solid-js@^1.9.5',
    'typescript@~5.7.2',
    'vite@^6.3.1',
    'vite-plugin-solid@^2.11.6',
    uiSpec,
    proSpec,
    pressSpec,
    minimalSpec,
    skinsSpec,
  ]

  // registry 同步延迟时 npm 会短暂报 ERESOLVE / pkg@undefined，清理后重试
  // A lagging registry can briefly produce ERESOLVE / pkg@undefined, so clean up and retry
  for (let attempt = 1; ; attempt += 1) {
    try {
      run('npm', installArgs)
      break
    } catch (error) {
      if (attempt >= 3) throw error
      console.log(`npm install failed (attempt ${attempt}/3), retrying after registry settles...`)
      rmSync(join(workDir, 'node_modules'), { recursive: true, force: true })
      rmSync(join(workDir, 'package-lock.json'), { force: true })
      await sleep(15000)
    }
  }

  // 入口与样式文件必须存在 / every public entry must ship
  const required = [
    'ew-solid-ui/dist/index.mjs',
    'ew-solid-ui/dist/index.d.ts',
    'ew-solid-ui/dist/headless.mjs',
    'ew-solid-ui/dist/headless.d.ts',
    'ew-solid-ui/dist/locale.mjs',
    'ew-solid-ui/dist/styles.css',
    'ew-solid-pro/dist/index.mjs',
    'ew-solid-pro/dist/pro.css',
    // 文档框架：入口、声明、内置主题与运行时源码（主题包从这里取组件契约）
    'ew-solid-press/dist/index.mjs',
    'ew-solid-press/dist/index.d.ts',
    'ew-solid-press/src/runtime/index.tsx',
    'ew-solid-press/src/theme-default/index.ts',
    'ew-solid-press/src/theme-default/styles.css',
    // 极简主题以源码发布，入口与样式都必须进包
    'ew-solid-press-theme-minimal/src/index.ts',
    'ew-solid-press-theme-minimal/src/styles.css',
    // 多配色主题：入口、样式与皮肤文件都要进包（types/ 供动态 CSS 导入的类型声明）
    'ew-solid-press-theme-skins/src/index.ts',
    'ew-solid-press-theme-skins/src/styles.css',
    'ew-solid-press-theme-skins/src/skins/aurora.css',
    'ew-solid-press-theme-skins/types/css.d.ts',
  ]
  for (const file of required) {
    if (!existsSync(join(workDir, 'node_modules', file))) fail(`产物缺少 ${file}`)
  }

  // 文案必须真的进包：0.0.7 就是漏了 pro.dutyRoster* / locale keys must be bundled
  const localeModule = await import(
    pathToFileURL(join(workDir, 'node_modules/ew-solid-ui/dist/locale.mjs')).href
  )
  for (const lang of ['zhCN', 'enUS']) {
    const messages = localeModule[lang]
    if (!messages?.readAloud) fail(`${lang} 缺少 readAloud 文案 / missing readAloud copy`)
    for (const key of ['dutyRosterSearch', 'dutyRosterPublishSuccess', 'dutyRosterShiftMorning']) {
      if (!messages?.pro?.[key]) fail(`${lang} 缺少 pro.${key} 文案 / missing pro.${key}`)
    }
  }
  if (!readInstalled('ew-solid-ui/dist/index.d.ts').includes('ReadAloud')) {
    fail('index.d.ts 缺少 ReadAloud')
  }
  const headlessTypes = readInstalled('ew-solid-ui/dist/headless.d.ts')
  for (const key of ['useReadAloud', 'useImageCompress']) {
    if (!headlessTypes.includes(key)) fail(`headless.d.ts 缺少 ${key}`)
  }

  run('npx', ['tsc', '--noEmit'])
  run('npx', ['vite', 'build'])
  console.log('smoke passed: 安装、类型、构建均通过 / install, types and build all passed')
} finally {
  rmSync(workDir, { recursive: true, force: true })
}