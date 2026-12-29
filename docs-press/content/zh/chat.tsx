import { ChatPage } from '../../pages/chat'

/** 路由标题：.tsx 页面用它代替文件名推导 / Route title for the .tsx page */
export const title = 'AI 对话'

/** 中文对话页只负责传语言 / The Chinese wrapper only passes the locale */
export default () => <ChatPage lang="zh" />