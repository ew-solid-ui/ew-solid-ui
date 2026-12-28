import { ComponentsPage } from '../../pages/components'

/** 路由标题：.tsx 页面用它代替文件名推导 / Route title for the .tsx page */
export const title = '组件总览'

/** 中文组件总览只负责传语言 / The Chinese wrapper only passes the locale */
export default () => <ComponentsPage lang="zh" />