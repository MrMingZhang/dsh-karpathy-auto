# Changelog

All notable changes to this project are documented in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project adheres to [Semantic Versioning](https://semver.org/).

## [0.3.0] - 2026-12-17

### Added

- Repository documentation: English and Chinese READMEs (install, behavior, tuning, limits, development), this changelog, CI workflow.
- Package metadata: `repository`, `homepage`, `bugs`, additional `keywords`; READMEs and changelog included in the npm package.

### Changed

- Coding-intent latch: a session starts prompt-free, the first direct user message matching `CODING_INTENT` latches it on `agent/inbox/claimed`, and `systemPrompt.section` is assembled dynamically before `HARNESS_SOURCE`.
- Resumed sessions rebuild the latch from visible user history; pure chat sessions carry no extra prompt.
