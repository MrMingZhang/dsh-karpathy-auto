/**
 * DeepSeek Harness bundle that contributes the `karpathy-guidelines` skill
 * and, once a session shows coding intent, keeps its body in the resident
 * system prompt outside conversation history so compression cannot remove it.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import z from '@deepseek-ai/schemastery'

const SKILL_NAME = 'karpathy-guidelines'
const SKILL_DIR = fileURLToPath(new URL('./skill/', import.meta.url))
const SKILL_BODY = fileURLToPath(new URL('./skill/karpathy-guidelines.md', import.meta.url))
const SKILL_CONTENT = readFileSync(SKILL_BODY, 'utf8')
const PROMPT = SKILL_CONTENT.trim()

const DESCRIPTION = 'Behavioral guidelines that reduce common LLM coding mistakes: think before coding, keep the solution simple, make surgical changes, and work against verifiable success criteria. Use when writing, reviewing, or refactoring code.'

// ponytail: keyword heuristics, tunable here or from the plugin settings page;
// swap for a classifier only if mis-triggers or misses become a measured problem.
const CODING_INTENT = [
  // Chinese technical nouns
  /(代码|源码|编程|函数|脚本|接口|组件|模块|报错|异常|堆栈|测试|单测|重构|编译|构建|依赖|部署|提交|分支|合并|审查|命令行|正则|数据库|查询语句|算法)/i,
  // Unambiguous English technical terms
  /\b(code|coding|bug|fix|patch|refactor|debug|debugging|compile|deploy|commit|merge|diff|pull request|pr|code review|unit test|typescript|javascript|python|golang|rust|sql|regex|api|sdk|cli|repository|repo|lint)\b/i,
  // Chinese action + object
  /(写|改|实现|重构|修复|调试|审查|检查|优化|补全|生成|创建|新增|排查|分析).{0,12}(代码|函数|脚本|测试|文件|功能|接口|模块|组件|逻辑|程序|bug|报错)/i,
  // English action verb + object
  /\b(write|edit|create|modify|implement|review|fix|debug|refactor|optimize|complete|generate|add|investigate)\b.{0,16}\b(code|function|script|file|test|component|module|api|feature|class|program|bug|repo)\b/i,
]

/**
 * Live plugin settings. Every field is volatile so edits from the plugin
 * settings page are observed on the next message without reloading the plugin.
 */
export const Config = z.object({
  triggerMode: z.union(['auto', 'custom']).default('auto')
    .description('auto: built-in coding-intent rules plus custom rules; custom: custom rules only.')
    .volatile(),
  customKeywords: z.array(z.string()).default([])
    .description('Case-insensitive keywords; keywords starting or ending with an ASCII letter, digit or underscore match whole words.')
    .volatile(),
  customPatterns: z.array(z.string()).default([])
    .description('JavaScript regular expression sources, compiled case-insensitive. Invalid patterns are ignored.')
    .volatile(),
})

const readField = (field, fallback) => {
  const value = typeof field?.get === 'function' ? field.get() : field
  return value === undefined || value === null ? fallback : value
}

const escapeRegExp = source => source.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Regex source for one keyword: literal text, case-insensitive, word-bounded on ASCII word edges. */
export function keywordSource(keyword) {
  const text = typeof keyword === 'string' ? keyword.trim() : ''
  if (!text) return ''
  const left = /^\w/.test(text) ? '\\b' : ''
  const right = /\w$/.test(text) ? '\\b' : ''
  return `${left}${escapeRegExp(text).replace(/\s+/g, '\\s+')}${right}`
}

/** Compile the effective rule list from built-in rules and live settings. */
export function compileIntentRules(options = {}) {
  const mode = readField(options.triggerMode, 'auto') === 'custom' ? 'custom' : 'auto'
  const keywords = readField(options.customKeywords, [])
  const patterns = readField(options.customPatterns, [])
  const custom = []
  for (const keyword of Array.isArray(keywords) ? keywords : []) {
    const source = keywordSource(keyword)
    if (source) custom.push(new RegExp(source, 'i'))
  }
  for (const pattern of Array.isArray(patterns) ? patterns : []) {
    const source = typeof pattern === 'string' ? pattern.trim() : ''
    if (!source) continue
    try {
      custom.push(new RegExp(source, 'i'))
    } catch {
      // ponytail: invalid patterns are skipped at runtime; the settings form rejects them before saving.
    }
  }
  return mode === 'custom' ? custom : [...CODING_INTENT, ...custom]
}

/**
 * Whether the messages contain direct user input with coding intent. Only
 * `source.kind === 'user'` counts; tool results and injected context cannot
 * trigger the heuristic. `options` accepts plain settings or volatile fields.
 */
export function hasCodingIntent(messages, options = {}) {
  const rules = compileIntentRules(options)
  return messages.some(message =>
    message?.source?.kind === 'user' &&
    Array.isArray(message.content) &&
    message.content.some(block =>
      block?.type === 'text' &&
      typeof block.text === 'string' &&
      rules.some(re => re.test(block.text))))
}

// Sessions that have shown coding intent. Weak keys let ended sessions be
// collected without explicit cleanup. ponytail: in-memory only; a resumed
// session rebuilds the latch from its visible history on first assembly.
const activeSessions = new WeakSet()

export const name = 'karpathy-auto'
export const inject = ['skills', 'systemPrompt']

export function apply(ctx, config = {}) {
  const readOptions = () => ({
    triggerMode: readField(config?.triggerMode, 'auto'),
    customKeywords: readField(config?.customKeywords, []),
    customPatterns: readField(config?.customPatterns, []),
  })

  ctx.effect(() => ctx.skills.register({
    name: SKILL_NAME,
    description: DESCRIPTION,
    source: 'bundled',
    resourceBase: { kind: 'directory', path: SKILL_DIR },
    content: SKILL_CONTENT,
  }))

  // Claimed before systemPrompt.assemble on the same step, so the first coding
  // message already sees the guidelines; the session then stays latched.
  ctx.on('agent/inbox/claimed', ({ agent, message }) => {
    if (hasCodingIntent([message], readOptions())) activeSessions.add(agent.session)
  })

  ctx.systemPrompt.section({
    name: SKILL_NAME,
    order: ctx.systemPrompt.getSectionOrder('HARNESS_SOURCE') - 1,
    interpolate: false,
    text: (context) => {
      const session = context.session
      if (!session) return ''
      if (!activeSessions.has(session)) {
        if (!hasCodingIntent(session.deriveMessages(), readOptions())) return ''
        activeSessions.add(session)
      }
      return PROMPT
    },
  })
}
