#!/usr/bin/env node
/**
 * 发布前校验：tag、package.json、中英文 CHANGELOG 必须互相一致。
 *
 * 用法 / Usage:
 *   node scripts/verify-release.mjs --tag v0.0.12
 *   node scripts/verify-release.mjs --tag v0.0.12-beta.13
 *   node scripts/verify-release.mjs --tag ew-solid-press-v0.0.6-beta.7 --press
 *   node scripts/verify-release.mjs --tag v0.0.12 --check-git-clean
 *   node scripts/verify-release.mjs --tag v0.0.12 --github-env
 *
 * --github-env 会把发布目标写入 $GITHUB_ENV（主包 beta 写 BETA_VERSION，
 * 文档包写 PKG_NAME / PKG_DIR / PKG_VERSION），供工作流后续步骤复用。
 *
 * 校验项：
 *   1. tag 与 package.json 版本一致（beta tag 允许带 -beta.N 后缀，package.json 保存稳定版号）
 *   2. CHANGELOG.md 与 CHANGELOG.zh-CN.md 的版本段顺序、日期一致
 *   3. 目标版本段在两个文件里都存在，日期一致，分类条目数量一一对应
 *   4. 正式版要求 [Unreleased] 已清空，避免漏归档的改动
 *   5. 文档包 tag 必须等于 前缀 + 该包版本，并在文档站更新日志里记录该版本号
 */

import { execFileSync } from 'node:child_process'
import { appendFileSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const rootDir = fileURLToPath(new URL('..', import.meta.url))

const fail = message => {
  throw new Error(message)
}

const readText = file => readFileSync(path.join(rootDir, file), 'utf8')

const readJson = file => JSON.parse(readText(file))

const headingPattern = /^## \[([^\]]+)\](?:\s*-\s*(\d{4}-\d{2}-\d{2}))?\s*$/

// 英文分类到中文分类的映射，用于跨语言对比条目数量
const categoryAliases = new Map([
  ['Added', '新增'],
  ['Changed', '变更'],
  ['Fixed', '修复'],
  ['Docs', '文档'],
  ['Removed', '移除'],
  ['Deprecated', '废弃'],
  ['Security', '安全']
])

const normalizeCategory = name => categoryAliases.get(name) ?? name

const parseChangelog = file => {
  const sections = []
  const headings = []
  let current = null
  for (const line of readText(file).split(/\r?\n/)) {
    const heading = headingPattern.exec(line)
    if (heading) {
      headings.push({ version: heading[1], date: heading[2] })
      current = { version: heading[1], date: heading[2], category: null, categories: new Map(), bullets: 0 }
      sections.push(current)
      continue
    }
    if (!current) continue
    const category = /^###\s+(.+?)\s*$/.exec(line)
    if (category) {
      current.category = normalizeCategory(category[1])
      if (!current.categories.has(current.category)) current.categories.set(current.category, 0)
      continue
    }
    if (/^[-*]\s+/.test(line)) {
      current.bullets += 1
      if (current.category) {
        current.categories.set(current.category, (current.categories.get(current.category) ?? 0) + 1)
      }
    }
  }
  return { sections, headings }
}

const formatCategories = categories =>
  [...categories.entries()].map(([name, count]) => `${name}: ${count}`).join('，') || '（无分类条目）'

const assertChangelogPair = (version, { allowUnreleased }) => {
  const en = parseChangelog('CHANGELOG.md')
  const zh = parseChangelog('CHANGELOG.zh-CN.md')

  const maxHeadings = Math.max(en.headings.length, zh.headings.length)
  for (let index = 0; index < maxHeadings; index++) {
    const left = en.headings[index]
    const right = zh.headings[index]
    if (!left || !right || left.version !== right.version || left.date !== right.date) {
      fail(
        `CHANGELOG 版本段不一致（第 ${index + 1} 段）：` +
          `CHANGELOG.md 为 ${left ? `${left.version} ${left.date ?? ''}` : '缺失'}，` +
          `CHANGELOG.zh-CN.md 为 ${right ? `${right.version} ${right.date ?? ''}` : '缺失'}`
      )
    }
  }

  const enSection = en.sections.find(section => section.version === version)
  const zhSection = zh.sections.find(section => section.version === version)
  if (!enSection || !zhSection) {
    fail(
      `CHANGELOG 缺少 ${version} 版本段：` +
        `${!enSection ? 'CHANGELOG.md 缺失' : ''}${!enSection && !zhSection ? '，' : ''}` +
        `${!zhSection ? 'CHANGELOG.zh-CN.md 缺失' : ''}`
    )
  }
  if (!enSection.date || !zhSection.date) {
    fail(`CHANGELOG 的 ${version} 版本段缺少日期，格式应为 ## [${version}] - YYYY-MM-DD`)
  }
  if (enSection.date !== zhSection.date) {
    fail(`CHANGELOG 的 ${version} 版本段日期不一致：${enSection.date} vs ${zhSection.date}`)
  }

  const enCategories = enSection.categories
  const zhCategories = zhSection.categories
  const names = new Set([...enCategories.keys(), ...zhCategories.keys()])
  for (const name of names) {
    const enCount = enCategories.get(name) ?? 0
    const zhCount = zhCategories.get(name) ?? 0
    if (enCount !== zhCount) {
      fail(
        `CHANGELOG 的 ${version} 版本段条目数量不一致：${name} ` +
          `英文 ${enCount} 条，中文 ${zhCount} 条`
      )
    }
  }
  if (!allowUnreleased) {
    const enUnreleased = en.sections.find(section => section.version === 'Unreleased')
    const zhUnreleased = zh.sections.find(section => section.version === 'Unreleased')
    const enCount = enUnreleased?.bullets ?? 0
    const zhCount = zhUnreleased?.bullets ?? 0
    if (enCount > 0 || zhCount > 0) {
      fail(
        `正式版发布前 [Unreleased] 必须清空：CHANGELOG.md 还有 ${enCount} 条，` +
          `CHANGELOG.zh-CN.md 还有 ${zhCount} 条，请先归入 ${version} 版本段`
      )
    }
  }

  return { en: enSection, zh: zhSection }
}

/**
 * 校验主包 tag。
 * @param {string} tag 形如 v0.0.12 或 v0.0.12-beta.13
 */
export const verifyRootTag = tag => {
  const version = tag.replace(/^v/, '')
  if (tag === version) fail(`主包 tag 必须以 v 开头，当前为 ${tag}`)
  if (!/^\d+\.\d+\.\d+(?:-beta\.\d+)?$/.test(version)) {
    fail(`主包 tag 版本号需形如 0.0.12 或 0.0.12-beta.1，当前为 ${version}`)
  }

  const pkg = readJson('package.json')
  const beta = version.includes('-beta.')
  if (beta) {
    const baseVersion = version.split('-')[0]
    if (pkg.version !== baseVersion) {
      fail(`beta tag ${tag} 的基线版本应为 ${baseVersion}，package.json 当前为 ${pkg.version}`)
    }
  } else if (pkg.version !== version) {
    fail(`tag ${tag} 与 package.json 版本 ${pkg.version} 不一致`)
  }

  const { en } = assertChangelogPair(version, { allowUnreleased: beta })
  return { kind: 'root', tag, version, beta, date: en.date }
}

/**
 * 文档框架与主题的更新日志维护在文档站内容里，不写进根目录的两个 CHANGELOG。
 * Docs framework and theme release notes live in the docs site content, not the root changelogs.
 */
const pressChangelogFiles = [
  'packages/ew-solid-press/fixtures/basic/content/en/guide/changelog.md',
  'packages/ew-solid-press/fixtures/basic/content/zh/guide/changelog.md'
]

const pressTargets = [
  // 生态包单独发版：tag 前缀直接对应目录，changelog 决定校验哪份更新日志
  // Single-package releases: the prefix maps to the directory, changelog picks the source of truth
  { prefix: 'ew-solid-bits-v', dir: 'packages/ew-solid-bits', changelog: 'root' },
  { prefix: 'ew-solid-pro-v', dir: 'packages/pro-components', changelog: 'root' },
  { prefix: 'ew-solid-press-theme-skins-v', dir: 'packages/ew-solid-press-theme/skins', changelog: 'docs' },
  { prefix: 'ew-solid-press-theme-minimal-v', dir: 'packages/ew-solid-press-theme/minimal', changelog: 'docs' },
  { prefix: 'ew-solid-press-theme-ew-solid-ui-v', dir: 'packages/ew-solid-press-theme/ew-solid-ui', changelog: 'docs' },
  { prefix: 'ew-solid-press-v', dir: 'packages/ew-solid-press', changelog: 'docs' },
  // 兼容早期主题 tag 前缀，仍指向 ew-solid-ui 主题
  { prefix: 'ew-solid-press-theme-v', dir: 'packages/ew-solid-press-theme/ew-solid-ui', changelog: 'docs' }
]

/**
 * 校验文档包 / 主题 tag，返回发布目标信息。
 * @param {string} tag 形如 ew-solid-press-v0.0.6-beta.7
 */
export const verifyPressTag = tag => {
  const target = pressTargets.find(item => tag.startsWith(item.prefix))
  if (!target) fail(`tag ${tag} 不是文档包发版 tag`)

  const pkg = readJson(`${target.dir}/package.json`)
  const expected = `${target.prefix}${pkg.version}`
  if (tag !== expected) {
    fail(`tag ${tag} 与 ${pkg.name} 版本不一致，应为 ${expected}`)
  }

  if (target.changelog === 'root') {
    // 生态包（ew-solid-bits）的日志仍写在根目录 CHANGELOG
    // Companion packages such as ew-solid-bits still log into the root changelogs
    for (const file of ['CHANGELOG.md', 'CHANGELOG.zh-CN.md']) {
      if (!readText(file).includes(`${pkg.name}@${pkg.version}`)) {
        fail(`${file} 未记录 ${pkg.name}@${pkg.version}，请先补更新日志`)
      }
    }
  } else {
    for (const file of pressChangelogFiles) {
      if (!readText(file).includes(pkg.version)) {
        fail(`${file} 未记录 ${pkg.name}@${pkg.version} 的版本号，请先补文档站更新日志`)
      }
    }
  }

  return { kind: 'press', tag, name: pkg.name, dir: target.dir, version: pkg.version }
}

const option = (args, name) => {
  const index = args.indexOf(name)
  return index >= 0 ? args[index + 1] : undefined
}

const assertGitClean = () => {
  const status = execFileSync('git', ['status', '--porcelain'], { cwd: rootDir, encoding: 'utf8' }).trim()
  if (status) fail(`工作区不干净，先提交或还原改动：\n${status}`)
}

const main = () => {
  const args = process.argv.slice(2)
  let tag = option(args, '--tag')
  if (!tag && process.env.GITHUB_REF_TYPE === 'tag') tag = process.env.GITHUB_REF_NAME
  if (!tag) {
    try {
      tag = execFileSync('git', ['describe', '--tags', '--exact-match'], {
        cwd: rootDir,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore']
      }).trim()
    } catch {
      tag = undefined
    }
  }
  if (!tag && !process.env.GITHUB_ACTIONS) {
    // 本地预检默认校验 package.json 当前版本；CI 里必须由 tag 触发，不能回退
    tag = `v${readJson('package.json').version}`
    console.log(`[release] 未指定 --tag，按 package.json 版本校验 ${tag}`)
  }
  if (!tag) fail('无法确定发布 tag，请在 tag 提交上运行，或显式传入 --tag')

  if (args.includes('--check-git-clean')) assertGitClean()

  const result = args.includes('--press') ? verifyPressTag(tag) : verifyRootTag(tag)
  if (args.includes('--github-env')) {
    const envFile = process.env.GITHUB_ENV
    if (!envFile) fail('--github-env 需要在 GitHub Actions 中运行（缺少 $GITHUB_ENV）')
    const lines =
      result.kind === 'root'
        ? result.beta
          ? [`BETA_VERSION=${result.version}`]
          : []
        : [`PKG_NAME=${result.name}`, `PKG_DIR=${result.dir}`, `PKG_VERSION=${result.version}`]
    if (lines.length) appendFileSync(envFile, `${lines.join('\n')}\n`)
  }
  if (result.kind === 'root') {
    console.log(
      `[release] 校验通过：${result.tag}（${result.beta ? 'beta' : 'stable'}，CHANGELOG 日期 ${result.date}）`
    )
  } else {
    console.log(`[release] 校验通过：${result.tag} → ${result.name}@${result.version}`)
  }
}

// 作为 CLI 直接运行时执行 main，被其他脚本 import 时只导出校验函数
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    main()
  } catch (error) {
    console.error(`\n[release] ${error.message}\n`)
    process.exit(1)
  }
}