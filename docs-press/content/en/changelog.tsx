import { Markdown } from 'ew-solid-ui'
import changelog from '../../../CHANGELOG.md?raw'

/** 路由标题：.tsx 页面用它代替文件名推导 / Route title for the .tsx page */
export const title = 'Changelog'

/** 直接使用仓库根目录的 CHANGELOG，避免文档站再维护一份副本；页面标题由下面的 h1 渲染 */
const body = changelog.replace(/^#\s.*\n+/, '')

export default () => (
  <div class="ew-changelog">
    <h1>Changelog</h1>
    <p class="ew-blog__lead">
      New features, changes and upgrades per release. See the GitHub repository for the full commit
      history.
    </p>
    <Markdown content={body} />
    <p>
      <a
        href="https://github.com/ew-solid-ui/ew-solid-ui/blob/main/CHANGELOG.md"
        target="_blank"
        rel="noreferrer"
      >
        View source
      </a>
    </p>
  </div>
)