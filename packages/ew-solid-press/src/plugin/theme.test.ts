import { describe, expect, it } from 'vitest'
import { themeModuleSource } from './index'

/**
 * 主题虚拟模块的顺序回归：入口必须先求值，theme.css 必须最后注入。
 * 顺序反过来时，入口里的组件库样式会落在主题样式之后，同特异性的主题规则就会输掉级联。
 * Order regression for the theme virtual module: the entry must evaluate first and theme.css must
 * come last. Reversed, the library styles imported by the entry land after the theme styles and win
 * same-specificity conflicts.
 */
describe('themeModuleSource', () => {
  it('同时配置 entry 与 css 时，入口在前、样式表在后', () => {
    const source = themeModuleSource({
      entry: '/site/theme/index.ts',
      css: '/site/theme/styles.css',
    })

    expect(source.split('\n')).toEqual([
      'export * from "/site/theme/index.ts"',
      'import "/site/theme/styles.css"',
    ])
  })

  it('只配置 entry 时不额外注入样式表', () => {
    const source = themeModuleSource({ entry: '/site/theme/index.ts' })

    expect(source).toBe('export * from "/site/theme/index.ts"')
    expect(source).not.toContain('import ')
  })

  it('window 风格的路径统一成正斜杠', () => {
    const source = themeModuleSource({
      entry: 'C:\\site\\theme\\index.ts',
      css: 'C:\\site\\theme\\styles.css',
    })

    expect(source).not.toContain('\\')
  })
})
