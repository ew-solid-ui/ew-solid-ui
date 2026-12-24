---
title: Admin
description: A one-stop admin solution for ew-solid-ui covering layout, auth, route integration, CRUD, charts, JSON Schema forms and exception pages
---

A one-stop admin solution: layout, auth, route integration, CRUD, charts, JSON Schema forms, a code workspace and exception pages, all styled with `--ew-*` tokens.

Live demos: [Admin demo](https://ew-solid-ui.github.io/ew-solid-ui/admin/) and
[Full admin demo](https://ew-solid-ui.github.io/ew-solid-ui/full/).

> The admin package is not published: it is a page skeleton you keep editing, so a template beats an
> installed package. The source lives in `packages/admin/src`; the CLI copies it into `src/admin` with
> `@/admin` imports, and only manual integration needs the `ew-solid-ui-admin` package name. It depends
> on `ew-solid-ui` / `ew-solid-pro` / `ew-solid-bits` / `ew-solid-charts`; `@solidjs/router` is optional
> and only needed by `AdminRouter`.

## 01 Install and styles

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

The generated project already imports the styles and mounts the providers; manual integration needs the
dependencies and style sheets below.

```bash
# 后台方案不发 npm，CLI 安装的是模板
# 需要手动接入已有项目时，复制 packages/admin 并保持包名 ew-solid-ui-admin
pnpm add ew-solid-ui ew-solid-pro ew-solid-bits ew-solid-charts
pnpm add @solidjs/router
```

[CLI scaffold: options and generated structure](https://ew-solid-ui.github.io/ew-solid-ui/#/en/cli)

Import all five style sheets, then wrap the app root with `LocaleProvider` and `AdminProvider` so toast
and confirmDialog have hosts.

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

## 02 Router quick start

`AdminRouter` ships a login page, auth guard and route-level permission checks, and derives menus,
breadcrumbs and tabs from the route table.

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

## 03 Router-free layout

`AdminLayout` does not depend on a router: navigation, highlight, breadcrumbs and tabs are all
prop-driven, so it fits custom routers or existing consoles.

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

## 04 CRUD and page components

`CrudTable` adds create, edit, delete and confirmation to `ProTable`, while `AuthButton` handles
button-level permissions.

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

## 05 Charts, schema and code workspace

`AnalyticsPage` lays out chart cards, `SchemaFormPage` reuses `JsonSchemaForm`, and `CodeEditorPage`
injects code into an embedded editor after a ready handshake.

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

## 06 Auth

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

## 07 i18n

Built-in copy (login, CRUD actions, guards, exception pages, editor hint) goes through `useLocale`, so
switching the `LocaleProvider` locale localizes them; business titles still come from `meta.title`.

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

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `routes` | `AdminRoute[]` | — | Route table; menus, breadcrumbs and tabs are generated |
| `auth` | `Auth` | — | Auth instance from `createAuth` |
| `loginPath` | `string` | `'/login'` | Login route path |
| `homePath` | `string` | — | Home after sign-in; defaults to the first visible menu |
| `login` | `boolean` | `true` | Disable the built-in login page and guard |
| `loginExtra` | `JSX.Element` | — | Extra content under the login form |
| `layout` | `Omit<AdminLayoutProps, ...>` | — | Props forwarded to `AdminLayout` |

### AdminRouteMeta

| Field | Type | Description |
| --- | --- | --- |
| `title` | `string` | Menu, breadcrumb and tab label |
| `icon` | `JSX.Element` | Menu icon |
| `hidden` | `boolean` | Hide from the menu |
| `roles` | `string[]` | Requires any of the roles; otherwise renders 403 |
| `permissions` | `string[]` | Requires any of the permissions; otherwise renders 403 |

### AdminLayout

| Prop | Type | Description |
| --- | --- | --- |
| `navItems` | `MenuItem[]` | Sidebar navigation items |
| `selectedKey / defaultSelectedKey` | `string` | Controlled / uncontrolled selected key |
| `onNavigate` | `(key: string) => void` | Navigation callback |
| `breadcrumb` | `BreadcrumbItem[]` | Header breadcrumb |
| `user / userMenuItems / onUserAction` | `AdminUser \| DropdownItem[] \| Function` | Header user dropdown |
| `themes / themeId / onThemeChange` | `AdminThemeOption[] \| string \| Function` | Theme switcher; defaults to preset themes |
| `tabs / activeTabKey / onTabChange / onTabClose` | `AdminTab[] \| string \| Function` | Multi-tab display and callbacks |
| `siderWidth / siderTheme / collapsed / onCollapse` | `number \| "light" \| "dark" \| boolean \| Function` | Sider width, theme and collapse |
| `headerExtra / footer / logo / title` | `JSX.Element \| string` | Header extra, footer and brand |

### CrudTable

| Prop | Type | Description |
| --- | --- | --- |
| `columns / data / rowKey` | `TableColumn<T>[] \| T[] \| Function` | Same as `ProTable`; the table body reuses `DataTable` |
| `onCreate / createText` | `Function \| string` | Create button in the toolbar |
| `onEdit / onDelete` | `(row: T) => void` | Row edit and delete callbacks; delete asks for confirmation |
| `deleteConfirm` | `(row: T) => string \| false` | Custom confirm text; return false to skip confirmation |
| `rowActions / toolbar` | `JSX.Element \| Function` | Extra row actions and toolbar content |
| `query / pagination / selectable` | `ProTableProps` | Query area, pagination and selection, forwarded to `ProTable` |

### Page components

| Component | Key props | Description |
| --- | --- | --- |
| `DashboardPage` | `stats / title / subtitle / children` | Stat cards, quick actions and custom content |
| `FormPage` | `ProFormProps` | Header + `ProForm` with back and footer slots |
| `DetailPage` | `items / title / onBack / extra` | Descriptions-based detail page reusing `ProDescriptions` |
| `ExceptionPage` | `status / onBack / onHome` | 403 / 404 / 500 pages built on `Result` |
| `AnalyticsPage` | `charts / columns` | Chart card grid, charts from `ew-solid-charts` |
| `SchemaFormPage` | `schema / uiSchema / uiOrder` | JSON-Schema-driven form page reusing `JsonSchemaForm` |
| `CodeEditorPage` | `code / editorUrl / height` | Embedded online editor with code injection |
| `AuthButton` | `roles / permissions` | `Button` gated by roles or permissions |
| `AdminFooter` | `links / copyright / extra` | Footer links and copyright, passed straight to the `AdminLayout` footer slot |

### createAuth

| Field / method | Type | Description |
| --- | --- | --- |
| `storageKey / storage` | `string \| AuthStorage \| false` | Persistence config; pass false to disable |
| `onSignIn / onSignOut` | `Function` | Custom sign-in check and sign-out hook; may return a Promise |
| `user / isAuthenticated` | `Accessor` | Current user and auth state |
| `signIn / signOut / setUser` | `Function` | Sign in, sign out and set the user directly |
| `hasRole / hasPermission` | `(value?: string \| string[]) => boolean` | Passes when any role or permission matches |

> For a custom login page use `LoginPage` directly or borrow `createAuth` alone; every page component
> can be used standalone without `AdminRouter`.