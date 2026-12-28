import { PlaygroundPage } from '../../pages/playground'

/** 路由标题：.tsx 页面用它代替文件名推导 / Route title for the .tsx page */
export const title = 'Playground'

/** 英文 Playground 只负责传语言 / The English wrapper only passes the locale */
export default () => <PlaygroundPage lang="en" />