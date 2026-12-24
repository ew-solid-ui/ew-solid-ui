import { For } from 'solid-js'

/** 博客列表用的文章元信息 / Post metadata used by the blog index */
export interface BlogEntry {
  slug: string
  title: string
  description: string
  date: string
  version: string
  tags: string[]
}

const readField = (frontmatter: string, key: string): string => {
  const matched = new RegExp(`^${key}:\\s*(.+)$`, 'm').exec(frontmatter)
  if (!matched) return ''
  return matched[1].trim().replace(/^['"]|['"]$/g, '')
}

const readTags = (frontmatter: string): string[] =>
  readField(frontmatter, 'tags')
    .replace(/^\[|\]$/g, '')
    .split(',')
    .map(tag => tag.trim().replace(/^['"]|['"]$/g, ''))
    .filter(Boolean)

/** 版本号倒序比较，0.0.13 排在 0.0.9 前面 / Compare versions so 0.0.13 sorts above 0.0.9 */
const compareVersion = (left: string, right: string): number => {
  const parse = (value: string) => value.split('.').map(part => Number.parseInt(part, 10) || 0)
  const a = parse(left)
  const b = parse(right)
  for (let index = 0; index < Math.max(a.length, b.length); index++) {
    const diff = (b[index] ?? 0) - (a[index] ?? 0)
    if (diff) return diff
  }
  return 0
}

/**
 * 把 `import.meta.glob('./blog/*.md', { query: '?raw', eager: true })` 的结果转成排好序的文章列表。
 * Turn the result of a raw eager `import.meta.glob` into a sorted post list.
 */
export const readPosts = (modules: Record<string, string>): BlogEntry[] =>
  Object.entries(modules)
    .map(([path, raw]) => {
      const slug = path.split('/').pop()!.replace(/\.md$/, '')
      const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(raw)?.[1] ?? ''
      return {
        slug,
        title: readField(frontmatter, 'title') || slug,
        description: readField(frontmatter, 'description'),
        date: readField(frontmatter, 'date'),
        version: readField(frontmatter, 'version') || slug,
        tags: readTags(frontmatter),
      }
    })
    .sort((a, b) => compareVersion(a.version, b.version))

const formatDate = (date: string, lang: 'en' | 'zh'): string => {
  const [year, month, day] = date.split('-')
  if (!year || !month) return date
  if (lang === 'zh') return `${year} 年 ${Number(month)} 月 ${Number(day || 1)} 日`
  return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day || 1))).toLocaleDateString(
    'en-US',
    { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' },
  )
}

const COPY = {
  zh: {
    title: '版本博客',
    lead: '每个版本一篇：这次解决了什么问题、哪些 API 有变化、升级要注意什么。',
    more: '阅读全文',
    empty: '还没有发布文章。',
  },
  en: {
    title: 'Blog',
    lead: 'One post per release: what changed, which APIs moved, and what to watch out for when upgrading.',
    more: 'Read more',
    empty: 'No posts yet.',
  },
}

/**
 * 博客列表页。文章本身是 `content/<locale>/blog/<slug>.md`，由 press 按 doc 布局渲染。
 * The index page. Posts themselves are `content/<locale>/blog/<slug>.md` rendered by the doc layout.
 */
export const BlogIndex = (props: { lang: 'en' | 'zh'; posts: BlogEntry[] }) => {
  const text = () => COPY[props.lang]
  const prefix = () => (props.lang === 'zh' ? '/zh' : '')

  return (
    <div class="ew-blog">
      <h1>{text().title}</h1>
      <p class="ew-blog__lead">{text().lead}</p>
      {props.posts.length === 0 ? (
        <p>{text().empty}</p>
      ) : (
        <div class="ew-blog__grid">
          <For each={props.posts}>
            {post => (
              <a class="ew-blog__card" href={`${prefix()}/blog/${post.slug}`}>
                <span class="ew-blog__meta">
                  <span class="ew-blog__badge">v{post.version}</span>
                  <span>{formatDate(post.date, props.lang)}</span>
                </span>
                <strong>{post.title}</strong>
                <span class="ew-blog__desc">{post.description}</span>
                <span class="ew-blog__more">
                  {text().more} →
                </span>
              </a>
            )}
          </For>
        </div>
      )}
    </div>
  )
}