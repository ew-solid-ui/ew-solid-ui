---
title: 试点验证什么
description: ew-solid-press 试点的范围，以及它必须回答的问题
---

试点把 `docs/data` 里的组件数据整体挂进来（`basic`、`data`、`form`、`layout`、`feedback`、`ai`、`media`、
`charts`、`bits`、`pro` 十组，共 110 个组件）。如果这些组件在这套站点里的渲染结果与手写站一致，
后面的全量迁移基本就是机械工作。

## 验证清单

- `componentDocs.dataDir` 能否零改动接受现有的 `DocEntry` 文件
- 内联 demo（`demo: () => <Button />`）能否渲染，代码块与 `since` 角标是否正常
- `props` 表能否原样输出，版本角标是否显示
- 本地搜索能否按组件名命中，中英文是否各建一份索引
- 搜索属性名（如 `loadingIcon`）能否命中组件页并跳到 API 锚点
- 主题切换器能否给出全部 6 套预设、品牌色面板与明暗模式，且刷新后仍记得选择
- `/components/button` 这类深层链接在静态托管上直接打开是否可用

## 已知差距

- 没有「全部展开 / 收起代码」这类批量控制，每个 demo 独立切换