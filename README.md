# dsh-karpathy-auto

English · [简体中文](README.zh.md)

[![CI](https://github.com/MrMingZhang/dsh-karpathy-auto/actions/workflows/ci.yml/badge.svg)](https://github.com/MrMingZhang/dsh-karpathy-auto/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![DSH](https://img.shields.io/badge/dsh-%5E0.3.0--rc.1-blue)

A DeepSeek Harness (DSH) bundle that packages the coding guidelines from [`multica-ai/andrej-karpathy-skills`](https://github.com/multica-ai/andrej-karpathy-skills) (MIT). It registers the `karpathy-guidelines` skill, and once a session shows coding intent it keeps the skill body in the resident system prompt so conversation-history compression cannot fold it away.

## Install

Requires a DSH version satisfying `^0.3.0-rc.1` (verified on DSH 0.3.0-rc.2).

```sh
# From GitHub (into whichever profile you use)
dsh plugin --profile web add github:MrMingZhang/dsh-karpathy-auto
dsh plugin --profile dsh-tui add github:MrMingZhang/dsh-karpathy-auto

# Or from a local checkout
dsh plugin --profile web add file:/absolute/path/to/dsh-karpathy-auto
```

Web and TUI profiles are independent; install it in each profile where you want it. Disable or remove the original `dsh-karpathy-guidelines` bundle in that profile first, since both register the same skill name. Restart or reload the hosting DSH profile after installing.

## Behavior

- On activation, `index.js` registers a dynamic `systemPrompt.section` named `karpathy-guidelines` just before `HARNESS_SOURCE`, with `interpolate: false`, and still exposes the skill in the catalog.
- A session starts prompt-free. The first direct user message that matches coding intent (the `CODING_INTENT` heuristic) latches that session. `agent/inbox/claimed` fires before prompt assembly, so the guidelines are already present on that first coding step.
- Resumed sessions rebuild the latch from visible user history on first assembly. Short follow-ups such as "继续" or "改一下" stay covered once latched.
- Once latched, the guidelines live in the system prompt baseline, not as a user/history message, so Billion-Context-style history compression does not remove them.
- Pure chat sessions carry no extra prompt. `/karpathy-guidelines` and the `skill` tool still load the skill explicitly.

## Tune

Edit `skill/karpathy-guidelines.md`, then run:

```sh
node check.mjs
```

Restart or reload the hosting DSH profile after editing.

## Limits

Keyword heuristics can miss unusual coding requests or trigger on technical chatter; tune `CODING_INTENT` in `index.js`. Once a session latches, the prompt adds about 2.3 KB to every request for the rest of that session, including non-coding follow-ups. Latch state is in-memory; a resumed session whose coding history was already compacted away starts prompt-free until a new coding message arrives. Disable the bundle in a profile where that cost is not wanted.

## Development

No dependencies and no network access are needed to check the bundle:

```sh
node check.mjs   # or: npm test
```

The self-check validates the manifest, exports, bundle patch, skill headings, locales and icon, and exercises coding-intent detection plus the prompt wiring in memory.

## License

MIT. Skill text from [`multica-ai/andrej-karpathy-skills`](https://github.com/multica-ai/andrej-karpathy-skills); see [`LICENSE`](LICENSE).
