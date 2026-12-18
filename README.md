# @mrmingzhang/dsh-karpathy-auto

English · [简体中文](README.zh.md)

[![CI](https://github.com/MrMingZhang/dsh-karpathy-auto/actions/workflows/ci.yml/badge.svg)](https://github.com/MrMingZhang/dsh-karpathy-auto/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![DSH](https://img.shields.io/badge/dsh-%5E0.3.0--rc.1-blue)

A DeepSeek Harness (DSH) bundle that packages the coding guidelines from [`multica-ai/andrej-karpathy-skills`](https://github.com/multica-ai/andrej-karpathy-skills) (MIT). It registers the `karpathy-guidelines` skill, and once a session shows coding intent it keeps the skill body in the resident system prompt so conversation-history compression cannot fold it away. Trigger rules are configurable in the web plugin settings.

## Install

Requires a DSH version satisfying `^0.3.0-rc.1` (verified on DSH 0.3.0-rc.2).

```sh
# From npm
dsh plugin --profile web add @mrmingzhang/dsh-karpathy-auto
dsh plugin --profile dsh-tui add @mrmingzhang/dsh-karpathy-auto

# From GitHub (into whichever profile you use)
dsh plugin --profile web add github:MrMingZhang/dsh-karpathy-auto
dsh plugin --profile dsh-tui add github:MrMingZhang/dsh-karpathy-auto

# Or from a local checkout
dsh plugin --profile web add file:/absolute/path/to/dsh-karpathy-auto
```

Web and TUI profiles are independent; install it in each profile where you want it. If another bundle in that profile already registers the same `karpathy-guidelines` skill name, disable or remove it first. Restart or reload the hosting DSH profile after installing.

## Behavior

- On activation, `index.js` registers a dynamic `systemPrompt.section` named `karpathy-guidelines` just before `HARNESS_SOURCE`, with `interpolate: false`, and still exposes the skill in the catalog.
- A session starts prompt-free. The first direct user message that matches coding intent (the `CODING_INTENT` heuristic) latches that session. `agent/inbox/claimed` fires before prompt assembly, so the guidelines are already present on that first coding step.
- Resumed sessions rebuild the latch from visible user history on first assembly. Short follow-ups such as "继续" or "改一下" stay covered once latched.
- Once latched, the guidelines live in the system prompt baseline, not as a user/history message, so Billion-Context-style history compression does not remove them.
- Pure chat sessions carry no extra prompt. `/karpathy-guidelines` and the `skill` tool still load the skill explicitly.

## Settings

Open the plugin's page under Settings → Plugins in the DSH web UI to find the **Trigger rules** card. Changes are saved to the profile, apply to the next claim or prompt assembly without reloading, and only affect sessions that have not latched yet (already latched sessions keep the guidelines). Only direct user messages can trigger; tool results and injected context never do.

| Field | Meaning |
|---|---|
| `triggerMode` | `auto` (default): built-in `CODING_INTENT` rules plus your custom rules. `custom`: only your custom rules; leave both lists empty to disable automatic injection (the skill can still be loaded explicitly). |
| `customKeywords` | One keyword per line, case-insensitive. Keywords starting or ending with an ASCII letter, digit or underscore match whole words (`pr` does not match `project`); Chinese keywords match as substrings. Regex metacharacters are matched literally. |
| `customPatterns` | One JavaScript regular expression source per line, compiled with the `i` flag. Each text block is tested separately, so `^`/`$` anchor to that block. The settings card rejects invalid syntax before saving; at runtime an invalid stored pattern is skipped. |

The same values can be written by hand in the profile patch (useful for TUI profiles, which have no web settings card):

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

The settings card uses DSH's `configForms` service; on deployments without it the plugin still works with the defaults or hand-written config above.

## Tune

Edit trigger rules in the plugin settings (or the `Config` schema in `index.js` for new defaults). To change the guidelines themselves, edit `skill/karpathy-guidelines.md`, then run:

```sh
node check.mjs
```

Restart or reload the hosting DSH profile after editing.

## Limits

Keyword heuristics can miss unusual coding requests or trigger on technical chatter; tune the mode and custom rules in the plugin settings, or `CODING_INTENT` in `index.js` for the built-in list. Once a session latches, the prompt adds about 2.3 KB to every request for the rest of that session, including non-coding follow-ups. Latch state is in-memory; a resumed session whose coding history was already compacted away starts prompt-free until a new coding message arrives. Disable the bundle in a profile where that cost is not wanted.

## Development

Install the runtime dependency once, then check offline:

```sh
pnpm install
node check.mjs   # or: npm test
```

The self-check validates the manifest, exports, bundle patch, skill headings, locales and icon; exercises built-in and custom intent detection plus live settings reads; and loads the web client with a stubbed module loader to verify settings-card registration.

## License

MIT. Skill text from [`multica-ai/andrej-karpathy-skills`](https://github.com/multica-ai/andrej-karpathy-skills); see [`LICENSE`](LICENSE).
