import { VariablesPage } from '../../pages/variables'

/** 路由标题：.tsx 页面用它代替文件名推导 / Route title for the .tsx page */
export const title = 'Design variables'

/** 英文设计变量页只负责传语言 / The English wrapper only passes the locale */
export default () => <VariablesPage lang="en" />