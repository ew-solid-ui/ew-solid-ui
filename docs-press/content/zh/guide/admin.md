---
title: 后台方案
description: ew-solid-ui 的一站式后台管理方案：布局、登录与权限、路由联动、CRUD、图表、JSON Schema 表单与异常页
---

一站式后台管理方案：布局、登录与权限、路由联动、CRUD、图表、JSON Schema 表单、代码工作台与异常页开箱即用，样式全部复用 `--ew-*` 令牌。

在线演示：[Admin 在线演示](https://ew-solid-ui.github.io/ew-solid-ui/admin/) 与
[Full 后台在线演示](https://ew-solid-ui.github.io/ew-solid-ui/full/)。

> 后台方案不发 npm：它是一套会随业务持续修改的页面骨架，装成包反而不方便改。示例代码在
> `packages/admin/src`，CLI 生成项目时会把它放进 `src/admin`，import 走 `@/admin`；手动接入已有项目时
> 才需要复制并保持 `ew-solid-ui-admin` 包名。它依赖 `ew-solid-ui` / `ew-solid-pro` / `ew-solid-bits` /
> `ew-solid-charts`；`@solidjs/router` 为可选依赖，仅 `AdminRouter` 需要。

## 01 安装与样式

```bash
# 方式一：CLI 生成项目（推荐）
pnpm create ew-solid-ui my-admin
# 或 npm create ew-solid-ui@latest my-admin
# 加 --no-charts 则不生成图表页与 echarts 依赖

cd my-admin
pnpm install
pnpm dev            # 演示账号 admin / 123456

# 生成的项目把后台方案源码放在 src/admin，import 走 @/admin，可直接修改

# 方式二：在本仓库跑示例
pnpm install
pnpm dev:admin
```

CLI 生成的项目已经写好样式引入与 Provider；手动接入时下面这些依赖与样式都要补齐。

```bash
# 后台方案不发 npm，CLI 安装的是模板
# 需要手动接入已有项目时，复制 packages/admin 并保持包名 ew-solid-ui-admin
pnpm add ew-solid-ui ew-solid-pro ew-solid-bits ew-solid-charts
pnpm add @solidjs/router
```

[CLI 脚手架：完整参数与生成结构](https://ew-solid-ui.github.io/ew-solid-ui/#/zh/cli)

五份样式都要引入；再把 `LocaleProvider` 与 `AdminProvider` 包在应用根节点，toast / confirmDialog 才有宿主。

```tsx
import { LocaleProvider, ThemeProvider, enUS, zhCN } from 'ew-solid-ui'
import { Toasts, ConfirmHost, Notifications } from 'ew-solid-ui'
import { AdminProvider } from 'ew-solid-ui-admin'

import 'ew-solid-ui/styles.css'
import 'ew-solid-pro/styles.css'
import 'ew-solid-bits/styles.css'
import 'ew-solid-charts/styles.css'
import 'ew-solid-ui-admin/styles.css'

export function Root(props: { locale?: 'zh' | 'en' }) {
  return (
    <ThemeProvider>
      <LocaleProvider locale={props.locale === 'en' ? enUS : zhCN}>
        <AdminProvider>
          <App />
        </AdminProvider>
        <Toasts />
        <ConfirmHost />
        <Notifications />
      </LocaleProvider>
    </ThemeProvider>
  )
}
```

## 02 路由与快速开始

`AdminRouter` 内置登录页、登录拦截、路由级权限校验，并根据路由表自动生成菜单、面包屑与多页签。

```tsx
import { createAuth } from 'ew-solid-ui-admin'
import { AdminRouter, type AdminRoute } from 'ew-solid-ui-admin/router'

const auth = createAuth({
  storageKey: 'demo-auth',
  onSignIn: async ({ username, password }) =>
    username === 'admin' && password === '123456'
      ? { name: 'Admin', roles: ['admin'], permissions: ['user:delete'] }
      : null,
})

const routes: AdminRoute[] = [
  {
    path: '/dashboard',
    meta: { title: 'Dashboard', icon: <Icon name="grid" size="sm" /> },
    component: Dashboard,
  },
  {
    path: '/users',
    meta: { title: 'Users', icon: <Icon name="user" size="sm" /> },
    component: UsersPage,
  },
  { path: '/users/new', meta: { title: 'New user', hidden: true }, component: UserForm },
  { path: '/users/:id', meta: { title: 'User detail', hidden: true }, component: UserDetail },
  {
    path: '/system',
    meta: { title: 'System', roles: ['admin'] },
    component: SystemPage,
  },
]

<AdminRouter
  routes={routes}
  auth={auth}
  homePath="/dashboard"
  layout={{ title: 'EW Admin', logo: <Icon name="layers" size="md" /> }}
/>
```

## 03 不绑定路由的布局

`AdminLayout` 本身不依赖路由：导航、高亮、面包屑与页签全部由 props 控制，适合接入自研路由或已有后台。

```tsx
import { AdminLayout } from 'ew-solid-ui-admin'

// 不依赖路由：导航、高亮、面包屑、页签全部由 props 驱动
<AdminLayout
  title="EW Admin"
  navItems={[{ key: '/dashboard', label: 'Dashboard' }]}
  selectedKey="/dashboard"
  onNavigate={key => setActive(key)}
  breadcrumb={[{ title: 'Dashboard' }]}
  user={auth.user()}
  tabs={tabs()}
  activeTabKey={activeKey()}
  onTabChange={setActiveKey}
  onTabClose={closeTab}
>
  <DashboardPage />
</AdminLayout>
```

## 04 CRUD 与页面组件

`CrudTable` 在 `ProTable` 上补新建、编辑、删除与二次确认；`AuthButton` 负责按钮级权限。

```tsx
import { CrudTable, AuthButton } from 'ew-solid-ui-admin'

<CrudTable
  title="Users"
  rowKey={row => row.id}
  columns={[
    { key: 'name', title: 'Name' },
    { key: 'email', title: 'Email' },
    { key: 'role', title: 'Role' },
  ]}
  data={users()}
  onCreate={() => navigate('/users/new')}
  onEdit={row => navigate(`/users/${row.id}/edit`)}
  onDelete={async row => removeUser(row.id)}
  toolbar={
    <AuthButton permissions="user:delete" variant="danger">
      Batch delete
    </AuthButton>
  }
/>
```

## 05 图表、Schema 与代码工作台

`AnalyticsPage` 负责图表卡片栅格，`SchemaFormPage` 复用 `JsonSchemaForm`，`CodeEditorPage` 通过 ready 握手把代码注入内嵌编辑器。

```tsx
import { AnalyticsPage } from 'ew-solid-ui-admin'

<AnalyticsPage
  title="Analytics"
  charts={[
    {
      key: 'visits',
      title: 'Visits',
      type: 'area',
      span: 2,
      categories: ['Mon', 'Tue', 'Wed'],
      series: [{ name: 'Visits', data: [820, 932, 901] }],
    },
    {
      key: 'sources',
      title: 'Sources',
      type: 'donut',
      categories: ['Direct', 'Ads'],
      series: [{ name: 'Orders', data: [58, 27] }],
    },
  ]}
/>
```

```tsx
import { SchemaFormPage } from 'ew-solid-ui-admin'

<SchemaFormPage
  title="Site settings"
  schema={{
    type: 'object',
    required: ['siteName'],
    properties: {
      siteName: { type: 'string', title: 'Site name' },
      theme: { type: 'string', title: 'Theme', enum: ['light', 'dark'] },
      notifications: { type: 'boolean', title: 'Notifications', default: true },
    },
  }}
  uiSchema={{ notifications: { 'ui:widget': 'switch' } }}
  onSubmit={data => save(data)}
/>
```

```tsx
import { CodeEditorPage } from 'ew-solid-ui-admin'

<CodeEditorPage
  title="Code workspace"
  height={560}
  code={{ framework: 'solid-ts', js: sampleCode }}
/>
```

## 06 登录与权限

```tsx
const auth = createAuth({ onSignIn: values => api.login(values) })

auth.user()             // 当前用户，未登录为 null
auth.isAuthenticated()  // 是否已登录
await auth.signIn({ username, password })
auth.signOut()
auth.hasRole('admin')
auth.hasPermission(['user:edit', 'user:delete'])

// 按钮级权限：无权限时不渲染
<AuthButton roles="admin">Danger zone</AuthButton>
```

## 07 国际化

内置文案（登录页、CRUD 操作、权限校验、异常页、编辑器提示）走 `useLocale`，切换 `LocaleProvider` 的 `locale` 即完成中英文切换；业务标题仍由路由表的 `meta.title` 提供。

```tsx
import { LocaleProvider, enUS, zhCN } from 'ew-solid-ui'

// 内置文案（登录页、CRUD 操作、异常页、代码编辑器提示等）随语言包切换
<LocaleProvider locale={lang === 'en' ? enUS : zhCN}>
  <AdminRouter routes={routes} auth={auth} />
</LocaleProvider>

// 业务标题由调用方提供，可配合自己的 i18n 方案
const routes = () => [
  { path: '/users', meta: { title: t('用户管理', 'Users') }, component: UsersPage },
]
```

## 08 API

### AdminRouter

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `routes` | `AdminRoute[]` | — | 路由表，自动生成菜单、面包屑与页签 |
| `auth` | `Auth` | — | `createAuth` 创建的鉴权实例 |
| `loginPath` | `string` | `'/login'` | 登录页路径 |
| `homePath` | `string` | — | 登录后首页，默认第一个可见菜单 |
| `login` | `boolean` | `true` | 关闭内置登录页与登录拦截 |
| `loginExtra` | `JSX.Element` | — | 登录页下方的补充内容 |
| `layout` | `Omit<AdminLayoutProps, ...>` | — | 透传给 `AdminLayout` 的属性 |

### AdminRouteMeta

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `title` | `string` | 菜单、面包屑与页签文案 |
| `icon` | `JSX.Element` | 菜单图标 |
| `hidden` | `boolean` | 不在菜单中展示 |
| `roles` | `string[]` | 需要任意一个角色，不满足时渲染 403 |
| `permissions` | `string[]` | 需要任意一个权限，不满足时渲染 403 |

### AdminLayout

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `navItems` | `MenuItem[]` | 侧栏导航项 |
| `selectedKey / defaultSelectedKey` | `string` | 受控 / 非受控选中项 |
| `onNavigate` | `(key: string) => void` | 导航点击回调 |
| `breadcrumb` | `BreadcrumbItem[]` | 顶栏面包屑 |
| `user / userMenuItems / onUserAction` | `AdminUser \| DropdownItem[] \| Function` | 右上角用户下拉 |
| `themes / themeId / onThemeChange` | `AdminThemeOption[] \| string \| Function` | 主题切换，默认使用内置预设主题 |
| `tabs / activeTabKey / onTabChange / onTabClose` | `AdminTab[] \| string \| Function` | 多页签展示与回调 |
| `siderWidth / siderTheme / collapsed / onCollapse` | `number \| "light" \| "dark" \| boolean \| Function` | 侧栏宽度、主题与折叠 |
| `headerExtra / footer / logo / title` | `JSX.Element \| string` | 顶栏操作、页脚与品牌区 |

### CrudTable

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `columns / data / rowKey` | `TableColumn<T>[] \| T[] \| Function` | 同 `ProTable`，表格主体复用 `DataTable` |
| `onCreate / createText` | `Function \| string` | 工具栏新建按钮 |
| `onEdit / onDelete` | `(row: T) => void` | 行内编辑与删除回调，删除默认二次确认 |
| `deleteConfirm` | `(row: T) => string \| false` | 自定义确认文案，返回 false 跳过确认 |
| `rowActions / toolbar` | `JSX.Element \| Function` | 行内额外操作与工具栏内容 |
| `query / pagination / selectable` | `ProTableProps` | 查询区、分页与多选，全部透传 `ProTable` |

### 页面级组件

| 组件 | 主要属性 | 说明 |
| --- | --- | --- |
| `DashboardPage` | `stats / title / subtitle / children` | 指标卡 + 快捷入口 + 自定义内容 |
| `FormPage` | `ProFormProps` | 标题 + `ProForm`，支持返回与自定义页脚 |
| `DetailPage` | `items / title / onBack / extra` | 描述列表详情页，复用 `ProDescriptions` |
| `ExceptionPage` | `status / onBack / onHome` | 403 / 404 / 500 异常页，复用 `Result` |
| `AnalyticsPage` | `charts / columns` | 图表卡片栅格，图表来自 `ew-solid-charts` |
| `SchemaFormPage` | `schema / uiSchema / uiOrder` | JSON Schema 驱动表单页，复用 `JsonSchemaForm` |
| `CodeEditorPage` | `code / editorUrl / height` | 内嵌在线编辑器并注入代码 |
| `AuthButton` | `roles / permissions` | 按角色或权限显隐的 `Button` |
| `AdminFooter` | `links / copyright / extra` | 页脚友情链接 + 版权，可直接传给 `AdminLayout` 的 footer |

### createAuth

| 字段 / 方法 | 类型 | 说明 |
| --- | --- | --- |
| `storageKey / storage` | `string \| AuthStorage \| false` | 持久化配置，传 false 关闭持久化 |
| `onSignIn / onSignOut` | `Function` | 自定义登录校验与退出回调，可返回 Promise |
| `user / isAuthenticated` | `Accessor` | 当前用户与登录态 |
| `signIn / signOut / setUser` | `Function` | 登录、退出与直接写入用户 |
| `hasRole / hasPermission` | `(value?: string \| string[]) => boolean` | 拥有任意一个角色 / 权限即通过 |

> 自定义登录页时，可直接使用 `LoginPage`，或只借用 `createAuth`；所有页面组件都可单独引入，不强制使用 `AdminRouter`。