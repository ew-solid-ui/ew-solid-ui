#!/usr/bin/env node
/**
 * 自动打 tag 规划：扫描主包与文档包版本，找出「版本已提交、CHANGELOG 已就绪、tag 尚不存在」的目标。
 *
 * 输出到 $GITHUB_OUTPUT 的 tags（空格分隔），供 release-bot.yml 创建并推送 tag。
 * 本地可用 `node scripts/plan-release-tags.mjs --dry-run` 预览。
 *
 * 规则：
 *   - 主包 stable tag：v{package.json.version}，发布前 [Unreleased] 必须清空
 *   - 主包 beta tag：CHANGELOG 最新版本段为 {version}-beta.N 且是本次提交新增时创建 v{version}-beta.N
 *   - beta 验证阶段（只有 {version}-beta.N 段、没有 {version} 稳定段）跳过稳定 tag，等稳定段补齐再发
 *   - 文档包 tag：{前缀}{该包 package.json.version}，版本没变化的包直接跳过
 *   - 版本变了但 CHANGELOG 校验不通过：直接失败，避免把不完整的版本发出去
 *   - 版本没变且校验不通过：跳过，不打扰日常提交
 *   - 已存在的 tag 永远跳过，不会覆盖历史 tag
 */

import { execFileSync } from 'node:child_process'
import { appendFileSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { verifyPressTag, verifyRootTag } from './verify-release.mjs'

const rootDir = fileURLToPath(new URL('..', import.meta.url))

const readJson = file => JSON.parse(readFileSync(path.join(rootDir, file), 'utf8'))

const gitTry = args =>
  execFileSync('git', args, {
    cwd: rootDir,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore']
  })

const tagExists = tag => {
  try {
    gitTry(['show-ref', '--verify', '--quiet', `refs/tags/${tag}`])
    return true
  } catch {
    return false
  }
}

// 取上一次提交里某个 package.json 的版本；首个提交或读取失败按「已变化」处理
const previousVersion = file => {
  try {
    return JSON.parse(gitTry(['show', `HEAD^:${file}`])).version
  } catch {
    return undefined
  }
}

const versionChanged = file => previousVersion(file) !== readJson(file).version

const fileChanged = file => {
  try {
    return gitTry(['show', `HEAD^:${file}`]) !== readFileSync(path.join(rootDir, file), 'utf8')
  } catch {
    return true
  }
}

// CHANGELOG 里最新一个已归档的主包版本（跳过 Unreleased 与生态包段，如 ew-solid-pro@0.0.7-beta.1），
// 用于识别新加的 beta 段
// Newest archived main-package version, skipping Unreleased and companion sections
// (such as ew-solid-pro@0.0.7-beta.1), used to spot a freshly added beta section
const newestReleasedVersion = () => {
  for (const line of readFileSync(path.join(rootDir, 'CHANGELOG.md'), 'utf8').split(/\r?\n/)) {
    const heading = /^## \[([^\]]+)\]/.exec(line)
    if (!heading) continue
    if (/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(heading[1])) return heading[1]
  }
  return undefined
}

const docsTargets = [
  { prefix: 'ew-solid-press-v', dir: 'packages/ew-solid-press' },
  { prefix: 'ew-solid-press-theme-ew-solid-ui-v', dir: 'packages/ew-solid-press-theme/ew-solid-ui' },
  { prefix: 'ew-solid-press-theme-minimal-v', dir: 'packages/ew-solid-press-theme/minimal' },
  { prefix: 'ew-solid-press-theme-skins-v', dir: 'packages/ew-solid-press-theme/skins' }
]

const dryRun = process.argv.includes('--dry-run')
const isDispatch = process.env.GITHUB_EVENT_NAME === 'workflow_dispatch'
const changelogChanged = fileChanged('CHANGELOG.md')
const plans = []

const rootPkg = readJson('package.json')
const rootTags = new Set([`v${rootPkg.version}`])
const newest = newestReleasedVersion()
// beta 验证阶段：package.json 已是稳定基线，但 CHANGELOG 只有 -beta.N 段，稳定 tag 还不能发
// Beta staging: package.json already carries the stable baseline while the CHANGELOG only has the -beta.N section
const betaStaged = tag =>
  tag === `v${rootPkg.version}` && newest?.startsWith(`${rootPkg.version}-beta.`)
if (newest?.startsWith(`${rootPkg.version}-beta.`)) {
  if (isDispatch || changelogChanged) {
    rootTags.add(`v${newest}`)
  } else {
    console.log(
      `[release-bot] 跳过 v${newest}：beta 段不是本次提交新增的，需要补发时手动运行 Release Bot`
    )
  }
}
for (const tag of rootTags) {
  // beta 候选段的通过与否取决于这次是否新增了日志；稳定版取决于版本号是否变过
  const isBetaCandidate = tag !== `v${rootPkg.version}`
  plans.push({
    kind: 'root',
    tag,
    pkgFile: 'package.json',
    verify: () => verifyRootTag(tag),
    changed: isBetaCandidate ? () => changelogChanged : () => versionChanged('package.json')
  })
}

for (const target of docsTargets) {
  const pkgFile = `${target.dir}/package.json`
  const pkg = readJson(pkgFile)
  const tag = `${target.prefix}${pkg.version}`
  plans.push({
    kind: 'press',
    tag,
    pkgFile,
    verify: () => verifyPressTag(tag),
    changed: () => versionChanged(pkgFile)
  })
}

const tags = []

for (const plan of plans) {
  if (tagExists(plan.tag)) {
    console.log(`[release-bot] 跳过 ${plan.tag}：tag 已存在`)
    continue
  }
  // 文档包版本没变时不重复打 tag，避免主包发版时牵连文档包
  if (plan.kind === 'press' && !versionChanged(plan.pkgFile)) {
    console.log(`[release-bot] 跳过 ${plan.tag}：${plan.pkgFile} 版本未变化`)
    continue
  }

  try {
    const result = plan.verify()
    tags.push(plan.tag)
    console.log(
      `[release-bot] 计划创建 ${plan.tag}` +
        (result.kind === 'press' ? ` → ${result.name}@${result.version}` : '')
    )
  } catch (error) {
    if (plan.kind === 'root' && betaStaged(plan.tag)) {
      console.warn(
        `[release-bot] 跳过 ${plan.tag}：CHANGELOG 稳定版段尚未补齐，先完成 ${newest} 验证`
      )
      continue
    }
    if (plan.changed()) {
      console.error(`\n[release-bot] ${error.message}\n`)
      process.exit(1)
    }
    console.warn(`[release-bot] 跳过 ${plan.tag}：${error.message}`)
  }
}

if (tags.length === 0) {
  console.log('[release-bot] 没有需要创建的 tag')
} else if (dryRun) {
  console.log(`[release-bot] dry-run：${tags.join(' ')}`)
} else if (process.env.GITHUB_OUTPUT) {
  appendFileSync(process.env.GITHUB_OUTPUT, `tags=${tags.join(' ')}\n`)
}

if (process.env.GITHUB_STEP_SUMMARY) {
  const lines = tags.length
    ? ['### Release Bot', '', ...tags.map(tag => `- \`${tag}\``)]
    : ['### Release Bot', '', '没有需要创建的 tag']
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join('\n')}\n`)
}