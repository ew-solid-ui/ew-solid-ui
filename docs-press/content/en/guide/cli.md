---
title: CLI scaffold
description: Scaffold a runnable Solid.js admin project with create-ew-solid-ui, and what the admin, full, chat and mini templates generate
---

Scaffold a runnable Solid.js admin project in one command: auth, layout, menus and tabs, CRUD and schema forms are wired up; edit `src` directly afterwards.

> The admin package is not published; the CLI installs a template. The generated project keeps the admin source in `src/admin` with `@/admin` imports, so you can rewrite anything.

## 01 Create a project

Without a project name the CLI prompts for it; with a name it only asks about the charts page.

```bash
# 后台方案（默认模板）
pnpm create ew-solid-ui my-admin

# 完整后台：RBAC + 路由缓存 + 业务闭环
pnpm create ew-solid-ui my-console --template full

# 在线 AI 对话
pnpm create ew-solid-ui my-chat --template chat

# 极简起步：一段文案 + 一个按钮
pnpm create ew-solid-ui my-app --template mini

# npm 需要多一个 -- 才能把参数透传给脚手架
npm create ew-solid-ui@latest my-chat -- --template chat

cd my-chat
pnpm install
pnpm dev
```

```bash
$ pnpm create ew-solid-ui my-admin
需要图表页（echarts + ew-solid-charts）？ (Y/n) n

已创建 my-admin

  cd my-admin
  pnpm install
  pnpm dev

演示账号：admin / 123456
```

## 02 Options

| Option | Description |
| --- | --- |
| `<project-name>` | Required; used as the directory name and `package.json` `name`. Lowercase letters, digits, `-`, `_` and `.` only. |
| `--template admin\|full\|chat\|mini` | Pick a template (default `admin`). `full` scaffolds an RBAC console with route cache and a complete business flow; `chat` scaffolds an online AI chat app; `mini` generates a Hello World page with a single button. |
| `--no-charts` | Skip the analytics page and the `ew-solid-charts` / `echarts` dependencies (admin template only). |
| `-h, --help` | Show usage. |

> If the target directory exists and is not empty the CLI stops instead of overwriting; in non-interactive environments it includes the charts page by default. With `npm`, put flags after `--`, e.g. `npm create ew-solid-ui@latest my-chat -- --template chat`.

## 03 Project structure

```text
my-admin
├── src
│   ├── admin/          # 后台方案源码：布局、登录、CRUD、图表、Schema 表单
│   ├── pages/          # 业务页面：Dashboard / Users / UserForm / Settings
│   ├── store/users.ts  # 演示数据，接后端时换成请求
│   ├── main.tsx        # Provider、鉴权、路由表与布局配置
│   └── styles.css
├── index.html
├── package.json
├── tsconfig.json       # @/* 指向 src
└── vite.config.ts
```

Admin capabilities live in `src/admin` and your pages in `src/pages`; delete a page and its route entry in `main.tsx` to drop it.

## 04 Connect your backend

Auth and data are mocked locally: login lives in `onSignIn` inside `main.tsx`, list data in `src/store/users.ts`.

```tsx
// src/main.tsx：把演示登录换成真实接口
const auth = createAuth({
  storageKey: 'ew-admin-auth',
  onSignIn: async values => (await api.login(values)) ?? null,
})

// src/store/users.ts：本地 mock 换成请求
const [users, setUsers] = createSignal<User[]>([])
```

## 05 Add a page

The route table drives the sidebar, breadcrumb and tabs — one `routes` entry adds a page.

```tsx
// src/main.tsx：加一个页面
const routes: AdminRoute[] = [
  {
    path: '/dashboard',
    meta: { title: '仪表盘', icon: <Icon name="grid" size="sm" /> },
    component: Dashboard,
  },
  {
    path: '/orders',
    meta: { title: '订单管理', icon: <Icon name="list" size="sm" /> },
    component: Orders,
  },
]
```

See [the admin guide](https://ew-solid-ui.github.io/ew-solid-ui/#/en/admin) for layout, permissions, CRUD and charts. Dependency versions are injected when the CLI is published, so they always match the library.

## 06 Full admin template (new in CLI 0.0.8)

`--template full` targets real applications: login guards, RBAC roles and permissions, keep-alive route cache, an SWR-style query cache, a mock service layer you can point at a real API, and complete users / orders / products / notifications / settings flows.

```text
my-console
├── src
│   ├── app/            # 路由表、keep-alive 外壳、主题与页面文案
│   ├── auth/           # 登录态、RBAC 角色权限、Can 组件
│   ├── services/       # http 适配层、mock 数据库与业务接口
│   ├── data/           # SWR 查询缓存、页面状态持久化
│   ├── pages/          # 工作台 / 用户 / 订单 / 商品 / 消息 / 设置
│   ├── admin/          # 后台布局与通用页面
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

Demo accounts: `admin / admin123`, `operator / operator123`, `viewer / viewer123`; role differences show up in menus and buttons. To use a real backend, set `USE_MOCK` to false in `src/services/http.ts` and configure `API_BASE`.

See it live on [the full admin demo](https://ew-solid-ui.github.io/ew-solid-ui/full/) with the same demo accounts.

## 07 AI chat template

`--template chat` scaffolds a ready-to-run chat app: conversation list, streaming answers, Markdown rendering, stop / regenerate, export, light-dark and zh/en copy.

```text
my-chat
├── src
│   ├── ChatApp.tsx   # 会话列表 + 消息区 + 输入框的完整实现
│   ├── request.ts    # OpenRouter 流式请求 / 本地演示回复
│   ├── storage.ts    # 会话与设置的 localStorage 持久化
│   ├── i18n.ts       # 中英文案
│   ├── config.ts     # API_KEY / MODEL / BASE_URL
│   └── main.tsx      # Provider 与 toast / confirm 宿主
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

Without a key it runs in demo mode; with a key it talks to the real model. The settings dialog in the top-right also accepts a key, stored in localStorage only.

Pick the model from a dropdown in settings: eight free OpenRouter models (`:free`) are built in, each with a one-line description.

```ts
// src/config.ts：填了 Key 走真实模型，留空则是本地演示回复
export const API_KEY = 'sk-or-v1-...'
export const BASE_URL = 'https://openrouter.ai/api/v1/chat/completions'

// 内置 8 个 OpenRouter 免费模型（:free），页面「设置」里可下拉切换
export const MODELS = [
  { id: 'nvidia/nemotron-3.5-lightning:free', label: 'Nemotron 3.5 Lightning', desc: '速度最快' },
  { id: 'minimax/minimax-m3.1-flash:free', label: 'MiniMax M3.1 Flash', desc: '中文表现好' },
  // ...
]

export const MODEL = MODELS[0].id
```

See it live on [the AI chat page](https://ew-solid-ui.github.io/ew-solid-ui/#/en/chat) — the docs page and the template share one `ChatApp` source.

## 08 Minimal template (new in CLI 0.0.6)

`--template mini` scaffolds the smallest runnable project: a Hello, World heading, one line of copy and a single button. Theme, locale and the toast host are already wired, so you can start writing your own page immediately.

```text
my-app
├── src
│   ├── App.tsx       # 唯一业务文件：Hello, World + 一个按钮
│   ├── main.tsx      # ThemeProvider / LocaleProvider / Toasts
│   └── styles.css    # 居中布局，使用设计令牌
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

No router, auth, charts or extra dependencies — everything starts from `src/App.tsx`. Look at the admin or chat template when you need more.