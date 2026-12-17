/**
 * Self-check for the dsh-karpathy-auto bundle. Run with `node check.mjs`.
 * No dependencies, no network, no DSH runtime needed.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { apply, hasCodingIntent } from './index.js'

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const json = (path) => JSON.parse(read(path))
const text = (value) => typeof value === 'string' && value.trim() !== ''
const user = (value) => ({ source: { kind: 'user' }, content: [{ type: 'text', text: value }] })

const pkg = json('./package.json')
assert.equal(pkg.name, 'dsh-karpathy-auto')
assert.equal(pkg.type, 'module')
assert.equal(pkg.exports['.'], './index.js')
assert.equal(pkg.exports['./icon'], './icon.svg')
assert.equal(pkg.exports['./locale/*.json'], './locale/*.json')
assert.equal(pkg.dsh.manifestVersion, 1)
assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
assert.ok(text(pkg.engines.dsh), 'engines.dsh must declare a DSH range')

const covered = (path) => pkg.files.some((entry) => path === entry || path.startsWith(`${entry}/`))
for (const path of ['index.js', 'cordis.patch.yml', 'skill/karpathy-guidelines.md', 'locale/en.json', 'locale/zh.json', 'icon.svg']) {
  assert.ok(covered(path), `files does not include ${path}`)
}

const patch = read('./cordis.patch.yml')
assert.match(patch, /id:\s*karpathy-auto/)
assert.ok(patch.includes(`name: '${pkg.name}'`), 'patch row must name the package')

const body = read('./skill/karpathy-guidelines.md')
assert.ok(!body.startsWith('---'), 'skill body must not carry YAML frontmatter')
for (const heading of ['Think Before Coding', 'Simplicity First', 'Surgical Changes', 'Goal-Driven Execution']) {
  assert.ok(body.includes(heading), `skill body is missing "${heading}"`)
}

for (const [language, locale] of [['en', json('./locale/en.json')], ['zh', json('./locale/zh.json')]]) {
  assert.ok(text(locale.meta?.title), `${language} meta.title is empty`)
  assert.ok(text(locale.meta?.description), `${language} meta.description is empty`)
  assert.ok(!/[<>]/.test(locale.meta.title + locale.meta.description), `${language} meta carries raw markup`)
}

const icon = read('./icon.svg')
assert.match(icon, /^<svg[\s>]/)
assert.match(icon, /viewBox="0 0 36 36"/)
for (const banned of ['<text', '<style', '<script', '<image', 'foreignObject']) {
  assert.ok(!icon.includes(banned), `icon.svg must not contain ${banned}`)
}
assert.ok(Buffer.byteLength(icon) < 256 * 1024, 'icon exceeds 256 KiB')

// --- intent detection: direct user text only ---
for (const message of ['帮我重构这个函数', '代码报错了，帮我看看', 'Please review the pull request', 'write a unit test for the component', 'Fix this bug']) {
  assert.equal(hasCodingIntent([user(message)]), true, `should detect coding intent: ${message}`)
}
for (const message of ['你好', '今天天气怎么样', '谢谢', '给我讲个笑话']) {
  assert.equal(hasCodingIntent([user(message)]), false, `should not detect coding intent: ${message}`)
}
for (const [label, message] of [
  ['tool', { source: { kind: 'tool' }, content: [{ type: 'text', text: 'fix this bug in the code' }] }],
  ['injected context', { source: { kind: 'skill-catalog' }, content: [{ type: 'text', text: 'coding guidelines' }] }],
  ['image-only user', { source: { kind: 'user' }, content: [{ type: 'image', url: 'x' }] }],
]) {
  assert.equal(hasCodingIntent([message]), false, `${label} must not trigger coding intent`)
}
assert.equal(hasCodingIntent([]), false)

// --- wiring: skill + session-latched resident system prompt section ---
let registered
let section
let claimed
apply({
  effect: (fn) => fn(),
  skills: { register: (definition) => { registered = definition } },
  on: (event, fn) => {
    assert.equal(event, 'agent/inbox/claimed')
    claimed = fn
  },
  systemPrompt: {
    getSectionOrder: (scopeName) => {
      assert.equal(scopeName, 'HARNESS_SOURCE')
      return 10000
    },
    section: (definition) => { section = definition },
  },
})
assert.equal(registered.name, 'karpathy-guidelines')
assert.equal(registered.resourceBase.kind, 'directory')
assert.equal(section.name, 'karpathy-guidelines')
assert.equal(section.order, 9999)
assert.equal(section.interpolate, false)
assert.equal(typeof section.text, 'function', 'section text should be evaluated per assembly')
assert.equal(typeof claimed, 'function', 'plugin should watch claimed inbox messages')

const promptFor = (session) => section.text({ session })
const chat = { deriveMessages: () => [] }
const coding = { deriveMessages: () => [] }
const resumed = { deriveMessages: () => [user('Please fix the bug in src/app.ts')] }

assert.equal(promptFor(chat), '')
assert.equal(promptFor(coding), '')
assert.equal(promptFor(resumed), body.trim(), 'resumed coding history should already be latched')
assert.equal(section.text({}), '', 'session-less assemblies stay prompt-free')

claimed({ agent: { session: coding }, message: user('帮我重构这个函数') })
assert.equal(promptFor(coding), body.trim(), 'first claimed coding message activates the section in the same step')
assert.equal(promptFor(chat), '', 'other sessions stay prompt-free')

coding.deriveMessages = () => []
assert.equal(promptFor(coding), body.trim(), 'latch must survive later history changes such as compaction')

claimed({ agent: { session: chat }, message: user('你好') })
assert.equal(promptFor(chat), '', 'non-coding messages do not latch the session')

const prompt = promptFor(resumed)
assert.ok(prompt.includes('Think Before Coding') && prompt.includes('Goal-Driven Execution'))
assert.ok(!prompt.includes('<skill_instructions>'), 'system prompt should carry plain guidelines, not a skill-invocation envelope')

console.log(`ok: ${pkg.name}@${pkg.version}, session-latched system prompt ${body.trim().length} bytes, skill registered`)
