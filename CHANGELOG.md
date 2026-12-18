# Changelog

All notable changes to this project are documented in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project adheres to [Semantic Versioning](https://semver.org/).

## [0.4.1] - 2026-12-18

### Changed

- Renamed the npm package from `dsh-karpathy-auto` to `@mrmingzhang/dsh-karpathy-auto` (new install spec; the unscoped package is deprecated). The GitHub `github:MrMingZhang/dsh-karpathy-auto` and local-path installs keep working unchanged.
- Added `publishConfig.access: "public"` so the scoped package publishes publicly.

## [0.4.0] - 2026-12-18

### Added

- Web plugin settings card (`触发规则` / `Trigger rules`): choose `auto` (built-in rules plus custom rules) or `custom` (custom rules only), and edit custom keywords and JavaScript regular expressions with live syntax validation.
- `Config` schema with volatile `triggerMode`, `customKeywords` and `customPatterns` fields, so saved changes are read on the next claim or prompt assembly without reloading the plugin.

### Changed

- `hasCodingIntent(messages, options?)` accepts custom trigger settings while keeping the previous default behavior when called without them. Invalid regular expressions are skipped at runtime.
- Added runtime dependency on `@deepseek-ai/schemastery` (with `pnpm-lock.yaml`) and the optional web client entry `./client`.

## [0.3.0] - 2026-12-17

### Added

- Repository documentation: English and Chinese READMEs (install, behavior, tuning, limits, development), this changelog, CI workflow.
- Package metadata: `repository`, `homepage`, `bugs`, additional `keywords`; READMEs and changelog included in the npm package.

### Changed

- Coding-intent latch: a session starts prompt-free, the first direct user message matching `CODING_INTENT` latches it on `agent/inbox/claimed`, and `systemPrompt.section` is assembled dynamically before `HARNESS_SOURCE`.
- Resumed sessions rebuild the latch from visible user history; pure chat sessions carry no extra prompt.
