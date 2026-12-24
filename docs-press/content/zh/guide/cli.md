---
title: CLI 脚手架
description: 用 create-ew-solid-ui 一条命令生成可运行的 Solid.js 后台项目，以及 admin、full、chat、mini 四套模板各自生成什么
---

一条命令生成可运行的 Solid.js 后台项目：登录、布局、菜单与页签、CRUD、Schema 表单都已接好，生成后直接在 `src` 目录里改。

> 后台方案本身不发 npm，CLI 安装的是模板：生成项目会把后台方案源码放进 `src/admin`，import 走 `@/admin`，可以随意修改。

## 01 创建项目

不传项目名时会交互询问；传了项目名则只询问是否需要图表页。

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

## 02 参数

| 参数 | 说明 |
| --- | --- |
| `<项目名>` | 必填，同时作为目录名与 `package.json` 的 `name`；只允许小写字母、数字、`-`、`_` 和 `.`。 |
| `--template admin\|full\|chat\|mini` | 选择模板，默认 `admin`；`full` 生成带 RBAC、路由缓存与完整业务闭环的后台，`chat` 生成在线 AI 对话项目，`mini` 只生成一个 Hello World 页面与一个按钮。 |
| `--no-charts` | 不生成数据分析页，也不安装 `ew-solid-charts` 与 `echarts`（仅 `admin` 模板）。 |
| `-h, --help` | 查看用法。 |

> 目标目录已存在且不为空时会直接报错，不会覆盖已有文件；非交互环境（如 CI）默认包含图表页。用 `npm` 时参数要写在 `--` 之后，例如 `npm create ew-solid-ui@latest my-chat -- --template chat`。

## 03 生成的项目结构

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

后台方案的能力都在 `src/admin`，业务页面在 `src/pages`；不需要的页面直接删掉，同时删掉 `main.tsx` 里对应的路由项即可。

## 04 接入后端

鉴权与数据都是本地模拟：登录逻辑在 `main.tsx` 的 `onSignIn`，列表数据在 `src/store/users.ts`。

```tsx
// src/main.tsx：把演示登录换成真实接口
const auth = createAuth({
  storageKey: 'ew-admin-auth',
  onSignIn: async values => (await api.login(values)) ?? null,
})

// src/store/users.ts：本地 mock 换成请求
const [users, setUsers] = createSignal<User[]>([])
```

## 05 新增页面

路由表驱动侧边菜单、面包屑与页签，加一条 `routes` 配置就多一个页面。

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

更多布局、权限、CRUD 与图表能力见 [后台方案](https://ew-solid-ui.github.io/ew-solid-ui/#/zh/admin) 一页。依赖版本由 CLI 发布时注入，始终与当前组件库版本对齐。

## 06 完整后台模板（CLI 0.0.8 新增）

`--template full` 面向真实业务：登录拦截、RBAC 角色与权限、keep-alive 路由缓存、SWR 查询缓存、可切换真实接口的 Mock 服务层，用户 / 订单 / 商品 / 消息 / 设置形成完整闭环。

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

演示账号 `admin / admin123`、`operator / operator123`、`viewer / viewer123`；角色差异直接体现在菜单与按钮上。接后端时把 `src/services/http.ts` 的 `USE_MOCK` 改为 false，并配置 `API_BASE`。

在线效果见 [完整后台演示](https://ew-solid-ui.github.io/ew-solid-ui/full/)，演示账号同上。

## 07 在线对话模板

`--template chat` 生成一个开箱即用的在线对话应用：会话列表、流式回答、Markdown 渲染、停止与重新生成、导出、深浅色与中英文案都已接好。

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

没有配置 Key 时是本地演示模式，填了 Key 直接走真实模型；页面右上角的「设置」也能临时填写，只存在浏览器 localStorage。

模型在「设置」里下拉选择，内置 8 个 OpenRouter 免费模型（`:free`），每个都带一句说明。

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

在线效果见 [AI 在线对话](https://ew-solid-ui.github.io/ew-solid-ui/#/zh/chat)，它与生成的模板共用同一份 `ChatApp` 源码。

## 08 极简模板（CLI 0.0.6 新增）

`--template mini` 只生成最小可运行工程：一个 Hello, World 标题、一行说明和一个按钮，主题、语言与 toast 宿主已经接好，适合从零开始写自己的页面。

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

没有路由、登录、图表和额外依赖，全部业务都从 `src/App.tsx` 开始；需要更多能力时再参考 admin 或 chat 模板。