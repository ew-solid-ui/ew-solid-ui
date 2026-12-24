import { BlogIndex, readPosts } from '../../blog-list'

/** 文章打包成原始文本，元信息由 readPosts 解析 / Posts are bundled as raw text and parsed by readPosts */
const modules = import.meta.glob('./blog/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

export default () => <BlogIndex lang="en" posts={readPosts(modules)} />