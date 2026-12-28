import { Markdown } from 'ew-solid-ui'
import changelog from '../../../CHANGELOG.zh-CN.md?raw'

/** 路由标题：.tsx 页面用它代替文件名推导 / Route title for the .tsx page */
export const title = '更新日志'

/** 直接使用仓库根目录的 CHANGELOG，避免文档站再维护一份副本；页面标题由下面的 h1 渲染 */
const body = changelog.replace(/^#\s.*\n+/, '')

export default () => (
  <div class="ew-changelog">
    <h1>更新日志</h1>
    <p class="ew-blog__lead">记录每个版本的新增、变更与升级；完整提交记录见 GitHub 仓库。</p>
    <Markdown content={body} />
    <p>
      <a
        href="https://github.com/ew-solid-ui/ew-solid-ui/blob/main/CHANGELOG.zh-CN.md"
        target="_blank"
        rel="noreferrer"
      >
        查看源文件
      </a>
    </p>
  </div>
)