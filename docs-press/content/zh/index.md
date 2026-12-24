---
layout: home
title: ew-solid-ui
hero:
  name: ew-solid-ui
  text: Solid.js 组件库
  tagline: 用 ew-solid-press 构建的官网试点站
  actions:
    - text: 试点验证什么
      link: /guide/pilot
      theme: primary
    - text: Button 组件页
      link: /components/button
      theme: secondary
features:
  - title: 直接复用组件数据
    details: 试点读的是现有文档站同一份 DocEntry 数据，demo 与 props 只有一个来源。
  - title: 路由预渲染
    details: 每个组件页都是真实路径并产出独立 HTML，静态托管上可以直接访问深层链接。
  - title: 本地搜索
    details: 搜索走构建期生成的 minisearch 索引。
---

## 这是什么

这是试点站，不是正式官网。它把 `docs/data` 里的 `basic` 与 `data` 两组通过
`componentDocs.dataDir` 挂起来，目的就是找出 ew-solid-press 与手写站点还不一致的地方。