# 版本说明

[English](./VERSIONING.md)

## 版本线

| 版本线 | 定位 | 发布方式 |
| --- | --- | --- |
| `0.0.x` | 稳定版本线，面向生产使用 | `latest` dist-tag |
| `0.0.x-beta.N` | 小功能、小修复的预发布版本 | `beta` dist-tag |
| `0.1.x` | 适配 `solid-js` 2.x 的版本线，暂不开发 | 独立分支 |

### 0.0.x：稳定性版本

`0.0.x` 是当前唯一对外承诺稳定性的版本线。日常的小功能与小修复先进入 beta，
累计到一定程度、验证稳定后，再收敛为一次 `0.0.x` 稳定版发布。

- 只在补丁位递增：`0.0.11 → 0.0.12`，不跳更高版本号
- `package.json` 始终保存稳定版号，beta 号不写进仓库
- 稳定版发布时同步发布扩展包与文档站主题包

### 0.0.x-beta.N：小功能与小修复

单个小功能或小修复完成后，先发布 beta，不单独占用一个 `0.0.x` 版本号。

- 版本号形如 `0.0.12-beta.1`，对应 tag `v0.0.12-beta.1`
- 仓库里的 `package.json` 仍保持 `0.0.12`，beta 号只在发布时临时注入
- 根包 beta 只发布 `ew-solid-ui`：扩展包与文档站主题包按各自的 beta tag 独立发布
  （见下文「文档框架与主题包」），不随根包 beta 一起发，避免稳定版号抢占 `beta` dist-tag
- 不创建 GitHub Release，也不执行安装冒烟（peer 区间不接受预发布号）
- 同一批改动可以连续迭代 `beta.1`、`beta.2`……直到稳定版发布

### 文档框架与主题包（ew-solid-press）

`ew-solid-press` 与各主题包同样区分稳定版和 beta，但版本号彼此独立，也不与根包绑定：

| 包 | 稳定版示例 | beta 示例 |
| --- | --- | --- |
| `ew-solid-press` | `0.0.6` | `0.0.6-beta.1` |
| `ew-solid-press-theme-ew-solid-ui` | `0.0.8` | `0.0.8-beta.1` |
| `ew-solid-press-theme-minimal` | `0.0.1` | `0.0.1-beta.1` |
| `ew-solid-press-theme-skins` | `0.0.2` | `0.0.2-beta.1` |

- 与根包不同，press 包的 beta 号要**写进各自的 `package.json`**：
  `release-press.yml` 用 tag 与包版本做精确匹配，tag 必须等于 `前缀 + package.json 版本`
- 推送 beta tag 后，工作流发现版本号带 `-`，会自动发到 npm 的 `beta` dist-tag，不影响 `latest`
- 稳定版把 `package.json` 改成 `x.y.z` 后打同名 tag，发到 `latest`
- tag 前缀：
  - `ew-solid-press-v*` → `ew-solid-press`
  - `ew-solid-press-theme-ew-solid-ui-v*`（兼容旧前缀 `ew-solid-press-theme-v*`）→ 内置主题
  - `ew-solid-press-theme-minimal-v*` → 极简主题
  - `ew-solid-press-theme-skins-v*` → 皮肤主题
- press 包独立发版，不依赖根包的 `v*` tag；根包 beta 阶段也不会代发 press 包
- 主题包的 peer 区间按稳定版声明；beta 阶段同时安装框架 beta 与主题 beta 时，
  npm 可能提示 peer 不匹配，属于预期，不影响安装

### 0.1.x：适配 solid-js 2.x

`0.1.x` 用于适配 `solid-js` 2.x：

- 目前 `solid-js` 2.x 及周边生态还不稳定，暂不进入开发
- 启动时从独立分支开发（例如 `solid-2`），首个版本从 `0.1.0` 开始
- `main` 分支继续维护 `0.0.x`，两条版本线互不占用版本号

## 兼容别名与弃用

新增回调或属性名不破坏旧名：旧名保留为兼容别名，两个名字同步触发。

- 别名不设下线时间；`0.1.0` 也不用于清理旧 API——`0.1.x` 整段留给 `solid-js` 2.x 适配
- 收敛只发生在 `0.0.x` 主线的下一次破坏性窗口，具体版本等该窗口开启时再定；届时先写进 beta 段的
  `Removed`，并在同一版本文档里删掉别名
- 文档的示例只写主名，props 表保留别名并标注「兼容别名」

## 改动如何记录

1. 改哪个包就提升哪个包的**稳定版号**补丁位；该版本尚未发布时，新改动继续累积进同一个版本段
2. 同时更新 `CHANGELOG.md` 与 `CHANGELOG.zh-CN.md`，版本段与条目一一对应：
   - beta 改动写入 `## [x.y.z-beta.N] - YYYY-MM-DD`
   - press 框架与主题包的 beta 段写成 `## [包名@x.y.z-beta.N]`，同批主题包在段落开头注明
   - 稳定版改动写入 `## [x.y.z] - YYYY-MM-DD`
   - 已发布的版本段不再修改：事实性错误可以就地更正措辞，但不增删条目
3. 新增文档示例补 `since` 版本角标，填写该功能首次出现的版本（beta 功能填对应的稳定版号）

## 发布方式

发布统一由推送 `v*` tag 触发 `.github/workflows/release.yml`：

```bash
# beta：tag 带 beta 后缀，package.json 保持稳定版号
git tag v0.0.12-beta.1
git push origin v0.0.12-beta.1

# 稳定版：tag 与 package.json 版本完全一致
git tag v0.0.12
git push origin v0.0.12
```

工作流会校验 tag 与 `package.json` 的一致性，构建、跑类型检查、单测与 SSR 冒烟后再发布。
本地应急发布使用 `pnpm release:beta --version 0.0.12-beta.1` 或 `pnpm release:stable`，
根包发布脚本同样会在 beta 发布后恢复 `package.json` 的稳定版号。

press 包使用独立的 `ew-solid-press-v*` / `ew-solid-press-theme-*-v*` tag，
由 `.github/workflows/release-press.yml` 发布，详见上文「文档框架与主题包」。