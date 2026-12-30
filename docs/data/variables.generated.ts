/**
 * 自动生成，请勿手改。
 * AUTO-GENERATED — do not edit by hand.
 *
 * 来源 / Source: src/styles/tokens.css 与各组件 src/components/<name>/<name>.css 的「可定制变量」区块
 * 重新生成 / Regenerate: node scripts/build-variables.mjs
 */

export interface VariableNote {
  zh: string
  en: string
}

export interface VariableRow {
  /** 变量名 / Variable name */
  name: string
  /** 默认值 / Default value */
  value: string
  /** 说明 / Description */
  note?: VariableNote
}

export interface VariableGroup {
  /** 组件目录名，也是文档条目 id / Component directory name, also the docs entry id */
  component: string
  /** 变量所在选择器 / Selector declaring the variables */
  selector: string
  vars: VariableRow[]
}

/** 全局设计令牌 / Global design tokens */
export const globalTokens: VariableRow[] = [
  {
    "name": "--ew-font-sans",
    "value": "-apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif"
  },
  {
    "name": "--ew-font-serif",
    "value": "'Songti SC', 'Noto Serif SC', 'STSong', Georgia, serif"
  },
  {
    "name": "--ew-font-size",
    "value": "14px",
    "note": {
      "zh": "基准字号",
      "en": "Base font size"
    }
  },
  {
    "name": "--ew-font-size-2xs",
    "value": "11px",
    "note": {
      "zh": "极小字：辅助说明",
      "en": "Extra small: helper text"
    }
  },
  {
    "name": "--ew-font-size-xs",
    "value": "12px",
    "note": {
      "zh": "小字：标签、提示",
      "en": "Small: labels, hints"
    }
  },
  {
    "name": "--ew-font-size-sm",
    "value": "13px",
    "note": {
      "zh": "次小字：表单控件",
      "en": "Small: form controls"
    }
  },
  {
    "name": "--ew-font-size-md",
    "value": "15px",
    "note": {
      "zh": "中字：大号控件",
      "en": "Medium: large controls"
    }
  },
  {
    "name": "--ew-font-size-lg",
    "value": "16px",
    "note": {
      "zh": "大字：标题",
      "en": "Large: titles"
    }
  },
  {
    "name": "--ew-font-size-xl",
    "value": "20px"
  },
  {
    "name": "--ew-font-size-2xl",
    "value": "24px"
  },
  {
    "name": "--ew-font-weight-medium",
    "value": "500"
  },
  {
    "name": "--ew-font-weight-semibold",
    "value": "600"
  },
  {
    "name": "--ew-line-height",
    "value": "1.6"
  },
  {
    "name": "--ew-link",
    "value": "var(--ew-accent)",
    "note": {
      "zh": "链接默认色",
      "en": "Link color"
    }
  },
  {
    "name": "--ew-link-hover",
    "value": "var(--ew-accent-strong)",
    "note": {
      "zh": "链接悬停色",
      "en": "Link hover color"
    }
  },
  {
    "name": "--ew-space-1",
    "value": "4px"
  },
  {
    "name": "--ew-space-2",
    "value": "8px"
  },
  {
    "name": "--ew-space-3",
    "value": "12px"
  },
  {
    "name": "--ew-space-4",
    "value": "16px"
  },
  {
    "name": "--ew-space-5",
    "value": "24px"
  },
  {
    "name": "--ew-space-6",
    "value": "32px"
  },
  {
    "name": "--ew-space-7",
    "value": "48px"
  },
  {
    "name": "--ew-layout-header-height",
    "value": "64px"
  },
  {
    "name": "--ew-layout-sider-width",
    "value": "220px"
  },
  {
    "name": "--ew-layout-sider-collapsed-width",
    "value": "64px"
  },
  {
    "name": "--ew-ink",
    "value": "#26221e",
    "note": {
      "zh": "主文字",
      "en": "Primary text"
    }
  },
  {
    "name": "--ew-ink-soft",
    "value": "#4a443e",
    "note": {
      "zh": "次级文字",
      "en": "Secondary text"
    }
  },
  {
    "name": "--ew-muted",
    "value": "#837a70",
    "note": {
      "zh": "弱化文字、占位符",
      "en": "Muted text, placeholder"
    }
  },
  {
    "name": "--ew-on-accent",
    "value": "#fffdf8",
    "note": {
      "zh": "强调色上的文字",
      "en": "Text on accent"
    }
  },
  {
    "name": "--ew-on-dark",
    "value": "#ffffff",
    "note": {
      "zh": "深色媒体面上的文字与叠层",
      "en": "Text and overlays on dark media surfaces"
    }
  },
  {
    "name": "--ew-paper",
    "value": "#f6f2ea",
    "note": {
      "zh": "页面底",
      "en": "Page background"
    }
  },
  {
    "name": "--ew-card",
    "value": "#fffdf8",
    "note": {
      "zh": "卡片、面板底",
      "en": "Card, panel surface"
    }
  },
  {
    "name": "--ew-fill",
    "value": "#f2ece0",
    "note": {
      "zh": "弱填充",
      "en": "Subtle fill"
    }
  },
  {
    "name": "--ew-fill-strong",
    "value": "#e7e1d6",
    "note": {
      "zh": "强填充",
      "en": "Strong fill"
    }
  },
  {
    "name": "--ew-line",
    "value": "#e7e1d6"
  },
  {
    "name": "--ew-line-strong",
    "value": "#d8cfc0"
  },
  {
    "name": "--ew-accent",
    "value": "#9a5b33"
  },
  {
    "name": "--ew-accent-strong",
    "value": "#7d4523"
  },
  {
    "name": "--ew-accent-soft",
    "value": "#f3e6da"
  },
  {
    "name": "--ew-ok",
    "value": "#2f7d5c",
    "note": {
      "zh": "成功",
      "en": "Success"
    }
  },
  {
    "name": "--ew-ok-soft",
    "value": "#e4f1ea"
  },
  {
    "name": "--ew-warn",
    "value": "#a9761d",
    "note": {
      "zh": "警告",
      "en": "Warning"
    }
  },
  {
    "name": "--ew-warn-soft",
    "value": "#fbf0d9"
  },
  {
    "name": "--ew-danger",
    "value": "#b3382c",
    "note": {
      "zh": "危险",
      "en": "Danger"
    }
  },
  {
    "name": "--ew-danger-strong",
    "value": "#93291f"
  },
  {
    "name": "--ew-danger-soft",
    "value": "#fbe7e4"
  },
  {
    "name": "--ew-mask",
    "value": "rgba(38, 34, 30, 0.42)"
  },
  {
    "name": "--ew-text-color",
    "value": "var(--ew-ink)",
    "note": {
      "zh": "主文字",
      "en": "Primary text"
    }
  },
  {
    "name": "--ew-text-color-secondary",
    "value": "var(--ew-ink-soft)",
    "note": {
      "zh": "次级文字",
      "en": "Secondary text"
    }
  },
  {
    "name": "--ew-text-color-tertiary",
    "value": "var(--ew-muted)",
    "note": {
      "zh": "弱化文字",
      "en": "Tertiary text"
    }
  },
  {
    "name": "--ew-surface",
    "value": "var(--ew-card)",
    "note": {
      "zh": "默认面板底",
      "en": "Default surface"
    }
  },
  {
    "name": "--ew-border-color",
    "value": "var(--ew-line)",
    "note": {
      "zh": "默认描边",
      "en": "Default border"
    }
  },
  {
    "name": "--ew-hover-bg",
    "value": "color-mix(in srgb, var(--ew-ink) 6%, transparent)"
  },
  {
    "name": "--ew-active-bg",
    "value": "color-mix(in srgb, var(--ew-ink) 12%, transparent)"
  },
  {
    "name": "--ew-selected-bg",
    "value": "var(--ew-accent-soft)"
  },
  {
    "name": "--ew-disabled-bg",
    "value": "var(--ew-fill)"
  },
  {
    "name": "--ew-disabled-color",
    "value": "var(--ew-muted)"
  },
  {
    "name": "--ew-radius-2xs",
    "value": "2px",
    "note": {
      "zh": "极小：进度条、标记",
      "en": "Tiny: bars, markers"
    }
  },
  {
    "name": "--ew-radius-xs",
    "value": "3px",
    "note": {
      "zh": "小：滚动条滑块",
      "en": "Small: scrollbar thumb"
    }
  },
  {
    "name": "--ew-radius-sm",
    "value": "4px",
    "note": {
      "zh": "控件默认",
      "en": "Default controls"
    }
  },
  {
    "name": "--ew-radius-md",
    "value": "8px"
  },
  {
    "name": "--ew-radius-lg",
    "value": "12px",
    "note": {
      "zh": "卡片、弹层",
      "en": "Cards, popups"
    }
  },
  {
    "name": "--ew-radius-full",
    "value": "999px",
    "note": {
      "zh": "胶囊、开关",
      "en": "Pills, switches"
    }
  },
  {
    "name": "--ew-shadow-sm",
    "value": "0 1px 2px rgba(0, 0, 0, 0.06)"
  },
  {
    "name": "--ew-shadow-md",
    "value": "0 4px 12px rgba(0, 0, 0, 0.08)"
  },
  {
    "name": "--ew-shadow-lg",
    "value": "0 8px 24px rgba(0, 0, 0, 0.12)"
  },
  {
    "name": "--ew-glass-blur",
    "value": "16px",
    "note": {
      "zh": "背景模糊半径",
      "en": "Backdrop blur radius"
    }
  },
  {
    "name": "--ew-glass-saturate",
    "value": "150%",
    "note": {
      "zh": "背景饱和度",
      "en": "Backdrop saturation"
    }
  },
  {
    "name": "--ew-glass-surface",
    "value": "rgba(255, 255, 255, 0.5)",
    "note": {
      "zh": "普通玻璃表面",
      "en": "Regular glass surface"
    }
  },
  {
    "name": "--ew-glass-surface-strong",
    "value": "rgba(255, 255, 255, 0.72)",
    "note": {
      "zh": "浮层玻璃表面",
      "en": "Raised glass surface"
    }
  },
  {
    "name": "--ew-glass-tint",
    "value": "rgba(255, 255, 255, 0.16)",
    "note": {
      "zh": "轻染色层",
      "en": "Light tint layer"
    }
  },
  {
    "name": "--ew-glass-rim",
    "value": "rgba(255, 255, 255, 0.7)",
    "note": {
      "zh": "内圈高光",
      "en": "Inner rim highlight"
    }
  },
  {
    "name": "--ew-glass-rim-outer",
    "value": "rgba(120, 145, 180, 0.2)",
    "note": {
      "zh": "外圈描边",
      "en": "Outer rim border"
    }
  },
  {
    "name": "--ew-glass-specular",
    "value": "rgba(255, 255, 255, 0.55)",
    "note": {
      "zh": "斜向镜面高光",
      "en": "Diagonal specular highlight"
    }
  },
  {
    "name": "--ew-glass-shadow",
    "value": "0 16px 44px -10px rgba(30, 45, 70, 0.18)",
    "note": {
      "zh": "玻璃投影",
      "en": "Glass shadow"
    }
  },
  {
    "name": "--ew-glass-fallback",
    "value": "rgba(255, 255, 255, 0.96)",
    "note": {
      "zh": "不支持模糊时的实色兜底",
      "en": "Opaque fallback when blur is unsupported"
    }
  },
  {
    "name": "--ew-control-sm",
    "value": "28px",
    "note": {
      "zh": "小号控件",
      "en": "Small control"
    }
  },
  {
    "name": "--ew-control-md",
    "value": "36px",
    "note": {
      "zh": "默认控件",
      "en": "Default control"
    }
  },
  {
    "name": "--ew-control-lg",
    "value": "44px",
    "note": {
      "zh": "大号控件",
      "en": "Large control"
    }
  },
  {
    "name": "--ew-duration-fast",
    "value": "0.15s",
    "note": {
      "zh": "颜色、描边等微交互",
      "en": "Micro interactions"
    }
  },
  {
    "name": "--ew-duration-base",
    "value": "0.22s",
    "note": {
      "zh": "位移、展开",
      "en": "Transform, expand"
    }
  },
  {
    "name": "--ew-duration-slow",
    "value": "0.32s",
    "note": {
      "zh": "弹层入场",
      "en": "Popup entrance"
    }
  },
  {
    "name": "--ew-ease",
    "value": "cubic-bezier(0.4, 0, 0.2, 1)",
    "note": {
      "zh": "标准缓动",
      "en": "Standard easing"
    }
  },
  {
    "name": "--ew-z-sticky",
    "value": "10"
  },
  {
    "name": "--ew-z-popover",
    "value": "900"
  },
  {
    "name": "--ew-z-modal",
    "value": "1000"
  },
  {
    "name": "--ew-z-toast",
    "value": "1100"
  },
  {
    "name": "--ew-z-tooltip",
    "value": "3100"
  }
]

/** 组件级可定制变量 / Per-component customizable variables */
export const componentVariables: VariableGroup[] = [
  {
    "component": "affix",
    "selector": ".ew-affix",
    "vars": [
      {
        "name": "--ew-affix-z-index",
        "value": "var(--ew-z-sticky)"
      }
    ]
  },
  {
    "component": "alert",
    "selector": ".ew-alert",
    "vars": [
      {
        "name": "--ew-alert-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-alert-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-alert-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-alert-radius",
        "value": "var(--ew-radius-md)"
      },
      {
        "name": "--ew-alert-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-alert-padding-x",
        "value": "12px"
      }
    ]
  },
  {
    "component": "anchor",
    "selector": ".ew-anchor",
    "vars": [
      {
        "name": "--ew-anchor-font-size",
        "value": "var(--ew-font-size-sm)"
      },
      {
        "name": "--ew-anchor-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-anchor-padding-x",
        "value": "var(--ew-space-3)"
      }
    ]
  },
  {
    "component": "audio-player",
    "selector": ".ew-audio-player-host",
    "vars": [
      {
        "name": "--ew-media-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-media-bar",
        "value": "var(--ew-fill)"
      },
      {
        "name": "--ew-media-bar-active",
        "value": "var(--ew-accent)"
      },
      {
        "name": "--ew-media-text",
        "value": "var(--ew-ink)"
      }
    ]
  },
  {
    "component": "auto-complete",
    "selector": ".ew-auto-complete",
    "vars": [
      {
        "name": "--ew-auto-complete-panel-padding",
        "value": "4px"
      },
      {
        "name": "--ew-auto-complete-panel-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-auto-complete-panel-radius",
        "value": "var(--ew-radius-md)"
      },
      {
        "name": "--ew-auto-complete-panel-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-auto-complete-option-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-auto-complete-option-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-auto-complete-option-radius",
        "value": "var(--ew-radius-sm)"
      },
      {
        "name": "--ew-auto-complete-option-padding-x",
        "value": "10px"
      }
    ]
  },
  {
    "component": "auto-image",
    "selector": ".ew-auto-image",
    "vars": [
      {
        "name": "--ew-auto-image-radius",
        "value": "var(--ew-radius-md)"
      },
      {
        "name": "--ew-auto-image-bg",
        "value": "var(--ew-fill)"
      }
    ]
  },
  {
    "component": "avatar",
    "selector": ".ew-avatar",
    "vars": [
      {
        "name": "--ew-avatar-radius",
        "value": "50%"
      },
      {
        "name": "--ew-avatar-bg",
        "value": "var(--ew-fill-strong)"
      },
      {
        "name": "--ew-avatar-color",
        "value": "var(--ew-ink-soft)"
      }
    ]
  },
  {
    "component": "back-top",
    "selector": ".ew-float-button.ew-back-top",
    "vars": [
      {
        "name": "--ew-back-top-duration",
        "value": "0.2s"
      }
    ]
  },
  {
    "component": "badge",
    "selector": ".ew-badge",
    "vars": [
      {
        "name": "--ew-badge-height",
        "value": "22px"
      },
      {
        "name": "--ew-badge-padding-x",
        "value": "8px"
      },
      {
        "name": "--ew-badge-radius",
        "value": "var(--ew-radius-full)"
      },
      {
        "name": "--ew-badge-bg",
        "value": "var(--ew-accent-soft)"
      },
      {
        "name": "--ew-badge-color",
        "value": "var(--ew-accent-strong)"
      },
      {
        "name": "--ew-badge-font-size",
        "value": "var(--ew-font-size-xs)"
      }
    ]
  },
  {
    "component": "breadcrumb",
    "selector": ".ew-breadcrumb__list",
    "vars": [
      {
        "name": "--ew-breadcrumb-font-size",
        "value": "var(--ew-font-size-sm)"
      },
      {
        "name": "--ew-breadcrumb-color",
        "value": "var(--ew-muted)"
      }
    ]
  },
  {
    "component": "bubble",
    "selector": ".ew-bubble",
    "vars": [
      {
        "name": "--ew-bubble-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-bubble-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-bubble-content-padding-x",
        "value": "14px"
      }
    ]
  },
  {
    "component": "bubble-list",
    "selector": ".ew-bubble-list",
    "vars": [
      {
        "name": "--ew-bubble-list-padding",
        "value": "var(--ew-space-2)"
      },
      {
        "name": "--ew-bubble-list-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-bubble-list-border",
        "value": "var(--ew-line)"
      }
    ]
  },
  {
    "component": "button",
    "selector": ".ewcp-button",
    "vars": [
      {
        "name": "--ew-button-height",
        "value": "var(--ew-control-md)"
      },
      {
        "name": "--ew-button-padding-x",
        "value": "14px"
      },
      {
        "name": "--ew-button-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-button-font-size",
        "value": "var(--ew-font-size)"
      }
    ]
  },
  {
    "component": "calendar",
    "selector": ".ew-calendar",
    "vars": [
      {
        "name": "--ew-calendar-width",
        "value": "320px"
      },
      {
        "name": "--ew-calendar-padding",
        "value": "var(--ew-space-3)"
      },
      {
        "name": "--ew-calendar-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-calendar-radius",
        "value": "var(--ew-radius-lg)"
      },
      {
        "name": "--ew-calendar-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-calendar-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-calendar-font-size",
        "value": "var(--ew-font-size)"
      }
    ]
  },
  {
    "component": "canvas",
    "selector": ".ew-canvas",
    "vars": [
      {
        "name": "--ew-canvas-radius",
        "value": "var(--ew-radius-md)"
      },
      {
        "name": "--ew-canvas-bg",
        "value": "var(--ew-fill)"
      },
      {
        "name": "--ew-canvas-overlay-bg",
        "value": "color-mix(in srgb, var(--ew-card) 72%, transparent)"
      },
      {
        "name": "--ew-canvas-hint-color",
        "value": "var(--ew-muted)"
      }
    ]
  },
  {
    "component": "card",
    "selector": ".ew-card",
    "vars": [
      {
        "name": "--ew-card-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-card-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-card-radius",
        "value": "var(--ew-radius-lg)"
      },
      {
        "name": "--ew-card-padding-x",
        "value": "16px",
        "note": {
          "zh": "头部 / 内容 / 底部横向内边距",
          "en": "Inline padding of header, body and actions"
        }
      },
      {
        "name": "--ew-card-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-card-color",
        "value": "var(--ew-ink)"
      }
    ]
  },
  {
    "component": "carousel",
    "selector": ".ew-carousel",
    "vars": [
      {
        "name": "--ew-carousel-bg",
        "value": "var(--ew-fill)"
      },
      {
        "name": "--ew-carousel-radius",
        "value": "var(--ew-radius-md)"
      },
      {
        "name": "--ew-carousel-arrow-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-carousel-arrow-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-carousel-dot-bg",
        "value": "var(--ew-card)"
      }
    ]
  },
  {
    "component": "cascader",
    "selector": ".ew-cascader",
    "vars": [
      {
        "name": "--ew-cascader-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-cascader-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-cascader-radius",
        "value": "var(--ew-radius-sm)"
      },
      {
        "name": "--ew-cascader-height",
        "value": "var(--ew-control-md)"
      },
      {
        "name": "--ew-cascader-padding-x",
        "value": "12px"
      },
      {
        "name": "--ew-cascader-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-cascader-color",
        "value": "var(--ew-ink)"
      }
    ]
  },
  {
    "component": "checkbox",
    "selector": ".ewcp-checkbox",
    "vars": [
      {
        "name": "--ew-checkbox-color",
        "value": "var(--ew-ink-soft)"
      }
    ]
  },
  {
    "component": "chip",
    "selector": ".ew-chip",
    "vars": [
      {
        "name": "--ew-chip-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-chip-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-chip-radius",
        "value": "var(--ew-radius-full)"
      },
      {
        "name": "--ew-chip-padding-x",
        "value": "12px"
      },
      {
        "name": "--ew-chip-font-size",
        "value": "var(--ew-font-size-sm)"
      },
      {
        "name": "--ew-chip-color",
        "value": "var(--ew-ink-soft)"
      }
    ]
  },
  {
    "component": "code-block",
    "selector": ".ew-code-block",
    "vars": [
      {
        "name": "--ew-code-block-bg",
        "value": "var(--ew-fill)"
      },
      {
        "name": "--ew-code-block-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-code-block-radius",
        "value": "var(--ew-radius-md)"
      },
      {
        "name": "--ew-code-block-padding-x",
        "value": "14px",
        "note": {
          "zh": "代码区横向内边距",
          "en": "Inline padding of the code area"
        }
      },
      {
        "name": "--ew-code-block-font-size",
        "value": "var(--ew-font-size-sm)"
      },
      {
        "name": "--ew-code-block-color",
        "value": "var(--ew-ink)"
      }
    ]
  },
  {
    "component": "code-editor",
    "selector": ".ew-code-editor",
    "vars": [
      {
        "name": "--ew-code-editor-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-code-editor-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-code-editor-radius",
        "value": "var(--ew-radius-md)"
      },
      {
        "name": "--ew-code-editor-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-code-editor-placeholder",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-code-editor-accent",
        "value": "var(--ew-accent)"
      },
      {
        "name": "--ew-code-editor-padding-x",
        "value": "14px"
      },
      {
        "name": "--ew-code-editor-padding-y",
        "value": "12px"
      },
      {
        "name": "--ew-code-editor-font-size",
        "value": "var(--ew-font-size-sm)"
      },
      {
        "name": "--ew-code-editor-min-height",
        "value": "200px"
      }
    ]
  },
  {
    "component": "collapse",
    "selector": ".ew-collapse",
    "vars": [
      {
        "name": "--ew-collapse-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-collapse-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-collapse-radius",
        "value": "var(--ew-radius-md)"
      },
      {
        "name": "--ew-collapse-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-collapse-color",
        "value": "var(--ew-ink)"
      }
    ]
  },
  {
    "component": "color-picker",
    "selector": ".ew-color-field",
    "vars": [
      {
        "name": "--ew-color-picker-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-color-picker-color",
        "value": "var(--ew-ink)"
      }
    ]
  },
  {
    "component": "confirm",
    "selector": ".ew-confirm",
    "vars": [
      {
        "name": "--ew-confirm-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-confirm-color",
        "value": "var(--ew-ink)"
      }
    ]
  },
  {
    "component": "control-panel",
    "selector": ".ew-control-panel",
    "vars": [
      {
        "name": "--ew-control-panel-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-control-panel-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-control-panel-radius",
        "value": "var(--ew-radius-lg)"
      },
      {
        "name": "--ew-control-panel-label",
        "value": "var(--ew-ink-soft)"
      },
      {
        "name": "--ew-control-panel-heading",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-control-panel-value",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-control-panel-kbd-bg",
        "value": "var(--ew-fill)"
      },
      {
        "name": "--ew-control-panel-kbd-border",
        "value": "var(--ew-line-strong)"
      }
    ]
  },
  {
    "component": "conversations",
    "selector": ".ew-conversations",
    "vars": [
      {
        "name": "--ew-conversations-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-conversations-color",
        "value": "var(--ew-ink)"
      }
    ]
  },
  {
    "component": "date-picker",
    "selector": ".ew-date-picker, .ew-time-picker",
    "vars": [
      {
        "name": "--ew-date-picker-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-date-picker-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-date-picker-radius",
        "value": "var(--ew-radius-sm)"
      },
      {
        "name": "--ew-date-picker-height",
        "value": "var(--ew-control-md)"
      },
      {
        "name": "--ew-date-picker-padding-x",
        "value": "12px"
      },
      {
        "name": "--ew-date-picker-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-date-picker-color",
        "value": "var(--ew-ink)"
      }
    ]
  },
  {
    "component": "descriptions",
    "selector": ".ew-descriptions",
    "vars": [
      {
        "name": "--ew-descriptions-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-descriptions-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-descriptions-color",
        "value": "var(--ew-ink)"
      }
    ]
  },
  {
    "component": "divider",
    "selector": ".ew-divider",
    "vars": [
      {
        "name": "--ew-divider-color",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-divider-label-color",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-divider-font-size",
        "value": "var(--ew-font-size-sm)"
      }
    ]
  },
  {
    "component": "drawer",
    "selector": ".ew-drawer",
    "vars": [
      {
        "name": "--ew-drawer-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-drawer-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-drawer-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-drawer-padding-x",
        "value": "16px"
      }
    ]
  },
  {
    "component": "dropdown",
    "selector": ".ew-dropdown",
    "vars": [
      {
        "name": "--ew-dropdown-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-dropdown-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-dropdown-radius",
        "value": "var(--ew-radius-md)"
      },
      {
        "name": "--ew-dropdown-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-dropdown-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-dropdown-min-width",
        "value": "160px"
      },
      {
        "name": "--ew-dropdown-padding",
        "value": "4px"
      },
      {
        "name": "--ew-dropdown-item-radius",
        "value": "var(--ew-radius-sm)"
      }
    ]
  },
  {
    "component": "empty",
    "selector": ".ew-empty",
    "vars": [
      {
        "name": "--ew-empty-color",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-empty-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-empty-padding-y",
        "value": "var(--ew-space-6)"
      },
      {
        "name": "--ew-empty-padding-x",
        "value": "var(--ew-space-4)"
      },
      {
        "name": "--ew-empty-gap",
        "value": "var(--ew-space-2)"
      }
    ]
  },
  {
    "component": "field",
    "selector": ".ew-field",
    "vars": [
      {
        "name": "--ew-field-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-field-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-field-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-field-radius",
        "value": "var(--ew-radius-sm)"
      },
      {
        "name": "--ew-field-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-field-height",
        "value": "var(--ew-control-md)"
      },
      {
        "name": "--ew-field-padding-x",
        "value": "12px"
      },
      {
        "name": "--ew-field-textarea-control-min-height",
        "value": "80px",
        "note": {
          "zh": "文本域外壳最小高度",
          "en": "Textarea shell min height"
        }
      },
      {
        "name": "--ew-field-textarea-min-height",
        "value": "70px",
        "note": {
          "zh": "文本域输入区最小高度",
          "en": "Textarea input min height"
        }
      },
      {
        "name": "--ew-field-textarea-padding",
        "value": "8px 10px",
        "note": {
          "zh": "文本域外壳内边距",
          "en": "Textarea shell padding"
        }
      }
    ]
  },
  {
    "component": "float-button",
    "selector": ".ew-float-button",
    "vars": [
      {
        "name": "--ew-float-button-size",
        "value": "44px"
      },
      {
        "name": "--ew-float-button-radius-circle",
        "value": "var(--ew-radius-full)"
      },
      {
        "name": "--ew-float-button-radius-square",
        "value": "var(--ew-radius-md)"
      }
    ]
  },
  {
    "component": "form",
    "selector": ".ew-form",
    "vars": [
      {
        "name": "--ew-form-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-form-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-form-label-color",
        "value": "var(--ew-ink-soft)"
      }
    ]
  },
  {
    "component": "icon",
    "selector": ".ew-icon",
    "vars": [
      {
        "name": "--ew-icon-color",
        "value": "currentColor"
      }
    ]
  },
  {
    "component": "icon-text",
    "selector": ".ew-icon-text",
    "vars": [
      {
        "name": "--ew-icon-text-gap",
        "value": "6px",
        "note": {
          "zh": "图标与文字间距",
          "en": "Gap between icon and text"
        }
      },
      {
        "name": "--ew-icon-text-font-size",
        "value": "var(--ew-font-size)",
        "note": {
          "zh": "字号",
          "en": "Font size"
        }
      }
    ]
  },
  {
    "component": "image",
    "selector": ".ew-image",
    "vars": [
      {
        "name": "--ew-image-bg",
        "value": "var(--ew-fill)"
      },
      {
        "name": "--ew-image-color",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-image-border",
        "value": "var(--ew-line-strong)"
      },
      {
        "name": "--ew-image-radius",
        "value": "var(--ew-radius-sm)"
      },
      {
        "name": "--ew-image-fallback-size",
        "value": "18px",
        "note": {
          "zh": "空态 / 回退态文字字号",
          "en": "Empty and fallback text size"
        }
      }
    ]
  },
  {
    "component": "input-otp",
    "selector": ".ew-otp",
    "vars": [
      {
        "name": "--ew-otp-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-otp-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-otp-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-otp-radius",
        "value": "var(--ew-radius-md)"
      },
      {
        "name": "--ew-otp-font-size",
        "value": "var(--ew-font-size-lg)"
      },
      {
        "name": "--ew-otp-cell-width",
        "value": "42px"
      },
      {
        "name": "--ew-otp-cell-height",
        "value": "48px"
      }
    ]
  },
  {
    "component": "kbd",
    "selector": ".ew-kbd, .ew-kbd__key",
    "vars": [
      {
        "name": "--ew-kbd-font",
        "value": "ui-monospace, SFMono-Regular, Menlo, Consolas, \"Liberation Mono\", monospace"
      },
      {
        "name": "--ew-kbd-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-kbd-border",
        "value": "var(--ew-line-strong)"
      },
      {
        "name": "--ew-kbd-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-kbd-font-size",
        "value": "var(--ew-font-size-xs)"
      },
      {
        "name": "--ew-kbd-height",
        "value": "22px"
      },
      {
        "name": "--ew-kbd-padding",
        "value": "0 6px"
      }
    ]
  },
  {
    "component": "layout",
    "selector": ".ew-layout",
    "vars": [
      {
        "name": "--ew-layout-bg",
        "value": "var(--ew-paper)"
      },
      {
        "name": "--ew-layout-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-layout-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-layout-panel-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-layout-border",
        "value": "var(--ew-line)"
      }
    ]
  },
  {
    "component": "list",
    "selector": ".ew-list",
    "vars": [
      {
        "name": "--ew-list-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-list-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-list-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-list-radius",
        "value": "var(--ew-radius-md)"
      },
      {
        "name": "--ew-list-fill",
        "value": "var(--ew-fill)"
      },
      {
        "name": "--ew-list-padding-y",
        "value": "12px"
      },
      {
        "name": "--ew-list-padding-x",
        "value": "16px"
      }
    ]
  },
  {
    "component": "loading-overlay",
    "selector": ".ew-loading-overlay",
    "vars": [
      {
        "name": "--ew-loading-overlay-bg",
        "value": "color-mix(in srgb, var(--ew-card) 82%, transparent)"
      },
      {
        "name": "--ew-loading-overlay-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-loading-overlay-radius",
        "value": "inherit"
      },
      {
        "name": "--ew-loading-overlay-blur",
        "value": "2px"
      },
      {
        "name": "--ew-loading-overlay-track",
        "value": "var(--ew-line-strong)"
      },
      {
        "name": "--ew-loading-overlay-fill",
        "value": "var(--ew-accent)"
      },
      {
        "name": "--ew-loading-overlay-error",
        "value": "var(--ew-danger)"
      }
    ]
  },
  {
    "component": "markdown",
    "selector": ".ew-markdown",
    "vars": [
      {
        "name": "--ew-markdown-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-markdown-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-markdown-link-color",
        "value": "var(--ew-accent-strong)"
      },
      {
        "name": "--ew-markdown-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-markdown-fill",
        "value": "var(--ew-fill)"
      },
      {
        "name": "--ew-markdown-radius",
        "value": "var(--ew-radius-md)"
      },
      {
        "name": "--ew-markdown-code-radius",
        "value": "var(--ew-radius-sm)"
      },
      {
        "name": "--ew-markdown-h1-size",
        "value": "22px",
        "note": {
          "zh": "各级标题字号，可直接在 .ew-markdown 上覆写",
          "en": "Heading sizes per level; override them directly on .ew-markdown"
        }
      },
      {
        "name": "--ew-markdown-h2-size",
        "value": "19px"
      },
      {
        "name": "--ew-markdown-h3-size",
        "value": "var(--ew-font-size-lg)"
      },
      {
        "name": "--ew-markdown-h4-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-markdown-h5-size",
        "value": "var(--ew-font-size-sm)"
      }
    ]
  },
  {
    "component": "masonry",
    "selector": ".ew-masonry",
    "vars": [
      {
        "name": "--ew-masonry-duration",
        "value": "0.3s",
        "note": {
          "zh": "条目位移动效",
          "en": "Item movement transition"
        }
      },
      {
        "name": "--ew-masonry-ease",
        "value": "cubic-bezier(0.215, 0.61, 0.355, 1)"
      }
    ]
  },
  {
    "component": "mentions",
    "selector": ".ew-mentions",
    "vars": [
      {
        "name": "--ew-mentions-bg",
        "value": "var(--ew-card)",
        "note": {
          "zh": "面板底色",
          "en": "Panel background"
        }
      },
      {
        "name": "--ew-mentions-border",
        "value": "var(--ew-line)",
        "note": {
          "zh": "面板描边",
          "en": "Panel border color"
        }
      },
      {
        "name": "--ew-mentions-radius",
        "value": "var(--ew-radius-md)",
        "note": {
          "zh": "面板圆角",
          "en": "Panel radius"
        }
      },
      {
        "name": "--ew-mentions-option-bg",
        "value": "transparent",
        "note": {
          "zh": "选项底色",
          "en": "Option background"
        }
      },
      {
        "name": "--ew-mentions-option-color",
        "value": "var(--ew-ink)",
        "note": {
          "zh": "选项文字色",
          "en": "Option text color"
        }
      },
      {
        "name": "--ew-mentions-option-font-size",
        "value": "var(--ew-font-size)",
        "note": {
          "zh": "选项字号",
          "en": "Option font size"
        }
      },
      {
        "name": "--ew-mentions-option-radius",
        "value": "var(--ew-radius-sm)",
        "note": {
          "zh": "选项圆角",
          "en": "Option radius"
        }
      },
      {
        "name": "--ew-mentions-option-padding-x",
        "value": "10px",
        "note": {
          "zh": "选项横向内边距",
          "en": "Option horizontal padding"
        }
      }
    ]
  },
  {
    "component": "menu",
    "selector": ".ew-menu",
    "vars": [
      {
        "name": "--ew-menu-color",
        "value": "var(--ew-ink)",
        "note": {
          "zh": "根文字色",
          "en": "Root text color"
        }
      },
      {
        "name": "--ew-menu-font-size",
        "value": "var(--ew-font-size)",
        "note": {
          "zh": "根字号",
          "en": "Root font size"
        }
      },
      {
        "name": "--ew-menu-item-bg",
        "value": "transparent",
        "note": {
          "zh": "菜单项底色",
          "en": "Item background"
        }
      },
      {
        "name": "--ew-menu-item-color",
        "value": "var(--ew-ink)",
        "note": {
          "zh": "菜单项文字色",
          "en": "Item text color"
        }
      },
      {
        "name": "--ew-menu-item-font-size",
        "value": "var(--ew-font-size)",
        "note": {
          "zh": "菜单项字号",
          "en": "Item font size"
        }
      },
      {
        "name": "--ew-menu-item-radius",
        "value": "var(--ew-radius-sm)",
        "note": {
          "zh": "菜单项圆角",
          "en": "Item radius"
        }
      },
      {
        "name": "--ew-menu-item-padding-x",
        "value": "12px",
        "note": {
          "zh": "菜单项横向内边距",
          "en": "Item horizontal padding"
        }
      },
      {
        "name": "--ew-menu-item-padding-y",
        "value": "8px",
        "note": {
          "zh": "菜单项纵向内边距",
          "en": "Item vertical padding"
        }
      }
    ]
  },
  {
    "component": "modal",
    "selector": ".ew-modal",
    "vars": [
      {
        "name": "--ew-modal-bg",
        "value": "var(--ew-card)",
        "note": {
          "zh": "弹窗底色",
          "en": "Dialog background"
        }
      },
      {
        "name": "--ew-modal-color",
        "value": "var(--ew-ink)",
        "note": {
          "zh": "弹窗文字色",
          "en": "Dialog text color"
        }
      },
      {
        "name": "--ew-modal-border",
        "value": "var(--ew-line)",
        "note": {
          "zh": "头尾分隔线颜色",
          "en": "Header and footer divider color"
        }
      },
      {
        "name": "--ew-modal-radius",
        "value": "var(--ew-radius-lg)",
        "note": {
          "zh": "弹窗圆角",
          "en": "Dialog radius"
        }
      },
      {
        "name": "--ew-modal-title-font-size",
        "value": "var(--ew-font-size-lg)",
        "note": {
          "zh": "标题字号",
          "en": "Title font size"
        }
      },
      {
        "name": "--ew-modal-padding-x",
        "value": "18px",
        "note": {
          "zh": "头/体/尾横向内边距",
          "en": "Horizontal padding of header, body and footer"
        }
      },
      {
        "name": "--ew-modal-close-size",
        "value": "28px",
        "note": {
          "zh": "关闭按钮尺寸",
          "en": "Close button size"
        }
      },
      {
        "name": "--ew-modal-close-radius",
        "value": "var(--ew-radius-sm)",
        "note": {
          "zh": "关闭按钮圆角",
          "en": "Close button radius"
        }
      },
      {
        "name": "--ew-modal-close-bg",
        "value": "transparent",
        "note": {
          "zh": "关闭按钮底色",
          "en": "Close button background"
        }
      },
      {
        "name": "--ew-modal-close-color",
        "value": "var(--ew-muted)",
        "note": {
          "zh": "关闭按钮图标色",
          "en": "Close button icon color"
        }
      }
    ]
  },
  {
    "component": "notification",
    "selector": ".ew-notification",
    "vars": [
      {
        "name": "--ew-notification-bg",
        "value": "var(--ew-card)",
        "note": {
          "zh": "卡片底色",
          "en": "Card background"
        }
      },
      {
        "name": "--ew-notification-border",
        "value": "var(--ew-line)",
        "note": {
          "zh": "卡片描边",
          "en": "Card border color"
        }
      },
      {
        "name": "--ew-notification-radius",
        "value": "var(--ew-radius-md)",
        "note": {
          "zh": "卡片圆角",
          "en": "Card radius"
        }
      },
      {
        "name": "--ew-notification-color",
        "value": "var(--ew-ink)",
        "note": {
          "zh": "卡片文字色",
          "en": "Card text color"
        }
      },
      {
        "name": "--ew-notification-font-size",
        "value": "var(--ew-font-size)",
        "note": {
          "zh": "卡片字号",
          "en": "Card font size"
        }
      },
      {
        "name": "--ew-notification-padding-x",
        "value": "var(--ew-space-4)",
        "note": {
          "zh": "横向内边距",
          "en": "Horizontal padding"
        }
      },
      {
        "name": "--ew-notification-padding-y",
        "value": "var(--ew-space-3)",
        "note": {
          "zh": "纵向内边距",
          "en": "Vertical padding"
        }
      }
    ]
  },
  {
    "component": "number-input",
    "selector": ".ew-number-field",
    "vars": [
      {
        "name": "--ew-number-input-bg",
        "value": "var(--ew-card)",
        "note": {
          "zh": "输入框底色",
          "en": "Input background"
        }
      },
      {
        "name": "--ew-number-input-border",
        "value": "var(--ew-line)",
        "note": {
          "zh": "输入框描边",
          "en": "Input border color"
        }
      },
      {
        "name": "--ew-number-input-color",
        "value": "var(--ew-ink)",
        "note": {
          "zh": "输入框文字色",
          "en": "Input text color"
        }
      },
      {
        "name": "--ew-number-input-font-size",
        "value": "var(--ew-font-size)",
        "note": {
          "zh": "输入框字号",
          "en": "Input font size"
        }
      }
    ]
  },
  {
    "component": "pagination",
    "selector": ".ew-pagination",
    "vars": [
      {
        "name": "--ew-pagination-font-size",
        "value": "var(--ew-font-size-sm)",
        "note": {
          "zh": "根字号",
          "en": "Root font size"
        }
      },
      {
        "name": "--ew-pagination-padding-x",
        "value": "4px",
        "note": {
          "zh": "根横向内边距",
          "en": "Root horizontal padding"
        }
      },
      {
        "name": "--ew-pagination-btn-size",
        "value": "32px",
        "note": {
          "zh": "页码按钮方形尺寸",
          "en": "Page button square size"
        }
      },
      {
        "name": "--ew-pagination-btn-font-size",
        "value": "var(--ew-font-size-sm)",
        "note": {
          "zh": "页码按钮字号",
          "en": "Page button font size"
        }
      },
      {
        "name": "--ew-pagination-btn-padding-x",
        "value": "8px",
        "note": {
          "zh": "页码按钮横向内边距",
          "en": "Page button horizontal padding"
        }
      }
    ]
  },
  {
    "component": "pc-mob-data",
    "selector": ".ew-pc-mob-data",
    "vars": [
      {
        "name": "--ew-pc-mob-data-color",
        "value": "var(--ew-ink)",
        "note": {
          "zh": "根文字色",
          "en": "Root text color"
        }
      },
      {
        "name": "--ew-pc-mob-data-font-size",
        "value": "var(--ew-font-size)",
        "note": {
          "zh": "根字号",
          "en": "Root font size"
        }
      },
      {
        "name": "--ew-pc-mob-data-card-padding-x",
        "value": "12px",
        "note": {
          "zh": "移动端卡片横向内边距",
          "en": "Mobile card horizontal padding"
        }
      }
    ]
  },
  {
    "component": "popover",
    "selector": ".ew-popover",
    "vars": [
      {
        "name": "--ew-popover-bg",
        "value": "var(--ew-card)",
        "note": {
          "zh": "卡片底色",
          "en": "Card background"
        }
      },
      {
        "name": "--ew-popover-border",
        "value": "var(--ew-line)",
        "note": {
          "zh": "卡片描边",
          "en": "Card border color"
        }
      },
      {
        "name": "--ew-popover-radius",
        "value": "var(--ew-radius-md)",
        "note": {
          "zh": "卡片圆角",
          "en": "Card radius"
        }
      },
      {
        "name": "--ew-popover-color",
        "value": "var(--ew-ink)",
        "note": {
          "zh": "卡片文字色",
          "en": "Card text color"
        }
      },
      {
        "name": "--ew-popover-font-size",
        "value": "var(--ew-font-size)",
        "note": {
          "zh": "卡片字号",
          "en": "Card font size"
        }
      },
      {
        "name": "--ew-popover-min-width",
        "value": "160px",
        "note": {
          "zh": "卡片最小宽度",
          "en": "Card min width"
        }
      },
      {
        "name": "--ew-popover-padding-x",
        "value": "12px",
        "note": {
          "zh": "卡片横向内边距",
          "en": "Card horizontal padding"
        }
      },
      {
        "name": "--ew-popover-padding-y",
        "value": "10px",
        "note": {
          "zh": "卡片纵向内边距",
          "en": "Card vertical padding"
        }
      }
    ]
  },
  {
    "component": "progress",
    "selector": ".ew-progress",
    "vars": [
      {
        "name": "--ew-progress-color",
        "value": "var(--ew-accent)",
        "note": {
          "zh": "进度色",
          "en": "Progress color"
        }
      },
      {
        "name": "--ew-progress-font-size",
        "value": "var(--ew-font-size-sm)",
        "note": {
          "zh": "根字号",
          "en": "Root font size"
        }
      },
      {
        "name": "--ew-progress-text-color",
        "value": "var(--ew-ink-soft)",
        "note": {
          "zh": "根文字色",
          "en": "Root text color"
        }
      },
      {
        "name": "--ew-progress-track-bg",
        "value": "var(--ew-fill-strong)",
        "note": {
          "zh": "轨道底色",
          "en": "Track background"
        }
      },
      {
        "name": "--ew-progress-track-height",
        "value": "8px",
        "note": {
          "zh": "轨道高度",
          "en": "Track height"
        }
      },
      {
        "name": "--ew-progress-stroke-width",
        "value": "8",
        "note": {
          "zh": "环形线宽",
          "en": "Ring stroke width"
        }
      },
      {
        "name": "--ew-progress-track-radius",
        "value": "var(--ew-radius-full)",
        "note": {
          "zh": "轨道圆角",
          "en": "Track radius"
        }
      }
    ]
  },
  {
    "component": "prompts",
    "selector": ".ew-prompts",
    "vars": [
      {
        "name": "--ew-prompts-color",
        "value": "var(--ew-ink)",
        "note": {
          "zh": "根文字色",
          "en": "Root text color"
        }
      },
      {
        "name": "--ew-prompts-item-border",
        "value": "var(--ew-line)",
        "note": {
          "zh": "卡片描边",
          "en": "Card border color"
        }
      },
      {
        "name": "--ew-prompts-item-radius",
        "value": "var(--ew-radius-md)",
        "note": {
          "zh": "卡片圆角",
          "en": "Card radius"
        }
      },
      {
        "name": "--ew-prompts-item-color",
        "value": "var(--ew-ink)",
        "note": {
          "zh": "卡片文字色",
          "en": "Card text color"
        }
      },
      {
        "name": "--ew-prompts-item-padding-x",
        "value": "12px",
        "note": {
          "zh": "卡片横向内边距",
          "en": "Card horizontal padding"
        }
      },
      {
        "name": "--ew-prompts-item-padding-y",
        "value": "10px",
        "note": {
          "zh": "卡片纵向内边距",
          "en": "Card vertical padding"
        }
      }
    ]
  },
  {
    "component": "qrcode",
    "selector": ".ew-qrcode",
    "vars": [
      {
        "name": "--ew-qrcode-bg",
        "value": "var(--ew-card)",
        "note": {
          "zh": "二维码底色",
          "en": "QR code background"
        }
      },
      {
        "name": "--ew-qrcode-radius",
        "value": "var(--ew-radius-md)",
        "note": {
          "zh": "二维码圆角",
          "en": "QR code radius"
        }
      }
    ]
  },
  {
    "component": "radio",
    "selector": ".ew-radio",
    "vars": [
      {
        "name": "--ew-radio-color",
        "value": "var(--ew-ink)",
        "note": {
          "zh": "文字色",
          "en": "Text color"
        }
      },
      {
        "name": "--ew-radio-font-size",
        "value": "var(--ew-font-size)",
        "note": {
          "zh": "字号",
          "en": "Font size"
        }
      },
      {
        "name": "--ew-radio-min-height",
        "value": "22px",
        "note": {
          "zh": "最小高度",
          "en": "Min height"
        }
      },
      {
        "name": "--ew-radio-dot-size",
        "value": "16px",
        "note": {
          "zh": "圆点尺寸",
          "en": "Dot size"
        }
      },
      {
        "name": "--ew-radio-dot-bg",
        "value": "var(--ew-card)",
        "note": {
          "zh": "圆点底色",
          "en": "Dot background"
        }
      },
      {
        "name": "--ew-radio-dot-border",
        "value": "var(--ew-line-strong)",
        "note": {
          "zh": "圆点描边",
          "en": "Dot border color"
        }
      },
      {
        "name": "--ew-radio-dot-radius",
        "value": "50%",
        "note": {
          "zh": "圆点圆角",
          "en": "Dot radius"
        }
      }
    ]
  },
  {
    "component": "rate",
    "selector": ".ew-rate",
    "vars": [
      {
        "name": "--ew-rate-size",
        "value": "22px",
        "note": {
          "zh": "星星尺寸",
          "en": "Star size"
        }
      },
      {
        "name": "--ew-rate-item-bg",
        "value": "transparent",
        "note": {
          "zh": "星星按钮底色",
          "en": "Star button background"
        }
      },
      {
        "name": "--ew-rate-item-padding",
        "value": "2px",
        "note": {
          "zh": "星星按钮内边距",
          "en": "Star button padding"
        }
      }
    ]
  },
  {
    "component": "read-aloud",
    "selector": ".ew-read-aloud",
    "vars": [
      {
        "name": "--ew-read-aloud-progress-width",
        "value": "56px"
      },
      {
        "name": "--ew-read-aloud-progress-height",
        "value": "3px"
      }
    ]
  },
  {
    "component": "result",
    "selector": ".ew-result",
    "vars": [
      {
        "name": "--ew-result-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-result-padding-x",
        "value": "var(--ew-space-4)"
      },
      {
        "name": "--ew-result-code-size",
        "value": "56px",
        "note": {
          "zh": "状态码字号",
          "en": "Status-code font size"
        }
      }
    ]
  },
  {
    "component": "rich-text-editor",
    "selector": ".ew-rich-text-editor",
    "vars": [
      {
        "name": "--ew-rich-text-editor-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-rich-text-editor-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-rich-text-editor-radius",
        "value": "var(--ew-radius-md)"
      },
      {
        "name": "--ew-rich-text-editor-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-rich-text-editor-placeholder",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-rich-text-editor-accent",
        "value": "var(--ew-accent)"
      },
      {
        "name": "--ew-rich-text-editor-padding-x",
        "value": "12px"
      },
      {
        "name": "--ew-rich-text-editor-padding-y",
        "value": "10px"
      },
      {
        "name": "--ew-rich-text-editor-font-size",
        "value": "var(--ew-font-size-sm)"
      },
      {
        "name": "--ew-rich-text-editor-min-height",
        "value": "160px"
      }
    ]
  },
  {
    "component": "scrollbar",
    "selector": ".ew-scrollbar",
    "vars": [
      {
        "name": "--ew-scrollbar-size",
        "value": "6px"
      },
      {
        "name": "--ew-scrollbar-thumb",
        "value": "var(--ew-line-strong)"
      },
      {
        "name": "--ew-scrollbar-thumb-hover",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-scrollbar-thumb-radius",
        "value": "999px"
      },
      {
        "name": "--ew-scrollbar-bar-offset",
        "value": "2px"
      }
    ]
  },
  {
    "component": "segmented",
    "selector": ".ew-segmented",
    "vars": [
      {
        "name": "--ew-segmented-bg",
        "value": "var(--ew-fill)"
      },
      {
        "name": "--ew-segmented-radius",
        "value": "var(--ew-radius-md)"
      },
      {
        "name": "--ew-segmented-font-size",
        "value": "var(--ew-font-size)"
      }
    ]
  },
  {
    "component": "select",
    "selector": ".ew-select-host",
    "vars": [
      {
        "name": "--ew-select-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-select-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-select-radius",
        "value": "var(--ew-radius-sm)"
      },
      {
        "name": "--ew-select-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-select-height",
        "value": "var(--ew-control-md)"
      },
      {
        "name": "--ew-select-padding-x",
        "value": "var(--ew-space-3)"
      }
    ]
  },
  {
    "component": "sender",
    "selector": ".ew-sender",
    "vars": [
      {
        "name": "--ew-sender-radius",
        "value": "var(--ew-radius-lg)"
      },
      {
        "name": "--ew-sender-padding-x",
        "value": "var(--ew-space-3)"
      },
      {
        "name": "--ew-chat-sender-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-chat-sender-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-chat-sender-focus",
        "value": "var(--ew-accent)"
      }
    ]
  },
  {
    "component": "share-poster",
    "selector": ".ew-share-poster",
    "vars": [
      {
        "name": "--ew-share-poster-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-share-poster-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-share-poster-radius",
        "value": "var(--ew-radius-lg)"
      },
      {
        "name": "--ew-share-poster-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-share-poster-padding",
        "value": "var(--ew-space-4)"
      }
    ]
  },
  {
    "component": "skeleton",
    "selector": ".ew-skeleton",
    "vars": [
      {
        "name": "--ew-skeleton-radius",
        "value": "var(--ew-radius-sm)"
      },
      {
        "name": "--ew-skeleton-fill",
        "value": "var(--ew-fill)"
      },
      {
        "name": "--ew-skeleton-fill-strong",
        "value": "var(--ew-fill-strong)"
      }
    ]
  },
  {
    "component": "slider",
    "selector": ".ew-slider",
    "vars": [
      {
        "name": "--ew-slider-height",
        "value": "4px"
      },
      {
        "name": "--ew-slider-radius",
        "value": "var(--ew-radius-full)"
      },
      {
        "name": "--ew-slider-fill",
        "value": "var(--ew-accent)"
      },
      {
        "name": "--ew-slider-track",
        "value": "var(--ew-line-strong)"
      }
    ]
  },
  {
    "component": "slider-captcha",
    "selector": ".ew-slider-captcha",
    "vars": [
      {
        "name": "--ew-slider-captcha-bg",
        "value": "var(--ew-fill)"
      },
      {
        "name": "--ew-slider-captcha-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-slider-captcha-radius",
        "value": "var(--ew-radius-md)"
      },
      {
        "name": "--ew-slider-captcha-track-height",
        "value": "40px"
      },
      {
        "name": "--ew-slider-captcha-track-bg",
        "value": "var(--ew-fill)"
      },
      {
        "name": "--ew-slider-captcha-track-border",
        "value": "var(--ew-line-strong)"
      },
      {
        "name": "--ew-slider-captcha-track-radius",
        "value": "var(--ew-radius-sm)"
      }
    ]
  },
  {
    "component": "slider-pro",
    "selector": ".ew-slider-pro",
    "vars": [
      {
        "name": "--ew-slider-pro-height",
        "value": "14px"
      },
      {
        "name": "--ew-slider-pro-rail-height",
        "value": "4px"
      },
      {
        "name": "--ew-slider-pro-radius",
        "value": "var(--ew-radius-full)"
      },
      {
        "name": "--ew-slider-pro-rail-bg",
        "value": "var(--ew-fill-strong)"
      },
      {
        "name": "--ew-slider-pro-track-bg",
        "value": "var(--ew-accent)"
      }
    ]
  },
  {
    "component": "space",
    "selector": ".ew-space",
    "vars": [
      {
        "name": "--ew-space-split-color",
        "value": "var(--ew-line-strong)"
      }
    ]
  },
  {
    "component": "spin",
    "selector": ".ew-spin",
    "vars": [
      {
        "name": "--ew-spin-color",
        "value": "var(--ew-accent)"
      },
      {
        "name": "--ew-spin-font-size",
        "value": "var(--ew-font-size-sm)"
      },
      {
        "name": "--ew-spin-size",
        "value": "24px"
      }
    ]
  },
  {
    "component": "splitter",
    "selector": ".ew-splitter",
    "vars": [
      {
        "name": "--ew-splitter-radius",
        "value": "var(--ew-radius-md)"
      },
      {
        "name": "--ew-splitter-bar-color",
        "value": "var(--ew-line)"
      }
    ]
  },
  {
    "component": "statistic",
    "selector": ".ew-statistic",
    "vars": [
      {
        "name": "--ew-statistic-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-statistic-value-font-size",
        "value": "var(--ew-font-size-2xl)"
      }
    ]
  },
  {
    "component": "suggestion",
    "selector": ".ew-suggestion",
    "vars": [
      {
        "name": "--ew-suggestion-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-suggestion-radius",
        "value": "var(--ew-radius-full)"
      },
      {
        "name": "--ew-suggestion-color",
        "value": "var(--ew-accent-strong)"
      },
      {
        "name": "--ew-suggestion-font-size",
        "value": "var(--ew-font-size-xs)"
      }
    ]
  },
  {
    "component": "switch",
    "selector": ".ew-switch",
    "vars": [
      {
        "name": "--ew-switch-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-switch-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-switch-text-color",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-switch-text-font-size",
        "value": "var(--ew-font-size-sm)"
      },
      {
        "name": "--ew-switch-track-bg",
        "value": "var(--ew-line-strong)"
      },
      {
        "name": "--ew-switch-track-height",
        "value": "22px"
      },
      {
        "name": "--ew-switch-track-radius",
        "value": "var(--ew-radius-full)"
      },
      {
        "name": "--ew-switch-track-padding",
        "value": "2px"
      },
      {
        "name": "--ew-switch-thumb-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-switch-thumb-size",
        "value": "18px"
      }
    ]
  },
  {
    "component": "table",
    "selector": ".ew-table",
    "vars": [
      {
        "name": "--ew-table-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-table-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-table-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-table-head-bg",
        "value": "var(--ew-fill)"
      },
      {
        "name": "--ew-table-head-color",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-table-head-font-size",
        "value": "var(--ew-font-size-xs)"
      },
      {
        "name": "--ew-table-head-padding-y",
        "value": "10px"
      },
      {
        "name": "--ew-table-head-padding-x",
        "value": "12px"
      },
      {
        "name": "--ew-table-cell-padding",
        "value": "12px"
      }
    ]
  },
  {
    "component": "tabs",
    "selector": ".ew-tabs",
    "vars": [
      {
        "name": "--ew-tabs-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-tabs-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-tabs-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-tabs-tab-bg",
        "value": "transparent"
      },
      {
        "name": "--ew-tabs-tab-color",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-tabs-tab-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-tabs-tab-padding",
        "value": "9px 14px"
      },
      {
        "name": "--ew-tabs-tab-radius",
        "value": "0"
      },
      {
        "name": "--ew-tabs-close-bg",
        "value": "transparent"
      },
      {
        "name": "--ew-tabs-close-color",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-tabs-close-radius",
        "value": "var(--ew-radius-sm)"
      }
    ]
  },
  {
    "component": "tag",
    "selector": ".ew-tag",
    "vars": [
      {
        "name": "--ew-tag-color",
        "value": "var(--ew-accent)"
      },
      {
        "name": "--ew-tag-on-color",
        "value": "var(--ew-on-dark)",
        "note": {
          "zh": "solid 彩色标签上的文字色",
          "en": "Text color on colored solid tags"
        }
      },
      {
        "name": "--ew-tag-text-color",
        "value": "var(--ew-ink-soft)"
      },
      {
        "name": "--ew-tag-bg",
        "value": "var(--ew-fill)"
      },
      {
        "name": "--ew-tag-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-tag-font-size",
        "value": "var(--ew-font-size-xs)"
      },
      {
        "name": "--ew-tag-radius",
        "value": "var(--ew-radius-sm)"
      },
      {
        "name": "--ew-tag-height",
        "value": "24px"
      },
      {
        "name": "--ew-tag-padding-x",
        "value": "8px"
      }
    ]
  },
  {
    "component": "theme-switcher",
    "selector": ".ew-theme-switcher",
    "vars": [
      {
        "name": "--ew-theme-switcher-size",
        "value": "18px"
      },
      {
        "name": "--ew-theme-switcher-gap",
        "value": "var(--ew-space-2)"
      },
      {
        "name": "--ew-theme-switcher-dot",
        "value": "var(--ew-accent)"
      },
      {
        "name": "--ew-theme-switcher-dot-border",
        "value": "var(--ew-line-strong)"
      }
    ]
  },
  {
    "component": "timeline",
    "selector": ".ew-timeline",
    "vars": [
      {
        "name": "--ew-timeline-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-timeline-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-timeline-line",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-timeline-dot-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-timeline-dot-border",
        "value": "var(--ew-accent)"
      },
      {
        "name": "--ew-timeline-dot-color",
        "value": "var(--ew-accent)"
      },
      {
        "name": "--ew-timeline-time-color",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-timeline-time-font-size",
        "value": "var(--ew-font-size-xs)"
      },
      {
        "name": "--ew-timeline-body-color",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-timeline-body-font-size",
        "value": "var(--ew-font-size-sm)"
      }
    ]
  },
  {
    "component": "toast",
    "selector": ".ew-toaster",
    "vars": [
      {
        "name": "--ew-toaster-radius",
        "value": "var(--ew-radius-full)"
      },
      {
        "name": "--ew-toaster-padding",
        "value": "9px 16px"
      },
      {
        "name": "--ew-toaster-font-size",
        "value": "var(--ew-font-size-sm)"
      },
      {
        "name": "--ew-toaster-min-width",
        "value": "0"
      },
      {
        "name": "--ew-toaster-max-width",
        "value": "min(92vw, 520px)"
      },
      {
        "name": "--ew-toaster-offset",
        "value": "16px"
      },
      {
        "name": "--ew-toaster-horizontal-offset",
        "value": "16px"
      },
      {
        "name": "--ew-toaster-icon-size",
        "value": "14px"
      },
      {
        "name": "--ew-toaster-shadow",
        "value": "var(--ew-shadow-md)"
      }
    ]
  },
  {
    "component": "tooltip",
    "selector": ".ew-tooltip-popper.ewcp-tooltip",
    "vars": [
      {
        "name": "--ew-tooltip-radius",
        "value": "var(--ew-radius-sm)"
      },
      {
        "name": "--ew-tooltip-font-size",
        "value": "var(--ew-font-size-xs)"
      },
      {
        "name": "--ew-tooltip-font-family",
        "value": "var(--ew-font-sans)"
      },
      {
        "name": "--ew-tooltip-padding",
        "value": "6px 10px"
      },
      {
        "name": "--ew-tooltip-max-width",
        "value": "320px"
      }
    ]
  },
  {
    "component": "tour",
    "selector": ".ew-tour",
    "vars": [
      {
        "name": "--ew-tour-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-tour-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-tour-muted-color",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-tour-mask",
        "value": "var(--ew-mask)"
      },
      {
        "name": "--ew-tour-panel-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-tour-panel-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-tour-panel-radius",
        "value": "var(--ew-radius-md)"
      },
      {
        "name": "--ew-tour-panel-padding",
        "value": "var(--ew-space-4)"
      },
      {
        "name": "--ew-tour-spotlight-radius",
        "value": "var(--ew-radius-md)"
      },
      {
        "name": "--ew-tour-description-color",
        "value": "var(--ew-ink-soft)"
      },
      {
        "name": "--ew-tour-description-font-size",
        "value": "var(--ew-font-size-sm)"
      }
    ]
  },
  {
    "component": "transfer",
    "selector": ".ew-transfer",
    "vars": [
      {
        "name": "--ew-transfer-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-transfer-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-transfer-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-transfer-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-transfer-radius",
        "value": "var(--ew-radius-md)"
      },
      {
        "name": "--ew-transfer-header-bg",
        "value": "var(--ew-fill)"
      },
      {
        "name": "--ew-transfer-header-padding",
        "value": "8px 12px"
      },
      {
        "name": "--ew-transfer-search-padding",
        "value": "8px 12px 0"
      },
      {
        "name": "--ew-transfer-item-radius",
        "value": "var(--ew-radius-sm)"
      },
      {
        "name": "--ew-transfer-item-padding",
        "value": "6px 8px"
      },
      {
        "name": "--ew-transfer-count-color",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-transfer-description-color",
        "value": "var(--ew-muted)"
      }
    ]
  },
  {
    "component": "tree",
    "selector": ".ew-tree",
    "vars": [
      {
        "name": "--ew-tree-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-tree-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-tree-row-height",
        "value": "32px"
      },
      {
        "name": "--ew-tree-row-radius",
        "value": "var(--ew-radius-sm)"
      },
      {
        "name": "--ew-tree-row-padding-x",
        "value": "8px"
      },
      {
        "name": "--ew-tree-switcher-color",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-tree-switcher-radius",
        "value": "var(--ew-radius-sm)"
      },
      {
        "name": "--ew-tree-icon-color",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-tree-empty-color",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-tree-empty-font-size",
        "value": "var(--ew-font-size-sm)"
      }
    ]
  },
  {
    "component": "tree-select",
    "selector": ".ew-tree-select",
    "vars": [
      {
        "name": "--ew-tree-select-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-tree-select-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-tree-select-height",
        "value": "var(--ew-control-md)"
      },
      {
        "name": "--ew-tree-select-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-tree-select-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-tree-select-radius",
        "value": "var(--ew-radius-sm)"
      },
      {
        "name": "--ew-tree-select-padding",
        "value": "0 30px 0 12px"
      },
      {
        "name": "--ew-tree-select-placeholder-color",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-tree-select-arrow-color",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-tree-select-clear-bg",
        "value": "var(--ew-fill)"
      },
      {
        "name": "--ew-tree-select-clear-color",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-tree-select-panel-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-tree-select-panel-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-tree-select-panel-radius",
        "value": "var(--ew-radius-md)"
      },
      {
        "name": "--ew-tree-select-panel-padding",
        "value": "6px"
      }
    ]
  },
  {
    "component": "typography",
    "selector": ".ew-typography",
    "vars": [
      {
        "name": "--ew-typography-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-typography-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-typography-code-bg",
        "value": "var(--ew-fill)"
      },
      {
        "name": "--ew-typography-code-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-typography-code-radius",
        "value": "var(--ew-radius-sm)"
      },
      {
        "name": "--ew-typography-mark-bg",
        "value": "var(--ew-warn-soft)"
      },
      {
        "name": "--ew-typography-mark-radius",
        "value": "var(--ew-radius-2xs)"
      },
      {
        "name": "--ew-typography-link-color",
        "value": "var(--ew-link)"
      }
    ]
  },
  {
    "component": "upload",
    "selector": ".ew-upload",
    "vars": [
      {
        "name": "--ew-upload-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-upload-font-size",
        "value": "var(--ew-font-size)"
      },
      {
        "name": "--ew-upload-dragger-bg",
        "value": "var(--ew-fill)"
      },
      {
        "name": "--ew-upload-dragger-border",
        "value": "var(--ew-line-strong)"
      },
      {
        "name": "--ew-upload-dragger-color",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-upload-dragger-radius",
        "value": "var(--ew-radius-md)"
      },
      {
        "name": "--ew-upload-dragger-padding",
        "value": "var(--ew-space-5) var(--ew-space-4)"
      },
      {
        "name": "--ew-upload-drag-text-color",
        "value": "var(--ew-ink-soft)"
      },
      {
        "name": "--ew-upload-hint-color",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-upload-hint-font-size",
        "value": "var(--ew-font-size-xs)"
      },
      {
        "name": "--ew-upload-item-bg",
        "value": "var(--ew-card)"
      },
      {
        "name": "--ew-upload-item-border",
        "value": "var(--ew-line)"
      },
      {
        "name": "--ew-upload-item-radius",
        "value": "var(--ew-radius-sm)"
      },
      {
        "name": "--ew-upload-item-padding",
        "value": "8px 10px"
      },
      {
        "name": "--ew-upload-status-color",
        "value": "var(--ew-muted)"
      }
    ]
  },
  {
    "component": "video-player",
    "selector": ".ew-video-player-host",
    "vars": [
      {
        "name": "--ew-media-bg",
        "value": "#111",
        "note": {
          "zh": "播放器固定使用深色媒体面板，与页面主题无关",
          "en": "Always-dark media surface, independent of page theme"
        }
      },
      {
        "name": "--ew-media-bar",
        "value": "color-mix(in srgb, var(--ew-on-dark) 28%, transparent)"
      },
      {
        "name": "--ew-media-bar-active",
        "value": "var(--ew-accent)"
      },
      {
        "name": "--ew-media-text",
        "value": "var(--ew-on-dark)"
      },
      {
        "name": "--ew-media-radius",
        "value": "var(--ew-radius-md)"
      }
    ]
  },
  {
    "component": "watermark",
    "selector": ".ew-watermark",
    "vars": [
      {
        "name": "--ew-watermark-z-index",
        "value": "9999"
      }
    ]
  },
  {
    "component": "welcome",
    "selector": ".ew-welcome",
    "vars": [
      {
        "name": "--ew-welcome-color",
        "value": "var(--ew-ink)"
      },
      {
        "name": "--ew-welcome-padding",
        "value": "var(--ew-space-6) var(--ew-space-4)"
      },
      {
        "name": "--ew-welcome-icon-bg",
        "value": "var(--ew-accent-soft)"
      },
      {
        "name": "--ew-welcome-icon-color",
        "value": "var(--ew-accent-strong)"
      },
      {
        "name": "--ew-welcome-icon-radius",
        "value": "var(--ew-radius-full)"
      },
      {
        "name": "--ew-welcome-title-font-size",
        "value": "var(--ew-font-size-xl)"
      },
      {
        "name": "--ew-welcome-description-color",
        "value": "var(--ew-muted)"
      },
      {
        "name": "--ew-welcome-description-font-size",
        "value": "var(--ew-font-size)"
      }
    ]
  }
]
