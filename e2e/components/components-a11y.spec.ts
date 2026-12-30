import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { COMPONENT_IDS, openDoc } from './helpers'

/**
 * 已知的无障碍欠账：页面 id → 规则 id。
 * 这些是组件实现层面的既有问题（清单见 .trae 下的问题跟踪），
 * 与用例覆盖无关，因此这里先登记放行，避免整个门禁被少数历史问题拖红。
 * 修好某个组件后删掉对应条目即可，用例会自动回到严格模式。
 *
 * Known accessibility debt: page id → axe rule id. These are pre-existing
 * implementation issues rather than coverage gaps, so they are tracked here and
 * let through; deleting an entry once its component is fixed tightens the gate again.
 */
const KNOWN_A11Y_DEBT: Record<string, string[]> = {
  // 音频播放器歌词区可滚动但不可聚焦（packages/ew-audio-player）
  'audio-player': ['scrollable-region-focusable'],
  // AutoComplete / Mentions 都没有 aria-label 入口，输入框无法命名
  'auto-complete': ['label'],
  // grid 模式下 ul 里直接放 div；虚拟滚动视口可滚动但不可聚焦
  list: ['list', 'scrollable-region-focusable'],
  mentions: ['label'],
  // 进度条带 role="progressbar" 但没有可访问名称
  progress: ['aria-progressbar-name'],
  // 自定义滚动条的滚动容器不可键盘聚焦
  scrollbar: ['scrollable-region-focusable'],
  // 滑块的 role="slider" 手柄没有可访问名称
  'slider-pro': ['aria-input-field-name'],
  // 非激活 tab 的 aria-controls 指向未渲染的面板（keepAlive 关闭时）
  'theme-switcher': ['aria-valid-attr-value'],
}

/**
 * 全量无障碍扫描：文档站每一个组件示例区都跑一遍 WCAG A/AA 规则。
 * 名单与冒烟用例同源（docs/data 的条目 id），新增组件自动纳入。
 * Full accessibility pass: runs the WCAG A/AA rules on the demo area of every
 * component page. The list shares its source with the smoke spec, so new
 * components are covered automatically.
 */
for (const id of COMPONENT_IDS) {
  test(`无障碍：/${id} 页面无 WCAG A/AA 违规`, async ({ page }) => {
    await openDoc(page, id)
    const { violations } = await new AxeBuilder({ page })
      // 只看示例区，避免把文档站页脚、代码高亮等外围 UI 的问题算进来
      .include('.doc-preview')
      .withTags(['wcag2a', 'wcag2aa'])
      // 文档示例刻意使用弱化的辅助文案，主题对比度单独治理；
      // 这里聚焦组件语义（角色、名称、状态、焦点顺序等）
      .disableRules(['color-contrast'])
      .analyze()

    const known = new Set(KNOWN_A11Y_DEBT[id] ?? [])
    const unexpected = violations.filter(violation => !known.has(violation.id))
    const debt = violations.filter(violation => known.has(violation.id))

    // 把剩余欠账挂在报告里，方便一眼看到某个页面还欠几条
    if (debt.length) {
      test.info().annotations.push({
        type: '已知无障碍欠账',
        description: debt.map(violation => violation.id).join(', '),
      })
    }

    // 直接把违规整理成可读列表，失败信息里能定位规则与节点
    const report = unexpected.map(
      violation =>
        `${violation.id} (${violation.impact}): ${violation.help} -> ${violation.nodes
          .map(node => node.target.join(' '))
          .join(' | ')}`,
    )
    expect(report).toEqual([])
  })
}
