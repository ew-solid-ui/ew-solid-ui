/**
 * 读取 use-examples/*.md，校验 frontmatter 并生成文档站数据文件。
 * Reads use-examples/*.md, validates frontmatter and generates the docs data module.
 *
 * 用法 / Usage:
 *   node scripts/build-use-examples.mjs          # 校验并生成
 *   node scripts/build-use-examples.mjs --check  # 只校验，不写文件
 * 输出 / Output: docs/data/use-examples.generated.ts
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { marked } from 'marked'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const examplesDir = join(root, 'use-examples')
const imagesDir = join(examplesDir, 'images')
const publicImagesDir = join(root, 'docs/public/use-examples/images')
// press 站点自己带静态目录，同样要从源图片同步，否则新封面在 press 上 404
// The press site has its own static dir: sync the same source images so new covers are served.
const pressImagesDir = join(root, 'docs-press/public/use-examples/images')
const outFile = join(root, 'docs/data/use-examples.generated.ts')
const checkOnly = process.argv.includes('--check')

const errors = []
const fail = (file, message) => errors.push(`${file}: ${message}`)
/** 属性值会写进双引号包围的 HTML，引号必须转义，否则案例文本能注入事件处理器 / Attribute values land inside double quotes, so quotes have to be escaped */
const escapeHtml = value =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')

/** 允许 images/foo.png、./images/foo.png、/images/foo.png，统一落到 use-examples/images/ 下 */
const isLocalImage = value => /^\.?\/?images\//.test(String(value))
const stripImagePrefix = value => String(value).replace(/^\.?\//, '')
const normalizeLocalImage = value => `use-examples/${stripImagePrefix(value)}`
const localImagePath = value => join(examplesDir, stripImagePrefix(value))
const hasLocalImage = value => isLocalImage(value) && existsSync(localImagePath(value))

// 案例来自公开 issue / PR，渲染时禁掉原始 HTML，避免把 onerror 之类的注入带进官网
// Cases are merged from public issues / PRs; raw HTML is escaped so nothing executable ships.
const renderer = new marked.Renderer()
renderer.html = token => escapeHtml(token.text ?? '')
renderer.link = token => {
  const title = token.title ? ` title="${escapeHtml(token.title)}"` : ''
  return `<a href="${escapeHtml(token.href)}" target="_blank" rel="noreferrer"${title}>${token.text}</a>`
}
renderer.image = token => {
  const src = isLocalImage(token.href) ? normalizeLocalImage(token.href) : token.href
  const title = token.title ? ` title="${escapeHtml(token.title)}"` : ''
  return `<img src="${escapeHtml(src)}" alt="${escapeHtml(token.text)}" loading="lazy"${title}>`
}

const isUrl = value => /^https?:\/\/\S+$/i.test(value)
const isDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value)

/** 只支持简单的 `key: value`、`[a, b]` 与逗号列表，够案例文件用 */
function parseFrontmatter(raw, file) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw)
  if (!match) {
    fail(file, '缺少 --- 包裹的 frontmatter')
    return null
  }
  const meta = {}
  for (const line of match[1].split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const index = trimmed.indexOf(':')
    if (index < 0) {
      fail(file, `无法解析 frontmatter 行：${trimmed}`)
      continue
    }
    const key = trimmed.slice(0, index).trim()
    if (!key) continue
    let value = trimmed.slice(index + 1).trim()
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }
    if (!value) continue
    if (value.startsWith('[') && value.endsWith(']')) {
      meta[key] = value
        .slice(1, -1)
        .split(',')
        .map(item => item.trim())
        .filter(Boolean)
    } else if (key === 'tags' || key === 'components') {
      meta[key] = value
        .split(',')
        .map(item => item.trim())
        .filter(Boolean)
    } else if (value === 'true' || value === 'false') {
      meta[key] = value === 'true'
    } else {
      meta[key] = value
    }
  }
  return { meta, body: match[2].trim() }
}

const files = existsSync(examplesDir)
  ? readdirSync(examplesDir)
      .filter(name => name.endsWith('.md') && name !== 'README.md' && !name.startsWith('_'))
      .sort()
  : []

const examples = []

for (const file of files) {
  const slug = file.replace(/\.md$/, '')
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    fail(file, '文件名必须是 kebab-case，例如 my-project.md')
  }
  const parsed = parseFrontmatter(readFileSync(join(examplesDir, file), 'utf8'), file)
  if (!parsed) continue
  const { meta, body } = parsed

  for (const key of ['title', 'summary', 'author', 'date']) {
    if (!meta[key] || typeof meta[key] !== 'string') fail(file, `缺少 ${key}`)
  }
  if (!meta.site && !meta.repo) fail(file, 'site 与 repo 至少填写一个')
  for (const key of ['site', 'repo', 'authorUrl']) {
    if (meta[key] && (typeof meta[key] !== 'string' || !isUrl(meta[key]))) {
      fail(file, `${key} 必须是 http(s) 链接`)
    }
  }
  if (meta.screenshot) {
    if (isLocalImage(meta.screenshot)) {
      if (!hasLocalImage(meta.screenshot)) {
        fail(file, `screenshot 指向的图片不存在：${meta.screenshot}`)
      }
    } else if (typeof meta.screenshot !== 'string' || !isUrl(meta.screenshot)) {
      fail(file, 'screenshot 必须是 http(s) 链接，或 images/ 下的相对路径')
    }
  }
  for (const match of body.matchAll(/!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    if (isLocalImage(match[1]) && !hasLocalImage(match[1])) {
      fail(file, `正文图片不存在：${match[1]}`)
    }
  }
  if (meta.date && (typeof meta.date !== 'string' || !isDate(meta.date))) {
    fail(file, 'date 必须是 YYYY-MM-DD')
  }

  examples.push({
    slug,
    title: meta.title ?? slug,
    titleEn: typeof meta.titleEn === 'string' ? meta.titleEn : undefined,
    summary: meta.summary ?? '',
    summaryEn: typeof meta.summaryEn === 'string' ? meta.summaryEn : undefined,
    author: meta.author ?? '',
    authorUrl: typeof meta.authorUrl === 'string' ? meta.authorUrl : undefined,
    site: typeof meta.site === 'string' ? meta.site : undefined,
    repo: typeof meta.repo === 'string' ? meta.repo : undefined,
    screenshot: typeof meta.screenshot === 'string'
      ? (isLocalImage(meta.screenshot) ? normalizeLocalImage(meta.screenshot) : meta.screenshot)
      : undefined,
    tags: Array.isArray(meta.tags) ? meta.tags : [],
    components: Array.isArray(meta.components) ? meta.components : [],
    date: meta.date ?? '',
    featured: meta.featured === true,
    html: body ? marked.parse(body, { renderer, gfm: true }) : '',
  })
}

examples.sort(
  (a, b) =>
    Number(b.featured) - Number(a.featured) ||
    b.date.localeCompare(a.date) ||
    a.title.localeCompare(b.title),
)

if (errors.length) {
  console.error('use-examples 校验失败：')
  for (const line of errors) console.error(`- ${line}`)
  process.exit(1)
}

// 图片随文档站一起发布：use-examples/images → docs/public/use-examples/images
// 以及 press 站点的 docs-press/public/use-examples/images
// 生成产物不提交，构建时重新复制 / Generated copies, recreated on every build.
if (!checkOnly && existsSync(imagesDir)) {
  for (const target of [publicImagesDir, pressImagesDir]) {
    rmSync(target, { recursive: true, force: true })
    mkdirSync(dirname(target), { recursive: true })
    cpSync(imagesDir, target, { recursive: true })
  }
}

const output = `/* eslint-disable */
/**
 * 此文件由 scripts/build-use-examples.mjs 生成，请勿手动编辑。
 * Generated by scripts/build-use-examples.mjs — do not edit manually.
 */

export interface UseExample {
  /** 文件名（不含 .md），同时用作路由锚点 / File name without .md, also used as an anchor */
  slug: string
  title: string
  titleEn?: string
  summary: string
  summaryEn?: string
  author: string
  authorUrl?: string
  site?: string
  repo?: string
  screenshot?: string
  tags: string[]
  components: string[]
  date: string
  featured: boolean
  /** 正文预渲染后的 HTML / Pre-rendered body HTML */
  html: string
}

export const useExamples: UseExample[] = ${JSON.stringify(examples, null, 2)}
`

if (!checkOnly) {
  const previous = existsSync(outFile) ? readFileSync(outFile, 'utf8') : ''
  if (previous !== output) writeFileSync(outFile, output)
}

console.log(`use-examples: ${examples.length} 个案例 / ${examples.length} case(s)`)