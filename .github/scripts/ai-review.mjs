// 用 OpenAI 兼容接口做 PR 审查，供应商由仓库变量决定，默认 DeepSeek。
// Reviews a PR through any OpenAI-compatible chat API; the provider comes from repo variables.
// 用法 / usage: node .github/scripts/ai-review.mjs prompt.md
import { readFile, writeFile } from 'node:fs/promises'

const apiKey = process.env.AI_API_KEY
const baseUrl = (process.env.AI_BASE_URL || 'https://api.deepseek.com/v1').replace(/\/+$/, '')
const model = process.env.AI_MODEL || 'deepseek-chat'
const promptFile = process.argv[2] ?? 'prompt.md'

if (!apiKey) {
  console.error('缺少 AI_API_KEY / missing AI_API_KEY')
  process.exit(1)
}

const prompt = await readFile(promptFile, 'utf8')
const response = await fetch(`${baseUrl}/chat/completions`, {
  method: 'POST',
  headers: {
    'content-type': 'application/json',
    authorization: `Bearer ${apiKey}`,
  },
  body: JSON.stringify({
    model,
    messages: [
      { role: 'system', content: '你是严格的代码审查者，只输出 Markdown 审查结果，不要额外解释。' },
      { role: 'user', content: prompt },
    ],
    temperature: 0.2,
    max_tokens: 2000,
    stream: false,
  }),
})

if (!response.ok) {
  console.error(`AI 接口返回 ${response.status} / request failed`)
  console.error((await response.text()).slice(0, 800))
  process.exit(1)
}

const data = await response.json()
const text = data?.choices?.[0]?.message?.content?.trim()
if (!text) {
  console.error('AI 没有返回内容 / empty completion')
  process.exit(0)
}

await writeFile('review.md', `${text}\n`)
console.log(`review.md 已写入 / written, ${text.length} chars`)