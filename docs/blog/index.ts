import type { Lang } from '../types'

/** 文章元信息，来自文件头部的 frontmatter / Post metadata read from the frontmatter block */
export interface BlogPostMeta {
  /** 路由里的 slug，等于文件名（不含扩展名）/ Route slug, the file name without its extension */
  slug: string
  title: string
  description: string
  /** 发布日期，形如 2026-12-23 / Release date in YYYY-MM-DD */
  date: string
  version: string
  tags: string[]
}

export interface BlogPost extends BlogPostMeta {
  /** 去掉 frontmatter 后的正文 Markdown / Markdown body without the frontmatter block */
  body: string
}

/**
 * 文章按 `blog/<语言>/<版本>.md` 存放，文件名就是路由里的 slug。
 * Posts live in `blog/<lang>/<version>.md`; the file name is the route slug.
 */
const SOURCES = import.meta.glob('./{zh,en}/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const parseTags = (raw?: string) =>
  (raw ?? '')
    .replace(/^\[|\]$/g, '')
    .split(',')
    .map(tag => tag.trim().replace(/^['"]|['"]$/g, ''))
    .filter(Boolean)

const readFrontmatter = (source: string) => {
  const matched = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(source)
  const data: Record<string, string> = {}
  if (matched) {
    for (const line of matched[1].split(/\r?\n/)) {
      const at = line.indexOf(':')
      if (at < 1) continue
      data[line.slice(0, at).trim()] = line
        .slice(at + 1)
        .trim()
        .replace(/^['"]|['"]$/g, '')
    }
  }
  return { data, body: matched ? source.slice(matched[0].length) : source }
}

/** 版本号从大到小：0.0.13 排在 0.0.12 前面 / Newest version first */
const compareVersion = (left: string, right: string) => {
  const a = left.split('.').map(part => Number.parseInt(part, 10) || 0)
  const b = right.split('.').map(part => Number.parseInt(part, 10) || 0)
  for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
    const diff = (b[index] ?? 0) - (a[index] ?? 0)
    if (diff) return diff
  }
  return 0
}

const POSTS: Record<Lang, BlogPost[]> = { zh: [], en: [] }

for (const [path, source] of Object.entries(SOURCES)) {
  const matched = /^\.\/(zh|en)\/(.+)\.md$/.exec(path)
  if (!matched) continue
  const [, lang, slug] = matched
  const { data, body } = readFrontmatter(source)
  POSTS[lang as Lang].push({
    slug,
    title: data.title || slug,
    description: data.description || '',
    date: data.date || '',
    version: data.version || slug,
    tags: parseTags(data.tags),
    body,
  })
}

for (const lang of ['zh', 'en'] as Lang[]) POSTS[lang].sort((a, b) => compareVersion(a.version, b.version))

/** 当前语言的全部文章，按版本倒序 / All posts of the language, newest version first */
export const blogPosts = (lang: Lang): BlogPost[] => POSTS[lang] ?? []

export const findBlogPost = (lang: Lang, slug?: string): BlogPost | undefined =>
  slug ? POSTS[lang]?.find(post => post.slug === slug) : undefined