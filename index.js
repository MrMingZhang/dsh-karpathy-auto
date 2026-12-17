/**
 * DeepSeek Harness bundle that contributes the `karpathy-guidelines` skill
 * and, once a session shows coding intent, keeps its body in the resident
 * system prompt outside conversation history so compression cannot remove it.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const SKILL_NAME = 'karpathy-guidelines'
const SKILL_DIR = fileURLToPath(new URL('./skill/', import.meta.url))
const SKILL_BODY = fileURLToPath(new URL('./skill/karpathy-guidelines.md', import.meta.url))
const SKILL_CONTENT = readFileSync(SKILL_BODY, 'utf8')
const PROMPT = SKILL_CONTENT.trim()

const DESCRIPTION = 'Behavioral guidelines that reduce common LLM coding mistakes: think before coding, keep the solution simple, make surgical changes, and work against verifiable success criteria. Use when writing, reviewing, or refactoring code.'

// ponytail: keyword heuristics, tunable here; swap for a classifier only if
// mis-triggers or misses become a measured problem.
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
 * Whether the messages contain direct user input with coding intent. Only
 * `source.kind === 'user'` counts; tool results and injected context cannot
 * trigger the heuristic.
 */
export function hasCodingIntent(messages) {
  return messages.some(message =>
    message?.source?.kind === 'user' &&
    Array.isArray(message.content) &&
    message.content.some(block =>
      block?.type === 'text' &&
      typeof block.text === 'string' &&
      CODING_INTENT.some(re => re.test(block.text))))
}

// Sessions that have shown coding intent. Weak keys let ended sessions be
// collected without explicit cleanup. ponytail: in-memory only; a resumed
// session rebuilds the latch from its visible history on first assembly.
const activeSessions = new WeakSet()

export const name = 'karpathy-auto'
export const inject = ['skills', 'systemPrompt']

export function apply(ctx) {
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
    if (hasCodingIntent([message])) activeSessions.add(agent.session)
  })

  ctx.systemPrompt.section({
    name: SKILL_NAME,
    order: ctx.systemPrompt.getSectionOrder('HARNESS_SOURCE') - 1,
    interpolate: false,
    text: (context) => {
      const session = context.session
      if (!session) return ''
      if (!activeSessions.has(session)) {
        if (!hasCodingIntent(session.deriveMessages())) return ''
        activeSessions.add(session)
      }
      return PROMPT
    },
  })
}
