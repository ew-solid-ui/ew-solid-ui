import { UseExamplesPage } from '../../pages/use-examples'

/** 路由标题：.tsx 页面用它代替文件名推导 / Route title for the .tsx page */
export const title = '使用案例'

/** 中文使用案例页只负责传语言 / The Chinese wrapper only passes the locale */
export default () => <UseExamplesPage lang="zh" />