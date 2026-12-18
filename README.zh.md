# dsh-karpathy-auto

[English](README.md) · 简体中文

[![CI](https://github.com/MrMingZhang/dsh-karpathy-auto/actions/workflows/ci.yml/badge.svg)](https://github.com/MrMingZhang/dsh-karpathy-auto/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![DSH](https://img.shields.io/badge/dsh-%5E0.3.0--rc.1-blue)

面向 DeepSeek Harness（DSH）的编码准则插件，内容来自 [`multica-ai/andrej-karpathy-skills`](https://github.com/multica-ai/andrej-karpathy-skills)（MIT）。它注册 `karpathy-guidelines` 技能；当会话出现编码意图后，把技能正文放进常驻系统提示词（system prompt），因此对话历史被上下文压缩后准则仍然生效。

## 安装

需要满足 `^0.3.0-rc.1` 的 DSH（已在 0.3.0-rc.2 上验证）。

```sh
# 从 GitHub 安装到对应 profile
dsh plugin --profile web add github:MrMingZhang/dsh-karpathy-auto
dsh plugin --profile dsh-tui add github:MrMingZhang/dsh-karpathy-auto

# 或从本地目录安装
dsh plugin --profile web add file:/absolute/path/to/dsh-karpathy-auto
```

web 与 TUI profile 相互独立，用到哪个就装到哪个。安装前请先在该 profile 中禁用或移除原有的 `dsh-karpathy-guidelines` bundle——两者注册同名技能。安装后重启或重新加载 DSH profile。

## 行为

- 激活时，`index.js` 在 `HARNESS_SOURCE` 之前注册一个动态 `systemPrompt.section`（名为 `karpathy-guidelines`，`interpolate: false`），同时仍在技能目录中暴露该技能。
- 会话开始时提示词为空载。第一条匹配编码意图（`CODING_INTENT` 启发式）的直接用户消息会锁定（latch）该会话。`agent/inbox/claimed` 在提示词组装之前触发，所以第一次编码步骤就带上准则。
- 恢复的会话在首次组装时根据可见的用户历史重建锁定状态。锁定之后，「继续」「改一下」这类简短追问同样享受准则。
- 锁定后，准则常驻在系统提示词基线中，而不是作为用户/历史消息存在，所以 Billion-Context 之类的历史压缩不会把它压掉。
- 纯闲聊会话不增加任何提示词。`/karpathy-guidelines` 与 `skill` 工具仍可显式加载该技能。

## 调整

编辑 `skill/karpathy-guidelines.md`，然后运行：

```sh
node check.mjs
```

修改后重启或重新加载托管的 DSH profile。

## 限制

关键词启发式可能漏掉不寻常的编码请求，也可能在技术闲聊上误触发；可调整 `index.js` 中的 `CODING_INTENT`。一旦会话锁定，后续每次请求都会多出约 2.3 KB 系统提示词（包括非编码的追问）。锁定状态保存在内存中；恢复一个编码历史已被压缩掉的会话时，会从空载开始，直到出现新的编码消息。不需要此项成本时，在该 profile 中禁用本 bundle 即可。

## 开发

无需依赖、无需联网即可检查：

```sh
node check.mjs   # 或：npm test
```

自检会校验 manifest、exports、bundle patch、技能标题、locale 与图标，并在内存中验证编码意图识别与提示词接线。

## 许可证

MIT。技能文本来自 [`multica-ai/andrej-karpathy-skills`](https://github.com/multica-ai/andrej-karpathy-skills)，详见 [`LICENSE`](LICENSE)。
