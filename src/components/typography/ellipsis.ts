import { isShallowObject } from '@ew-color-picker/utils'
import type { TooltipPlacement } from '@ew-color-picker/tooltip'

/** 省略后展示完整内容的 Tooltip 配置 / Tooltip config for revealing the full text once truncated */
export interface EllipsisTooltipConfig {
  /** 提示内容，默认取文本内容 / Tooltip content; defaults to the text itself */
  content?: string
  placement?: TooltipPlacement
  /** 显示延迟（毫秒），默认沿用 Tooltip / Show delay in milliseconds; defaults to the Tooltip's */
  showAfter?: number
}

export interface EllipsisConfig {
  /** 最多显示几行，默认 1 / Maximum number of visible rows, defaults to 1 */
  rows?: number
  /**
   * 截断后用 Tooltip 展示完整内容，只在真的溢出时出现
   * Reveal the full text in a Tooltip once truncated; only shown when the text really overflows
   */
  tooltip?: boolean | EllipsisTooltipConfig
}

/** 是否多行省略 / Whether the ellipsis spans multiple rows */
export const isRangedEllipsis = (ellipsis?: boolean | EllipsisConfig): boolean =>
  isShallowObject(ellipsis) && (ellipsis.rows ?? 1) > 1

/** 实际行数，单行返回 1 / Row count, 1 for a single row */
export const ellipsisRows = (ellipsis?: boolean | EllipsisConfig): number =>
  isRangedEllipsis(ellipsis) ? ((ellipsis as EllipsisConfig).rows ?? 2) : 1

/**
 * 解析 Tooltip 配置：未开启省略、或省略里没开 tooltip 时返回 undefined。
 * Resolve the Tooltip config; undefined when the ellipsis is off or no tooltip was requested.
 */
export const ellipsisTooltip = (
  ellipsis?: boolean | EllipsisConfig,
): EllipsisTooltipConfig | undefined => {
  if (!isShallowObject(ellipsis) || !ellipsis.tooltip) return undefined
  return isShallowObject(ellipsis.tooltip) ? ellipsis.tooltip : {}
}
