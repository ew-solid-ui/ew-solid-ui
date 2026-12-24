import { For, Show, createMemo } from 'solid-js'
import { Markdown } from 'ew-solid-ui'
import { blogPosts, findBlogPost, type BlogPost } from '../blog'
import type { Lang } from '../types'

/** 文档站用 hash 路由，文章链接直接写 hash，靠 hashchange 切页 / Hash routing, so links carry the hash */
const hash = (lang: Lang, page: string) => `#/${lang}/${page}`

const formatDate = (date: string, lang: Lang) => {
  const [year, month, day] = date.split('-').map(part => Number.parseInt(part, 10))
  if (!year || !month) return date
  if (lang === 'zh') return `${year} 年 ${month} 月 ${day || 1} 日`
  return new Date(Date.UTC(year, month - 1, day || 1)).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

function PostCard(props: { post: BlogPost; lang: Lang; more: string }) {
  return (
    <a class="doc-card-link" href={hash(props.lang, `blog/${props.post.slug}`)}>
      <div class="doc-card doc-blog__card">
        <div class="doc-blog__meta">
          <span class="doc-badge">v{props.post.version}</span>
          <span>{formatDate(props.post.date, props.lang)}</span>
        </div>
        <h3>{props.post.title}</h3>
        <p>{props.post.description}</p>
        <span class="doc-blog__more">{props.more} →</span>
      </div>
    </a>
  )
}

function BlogList(props: { lang: Lang }) {
  const t = (zh: string, en: string) => (props.lang === 'zh' ? zh : en)
  const posts = createMemo(() => blogPosts(props.lang))

  return (
    <div class="doc-page">
      <h1>{t('版本博客', 'Blog')}</h1>
      <p class="doc-lead">
        {t(
          '每个版本一篇：这次解决了什么问题、哪些 API 有变化、升级要注意什么。',
          'One post per release: what changed, which APIs moved, and what to watch out for when upgrading.',
        )}
      </p>
      <Show
        when={posts().length}
        fallback={<p class="doc-note">{t('还没有发布文章。', 'No posts yet.')}</p>}
      >
        <div class="doc-cards doc-blog">
          <For each={posts()}>
            {post => (
              <PostCard post={post} lang={props.lang} more={t('阅读全文', 'Read more')} />
            )}
          </For>
        </div>
      </Show>
    </div>
  )
}

function BlogPostPage(props: { lang: Lang; post: BlogPost }) {
  const t = (zh: string, en: string) => (props.lang === 'zh' ? zh : en)
  // 相邻版本：上一篇更新、下一篇更旧 / Neighbours: previous is newer, next is older
  const index = () => blogPosts(props.lang).findIndex(item => item.slug === props.post.slug)
  const newer = () => (index() > 0 ? blogPosts(props.lang)[index() - 1] : undefined)
  const older = () => {
    const list = blogPosts(props.lang)
    return index() >= 0 ? list[index() + 1] : undefined
  }

  return (
    <div class="doc-page">
      <p class="doc-note">
        <a href={hash(props.lang, 'blog')}>← {t('全部文章', 'All posts')}</a>
      </p>
      <h1>{props.post.title}</h1>
      <div class="doc-blog__meta">
        <span class="doc-badge">v{props.post.version}</span>
        <span>{formatDate(props.post.date, props.lang)}</span>
        <For each={props.post.tags}>{tag => <span class="doc-tag">{tag}</span>}</For>
      </div>
      <Show when={props.post.description}>
        <p class="doc-lead">{props.post.description}</p>
      </Show>
      <Markdown content={props.post.body} class="doc-article" />
      {/* 只有一篇时整块不渲染，避免留一条空的分隔线 / Skip the pager when there is no neighbour */}
      <Show when={newer() || older()}>
        <nav class="doc-blog__pager">
          <Show when={newer()}>
            {post => (
              <a href={hash(props.lang, `blog/${post().slug}`)}>
                ← {t('更新版本', 'Newer')}：{post().title}
              </a>
            )}
          </Show>
          <Show when={older()}>
            {post => (
              <a class="doc-blog__pager-next" href={hash(props.lang, `blog/${post().slug}`)}>
                {t('更早版本', 'Older')}：{post().title} →
              </a>
            )}
          </Show>
        </nav>
      </Show>
    </div>
  )
}

/** 博客入口：不带 slug 时是列表页，带 slug 时是文章页 / List without a slug, article with one */
export function Blog(props: { lang: Lang; slug?: string }) {
  const t = (zh: string, en: string) => (props.lang === 'zh' ? zh : en)
  const post = createMemo(() => findBlogPost(props.lang, props.slug))

  return (
    <Show when={props.slug} fallback={<BlogList lang={props.lang} />}>
      <Show
        when={post()}
        fallback={
          <div class="doc-page">
            <h1>404</h1>
            <p class="doc-lead">
              {t('这篇文章不存在。', 'This post does not exist.')}{' '}
              <a href={hash(props.lang, 'blog')}>{t('返回博客列表', 'Back to blog')}</a>
            </p>
          </div>
        }
      >
        {current => <BlogPostPage lang={props.lang} post={current()} />}
      </Show>
    </Show>
  )
}