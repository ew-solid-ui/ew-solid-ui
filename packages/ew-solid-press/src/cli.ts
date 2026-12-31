import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { basename, join, resolve } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { loadDocsConfig } from './config/load'
import { buildSite, devSite, previewSite } from './plugin/ssr'

interface CliOptions {
  root: string
  config?: string
  port?: number
  theme?: string
  force?: boolean
}

const THEMES = {
  default: {
    label: 'default — 内置主题，零依赖',
    deps: {},
  },
  'ew-solid-ui': {
    label: 'ew-solid-ui — 推荐，复用 ew-solid-ui 组件与设计令牌',
    deps: {
      'ew-solid-press-theme-ew-solid-ui': '^0.0.6',
      'ew-solid-ui': '^0.0.10',
    },
  },
} as const

type ThemeKey = keyof typeof THEMES

const normalizeTheme = (value?: string): ThemeKey | undefined => {
  if (!value) return undefined
  if (value === 'default' || value === 'ew-solid-ui') return value
  if (value === 'ew-solid-press-theme-ew-solid-ui') return 'ew-solid-ui'
  throw new Error(`未知主题：${value}（可用：default / ew-solid-ui）`)
}

const parseArgs = (argv: string[]): { command: string; options: CliOptions } => {
  const [command = 'dev', ...rest] = argv
  const options: CliOptions = { root: process.cwd() }
  const positional: string[] = []
  for (let index = 0; index < rest.length; index++) {
    const arg = rest[index]
    if (arg === '--root' || arg === '-r') options.root = resolve(rest[++index] ?? options.root)
    else if (arg === '--config' || arg === '-c') options.config = rest[++index]
    else if (arg === '--port' || arg === '-p') options.port = Number(rest[++index])
    else if (arg === '--theme' || arg === '-t') options.theme = rest[++index]
    else if (arg === '--force' || arg === '-f') options.force = true
    else if (!arg.startsWith('-')) positional.push(arg)
  }
  // init 的第一个位置参数就是目标目录
  if (command === 'init' && positional[0]) options.root = resolve(positional[0])
  return { command, options }
}

const help = (): void => {
  console.log(`ew-solid-press <command> [options]

Commands:
  init      创建文档站脚手架
  dev       启动开发服务器
  build     构建静态站点
  preview   预览构建产物

Options:
  --theme, -t     主题：default | ew-solid-ui（init 使用）
  --force, -f     目录非空时仍然写入（init 使用）
  --root, -r      站点根目录，默认当前目录
  --config, -c    指定配置文件
  --port, -p      端口（dev / preview）`)
}

const packageVersion = (): string => {
  const file = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf-8')) as {
    version: string
  }
  return file.version
}

/** 交互式选择主题；非 TTY 环境默认内置主题，保证脚本可预期 */
const chooseTheme = async (): Promise<ThemeKey> => {
  const fallback = 'ew-solid-ui' as const
  if (!process.stdin.isTTY) return fallback
  console.log('\n选择默认主题：')
  console.log('  1) default — 内置主题，零依赖')
  console.log('  2) ew-solid-ui — 推荐，复用 ew-solid-ui 组件与设计令牌')
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  try {
    const answer = (await rl.question('输入 1 / 2（默认 2）：')).trim()
    return answer === '1' ? 'default' : 'ew-solid-ui'
  } finally {
    rl.close()
  }
}

const configTemplate = (title: string, theme: ThemeKey): string => {
  const themeLine =
    theme === 'ew-solid-ui'
      ? `  theme: 'ew-solid-press-theme-ew-solid-ui',
  // ew-solid-ui 提供 "ssr" 导出条件，SSG 时按服务端模式打包组件
  ssr: { noExternal: ['ew-solid-ui'], conditions: ['ssr'] },
`
      : ''
  const darkTheme = theme === 'ew-solid-ui' ? `    darkTheme: 'ink',\n` : ''
  return `import { defineDocsConfig } from 'ew-solid-press'

export default defineDocsConfig({
  title: ${JSON.stringify(title)},
  description: 'Documentation built with ew-solid-press',
${themeLine}  themeConfig: {
${darkTheme}    nav: [{ text: 'Guide', link: '/guide/getting-started' }],
    sidebar: {
      '/guide/': [
        {
          text: 'Guide',
          items: [{ text: 'Getting started', link: '/guide/getting-started' }],
        },
      ],
    },
    footer: { message: 'MIT Licensed' },
  },
})
`
}

const homeTemplate = (title: string): string => `---
layout: home
title: ${title}
hero:
  name: ${title}
  text: 用 Markdown 写文档，用组件写示例
  tagline: ew-solid-press
  actions:
    - text: 开始使用
      link: /guide/getting-started
      theme: primary
features:
  - title: Markdown 优先
    details: 页面用 Markdown 编写，一行标签即可嵌入可交互示例。
  - title: 静态优先
    details: 每个路由都会预渲染成独立 HTML，直接可被搜索引擎收录。
  - title: 可选主题
    details: 默认主题零依赖，也可以安装 ew-solid-ui 主题复用组件库的视觉语言。
---

## 下一步

编辑 \`content/index.md\` 与 \`content/guide/getting-started.md\` 开始写文档。
`

const guideTemplate = (): string => `---
title: Getting started
description: 安装并运行你的第一个 ew-solid-press 站点
---

## 安装

\`\`\`bash
pnpm install
\`\`\`

## 本地开发

\`\`\`bash
pnpm dev
\`\`\`

## 写一篇文档

在 \`content/guide/\` 下新建 \`.md\` 文件，侧栏会自动展示新页面。

::: tip
配置文件固定为 \`ew-solid-press.config.ts\`。
:::

## 构建

\`\`\`bash
pnpm build
\`\`\`
`

/**
 * 站点自带的 tsconfig：让编辑器用 bundler 解析依赖，并跳过 node_modules 里的声明检查，
 * 避免配置文件的类型提示被 Vite / markdown-it 的第三方声明噪音淹没。
 * Ship a tsconfig so editors resolve the config with bundler mode and skip third-party declarations.
 */
const tsconfigTemplate = (): string => `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "skipLibCheck": true,
    "noEmit": true
  },
  "include": ["ew-solid-press.config.ts"]
}
`

/** 生成一个可直接运行的最小站点 */
const initSite = async (options: CliOptions): Promise<void> => {
  const theme = normalizeTheme(options.theme) ?? (await chooseTheme())
  const root = resolve(options.root)
  if (existsSync(root) && readdirSync(root).length && !options.force) {
    throw new Error(`目录非空：${root}\n  加 --force 可以覆盖写入。`)
  }

  const title = basename(root)
  const version = packageVersion()
  const themeDeps = THEMES[theme].deps
  const pkg = {
    name: title,
    private: true,
    type: 'module',
    engines: { node: '^20.0.0 || >=22.0.0' },
    scripts: {
      dev: 'ew-solid-press dev',
      build: 'ew-solid-press build',
      preview: 'ew-solid-press preview',
    },
    devDependencies: {
      'ew-solid-press': `^${version}`,
      'solid-js': '^1.9.5',
      typescript: '~5.7.2',
      vite: '^6.4.6',
      ...themeDeps,
    },
  }

  await mkdir(join(root, 'content', 'guide'), { recursive: true })
  await writeFile(join(root, 'package.json'), `${JSON.stringify(pkg, null, 2)}\n`, 'utf-8')
  await writeFile(join(root, 'ew-solid-press.config.ts'), configTemplate(title, theme), 'utf-8')
  await writeFile(join(root, 'tsconfig.json'), tsconfigTemplate(), 'utf-8')
  await writeFile(join(root, 'content', 'index.md'), homeTemplate(title), 'utf-8')
  await writeFile(join(root, 'content', 'guide', 'getting-started.md'), guideTemplate(), 'utf-8')
  await writeFile(join(root, '.gitignore'), 'node_modules\ndist\n.ew-solid-press\n', 'utf-8')

  console.log(`\n[ew-solid-press] 已创建 ${title}（主题：${theme}）`)
  console.log(`\n下一步：\n  cd ${title}\n  pnpm install\n  pnpm dev\n`)
}

export const run = async (argv: string[]): Promise<void> => {
  const { command, options } = parseArgs(argv)
  if (command === 'help' || command === '--help' || command === '-h') {
    help()
    return
  }
  if (!['init', 'dev', 'build', 'preview'].includes(command)) {
    throw new Error(`未知命令：${command}（可用：init / dev / build / preview）`)
  }

  if (command === 'init') {
    await initSite(options)
    return
  }

  const config = await loadDocsConfig({ root: options.root, configFile: options.config })

  if (command === 'dev') {
    await devSite(config, options.port)
    return
  }
  if (command === 'preview') {
    await previewSite(config, options.port)
    return
  }

  const result = await buildSite(config)
  console.log(
    `[ew-solid-press] 预渲染完成：${result.routes} 个页面 -> ${result.outDir}（${result.duration}ms）`,
  )
}