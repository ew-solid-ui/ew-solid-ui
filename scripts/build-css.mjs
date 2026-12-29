import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const srcDir = path.join(root, 'src')
const distDir = path.join(root, 'dist')

/** 组件源码里引用到的兄弟组件，用来决定样式层叠顺序 / Sibling imports that drive the cascade order */
async function readComponentDeps(name, discovered) {
  const dir = path.join(srcDir, 'components', name)
  const deps = new Set()
  for (const file of await readdir(dir)) {
    if (!/\.(ts|tsx)$/.test(file) || /\.test\.(ts|tsx)$/.test(file)) continue
    const code = await readFile(path.join(dir, file), 'utf8')
    // 只认指向其它组件目录的相对引用 / Only sibling component imports count
    for (const match of code.matchAll(/from\s+['"]\.\.\/([a-zA-Z0-9_-]+)/g)) {
      const dep = match[1]
      if (dep !== name && discovered.includes(dep)) deps.add(dep)
    }
  }

  // 样式里改写了别的组件的类名（如 back-top 调 float-button）时，被改写的那个必须在前
  // When a stylesheet restyles another component's class, that component has to come first
  const css = await readFile(path.join(dir, `${name}.css`), 'utf8')
  for (const match of css.matchAll(/\.ew-([a-z0-9-]+)/g)) {
    const dep = match[1]
    if (dep !== name && discovered.includes(dep)) deps.add(dep)
  }
  return [...deps]
}

/**
 * 扫描 src/components 得到实际存在的组件样式，并按源码里的引用关系拓扑排序：
 * 被依赖的组件（Button、Icon 这类基础件）先输出，同层按字母序，新增组件自动纳入。
 * Discovers component styles and orders them by the imports found in the sources: base
 * components first, alphabetical within a level, so a new component is picked up automatically.
 */
async function collectComponentNames() {
  const componentsDir = path.join(srcDir, 'components')
  const discovered = (await readdir(componentsDir, { withFileTypes: true }))
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name)
    .filter(name => existsSync(path.join(componentsDir, name, `${name}.css`)))
    .sort()

  const deps = new Map()
  for (const name of discovered) deps.set(name, await readComponentDeps(name, discovered))

  const emitted = new Set()
  const remaining = new Set(discovered)
  const order = []
  while (remaining.size) {
    const ready = [...remaining]
      .filter(name => deps.get(name).every(dep => emitted.has(dep)))
      .sort()
    if (!ready.length) {
      // 循环引用时按字母序补齐，保证不丢组件 / Cycles fall back to alphabetical order
      const rest = [...remaining].sort()
      console.log(`[build-css] 组件引用存在环，按字母序补齐：${rest.join(', ')}`)
      order.push(...rest)
      break
    }
    for (const name of ready) {
      emitted.add(name)
      remaining.delete(name)
      order.push(name)
    }
  }

  return { order, deps }
}

const tokenFiles = ['tokens.css', 'themes.css']

/** ew-color-picker 的 vendor 样式：一个文件可服务多个组件（color-picker 需要按钮基础样式） */
const vendorFiles = [
  { file: 'vendor/ew-color-picker.css', components: ['color-picker'] },
  { file: 'vendor/ew-color-picker-input.css', components: ['field', 'color-picker'] },
  { file: 'vendor/ew-color-picker-button.css', components: ['button', 'color-picker'] },
  { file: 'vendor/ew-color-picker-checkbox.css', components: ['checkbox'] },
  { file: 'vendor/ew-color-picker-select.css', components: ['select'] },
  // Select 的长文本提示默认开启，内置 tooltip 的样式必须一起进按需包
  // Select enables the long-text tooltip by default, so the built-in tooltip styles must ship with it
  { file: 'vendor/ew-color-picker-tooltip.css', components: ['tooltip', 'select'] },
  { file: 'vendor/ew-color-picker-input-number.css', components: ['number-input'] },
  // 主题切换器 UI 由 useThemeSwitcher 挂载，不绑定具体组件；只进全量与 styles/vendor 独立入口
  // The vendor theme switcher UI is mounted by useThemeSwitcher, not a component; bundled globally only
  { file: 'vendor/ew-color-picker-theme.css', components: [] },
  { file: 'vendor/ew-message.css', components: ['toast'] },
  { file: 'vendor/ew-video-player.css', components: ['video-player'] },
  { file: 'vendor/ew-audio-player.css', components: ['audio-player'] },
  { file: 'vendor/ew-viewer.css', components: ['image'] },
  { file: 'vendor/ew-auto-image.css', components: ['auto-image'] },
]

/** vendor 变量桥接，必须排在 vendor 之后、组件样式之前 */
const vendorTokens = 'vendor/ew-color-picker-tokens.css'

const read = (relativePath) => readFile(path.join(srcDir, relativePath), 'utf8')

/** 去掉 @import 声明，合并产物里不需要再引入其它文件 */
const stripImports = (css) => css.replace(/^@import\s+[^;]+;\s*$/gm, '')

async function build() {
  await mkdir(distDir, { recursive: true })
  const { order: componentNames, deps: componentDeps } = await collectComponentNames()

  /* 1. dist/styles.css —— 合并后的完整样式 */
  const chunks = [
    '/* ==========================================================================' +
      '\n * ew-solid-ui · bundled styles' +
      '\n * 由 scripts/build-css.mjs 自动生成，请勿直接修改' +
      '\n * ========================================================================== */\n',
  ]

  for (const file of tokenFiles) {
    const css = await read(`styles/${file}`)
    chunks.push(`\n/* ---------- styles/${file} ---------- */\n${stripImports(css)}`)
  }

  const vendorCssMap = new Map()
  for (const vendor of vendorFiles) {
    const css = await read(`styles/${vendor.file}`)
    for (const component of vendor.components) {
      vendorCssMap.set(component, `${vendorCssMap.get(component) ?? ''}${css}`)
    }
    chunks.push(`\n/* ---------- styles/${vendor.file} ---------- */\n${css}`)
  }

  const tokensCss = await read(`styles/${vendorTokens}`)
  chunks.push(`\n/* ---------- styles/${vendorTokens} ---------- */\n${tokensCss}`)

  for (const name of componentNames) {
    const css = await read(`components/${name}/${name}.css`)
    chunks.push(`\n/* ---------- components/${name}/${name}.css ---------- */\n${stripImports(css)}`)
  }

  /* 琉璃主题玻璃层：全量样式内置，另出 dist/styles/glass.css 供 core + 按需方案单独引入
   * Glass layer: bundled into the full stylesheet and also emitted standalone for core + on-demand users */
  const glassCss = await read('styles/glass.css')
  chunks.push(`\n/* ---------- styles/glass.css ---------- */\n${stripImports(glassCss)}`)

  await writeFile(path.join(distDir, 'styles.css'), chunks.join('\n'))

  /* 2. dist/styles/*.css —— 可单独引入的令牌 / 主题 / reset / vendor 样式 */
  await mkdir(path.join(distDir, 'styles', 'vendor'), { recursive: true })
  for (const file of [...tokenFiles, 'reset.css']) {
    const css = await read(`styles/${file}`)
    await writeFile(path.join(distDir, 'styles', file), stripImports(css))
  }
  await writeFile(path.join(distDir, 'styles', 'glass.css'), stripImports(glassCss))
  for (const vendor of vendorFiles) {
    const css = await read(`styles/${vendor.file}`)
    await writeFile(path.join(distDir, 'styles', vendor.file), css)
  }
  await writeFile(path.join(distDir, 'styles', vendorTokens), tokensCss)

  /* core.css：reset + 令牌 + 主题 + vendor 变量桥接，搭配 components/*.css 按需引入。
     vendor 桥接（--ewcp-* → --ew-*）必须进 core：按需文件里只有带 vendor 样式的组件才会内联它，
     switch / tabs 这类只用到 vendor 类名、没有独立 vendor 文件的组件拿不到；
     漏了它，按需组合就是「规则在、变量空」，表现成样式只生效一半。
     The vendor variable bridge must ship in core: only per-component files that inline vendor
     styles carry it, so components such as switch / tabs would be left with empty variables. */
  const coreChunks = [
    '/* ==========================================================================' +
      '\n * ew-solid-ui · core styles' +
      '\n * 由 scripts/build-css.mjs 自动生成，请勿直接修改' +
      '\n * ========================================================================== */\n',
  ]
  for (const file of ['reset.css', ...tokenFiles]) {
    const css = await read(`styles/${file}`)
    coreChunks.push(`\n/* ---------- styles/${file} ---------- */\n${stripImports(css)}`)
  }
  coreChunks.push(`\n/* ---------- styles/${vendorTokens} ---------- */\n${tokensCss}`)
  await writeFile(path.join(distDir, 'styles', 'core.css'), coreChunks.join('\n'))

  /* 3. dist/components/*.css —— 按需引入单个组件样式（color-picker / tooltip / number-input 内联各自的 vendor 样式，保持自包含） */
  await mkdir(path.join(distDir, 'components'), { recursive: true })
  for (const name of componentNames) {
    const css = await read(`components/${name}/${name}.css`)
    const vendorCss = vendorCssMap.get(name)
    // 顶部 @import 依赖组件，按需只引一个文件也能拿到 button / icon 这类基础样式
    // Dependency @imports on top so a single file also brings in base components
    const depImports = componentDeps
      .get(name)
      .map(dep => `@import './${dep}.css';`)
      .join('\n')
    const body = vendorCss ? `${vendorCss}\n\n${tokensCss}\n\n${stripImports(css)}` : stripImports(css)
    const content = depImports ? `${depImports}\n\n${body}` : body
    await writeFile(path.join(distDir, 'components', `${name}.css`), content)
  }

  console.log(
    `[build-css] dist/styles.css + dist/styles/core.css + dist/styles/*.css + dist/components/*.css（${componentNames.length} 个组件）`,
  )
}

build().catch(error => {
  console.error('[build-css] 失败：', error)
  process.exit(1)
})
