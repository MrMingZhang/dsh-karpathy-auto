# @mrmingzhang/dsh-karpathy-auto

[English](README.md) · 简体中文

[![CI](https://github.com/MrMingZhang/dsh-karpathy-auto/actions/workflows/ci.yml/badge.svg)](https://github.com/MrMingZhang/dsh-karpathy-auto/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![DSH](https://img.shields.io/badge/dsh-%5E0.3.0--rc.1-blue)

面向 DeepSeek Harness（DSH）的编码准则插件，内容来自 [`multica-ai/andrej-karpathy-skills`](https://github.com/multica-ai/andrej-karpathy-skills)（MIT）。它注册 `karpathy-guidelines` 技能；当会话出现编码意图后，把技能正文放进常驻系统提示词（system prompt），因此对话历史被上下文压缩后准则仍然生效。触发判断可在 Web 插件设置页中自定义。

## 安装

需要满足 `^0.3.0-rc.1` 的 DSH（已在 0.3.0-rc.2 上验证）。

```sh
# 从 npm 安装
dsh plugin --profile web add @mrmingzhang/dsh-karpathy-auto
dsh plugin --profile dsh-tui add @mrmingzhang/dsh-karpathy-auto

# 从 GitHub 安装到对应 profile
dsh plugin --profile web add github:MrMingZhang/dsh-karpathy-auto
dsh plugin --profile dsh-tui add github:MrMingZhang/dsh-karpathy-auto

# 或从本地目录安装
dsh plugin --profile web add file:/absolute/path/to/dsh-karpathy-auto
```

web 与 TUI profile 相互独立，用到哪个就装到哪个。如果该 profile 中已有其他 bundle 注册了同名的 `karpathy-guidelines` 技能，请先禁用或移除它。安装后重启或重新加载 DSH profile。

## 行为

- 激活时，`index.js` 在 `HARNESS_SOURCE` 之前注册一个动态 `systemPrompt.section`（名为 `karpathy-guidelines`，`interpolate: false`），同时仍在技能目录中暴露该技能。
- 会话开始时提示词为空载。第一条匹配编码意图（`CODING_INTENT` 启发式）的直接用户消息会锁定（latch）该会话。`agent/inbox/claimed` 在提示词组装之前触发，所以第一次编码步骤就带上准则。
- 恢复的会话在首次组装时根据可见的用户历史重建锁定状态。锁定之后，「继续」「改一下」这类简短追问同样享受准则。
- 锁定后，准则常驻在系统提示词基线中，而不是作为用户/历史消息存在，所以 Billion-Context 之类的历史压缩不会把它压掉。
- 纯闲聊会话不增加任何提示词。`/karpathy-guidelines` 与 `skill` 工具仍可显式加载该技能。

## 设置

在 DSH Web UI 的「设置 → 插件」中打开本插件页面，会看到「触发规则」卡片。修改保存在 profile 中，下一次判断或提示词组装立即生效，无需重载；只影响尚未锁定的会话（已锁定的会话继续保持注入）。只有直接用户消息能触发，工具结果和注入的上下文永远不会触发。

| 字段 | 说明 |
|---|---|
| `triggerMode` | `auto`（默认）：内置 `CODING_INTENT` 规则加上自定义规则。`custom`：只用自定义规则；关键词和正则都留空则不自动注入（仍可显式加载技能）。 |
| `customKeywords` | 每行一个关键词，不区分大小写。以英文字母、数字或下划线开头或结尾的关键词按整词匹配（如 `pr` 不会命中 `project`）；中文关键词按子串匹配；正则特殊字符按字面匹配。 |
| `customPatterns` | 每行一个 JavaScript 正则源码，编译时带 `i` 标志。每个文本块分别匹配，所以 `^`/`$` 锚定到该文本块。设置卡片保存前会拒绝非法语法；运行时非法存量正则会被跳过。 |

也可以直接写在 profile patch 里（适合没有 Web 设置卡片的 TUI profile）：

```yaml
- id: karpathy-auto
  name: '@mrmingzhang/dsh-karpathy-auto'
  config:
    triggerMode: auto
    customKeywords:
      - Dockerfile
      - 部署脚本
    customPatterns:
      - 'kubectl\s+apply'
```

设置卡片使用 DSH 的 `configForms` 服务；没有该服务的部署仍可使用默认值或上面的手写配置。

## 调整

触发规则在插件设置页修改（要改默认值则编辑 `index.js` 里的 `Config` schema）。要调整准则正文本身，编辑 `skill/karpathy-guidelines.md`，然后运行：

```sh
node check.mjs
```

修改后重启或重新加载托管的 DSH profile。

## 限制

关键词启发式可能漏掉不寻常的编码请求，也可能在技术闲聊上误触发；可在插件设置页调整模式与自定义规则，内置列表则在 `index.js` 的 `CODING_INTENT` 中调整。一旦会话锁定，后续每次请求都会多出约 2.3 KB 系统提示词（包括非编码的追问）。锁定状态保存在内存中；恢复一个编码历史已被压缩掉的会话时，会从空载开始，直到出现新的编码消息。不需要此项成本时，在该 profile 中禁用本 bundle 即可。

## 开发

先安装运行时依赖，再离线自检：

```sh
pnpm install
node check.mjs   # 或：npm test
```

自检会校验 manifest、exports、bundle patch、技能标题、locale 与图标；验证内置与自定义意图识别以及设置热读取；并通过伪造的模块加载器加载 Web 客户端，确认设置卡片接线正确。

## 许可证

MIT。技能文本来自 [`multica-ai/andrej-karpathy-skills`](https://github.com/multica-ai/andrej-karpathy-skills)，详见 [`LICENSE`](LICENSE)。
