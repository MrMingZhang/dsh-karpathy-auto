/**
 * Self-check for the dsh-karpathy-auto bundle. Run with `node check.mjs`.
 * Uses the installed schemastery dependency; no network or DSH runtime needed.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Config, apply, compileIntentRules, hasCodingIntent, keywordSource } from './index.js'

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
const json = (path) => JSON.parse(read(path))
const text = (value) => typeof value === 'string' && value.trim() !== ''
const user = (value) => ({ source: { kind: 'user' }, content: [{ type: 'text', text: value }] })

const pkg = json('./package.json')
assert.equal(pkg.name, '@mrmingzhang/dsh-karpathy-auto')
assert.equal(pkg.publishConfig?.access, 'public', 'scoped package must publish publicly')
assert.equal(pkg.type, 'module')
assert.equal(pkg.exports['.'], './index.js')
assert.equal(pkg.exports['./client'], './client.js')
assert.equal(pkg.exports['./icon'], './icon.svg')
assert.equal(pkg.exports['./locale/*.json'], './locale/*.json')
assert.equal(pkg.dsh.manifestVersion, 1)
assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
assert.equal(pkg.dsh.client?.platform, 'web')
assert.ok(pkg.dsh.client.inject.includes('@deepseek-ai/dsh-client-ui-settings'), 'web client must activate after the settings UI plugin')
assert.ok(text(pkg.dependencies?.['@deepseek-ai/schemastery']), 'schemastery must be a runtime dependency')
assert.ok(text(pkg.engines.dsh), 'engines.dsh must declare a DSH range')

const covered = (path) => pkg.files.some((entry) => path === entry || path.startsWith(`${entry}/`))
for (const path of ['index.js', 'client.js', 'cordis.patch.yml', 'skill/karpathy-guidelines.md', 'locale/en.json', 'locale/zh.json', 'icon.svg']) {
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

// --- schema: volatile live settings with safe defaults ---
assert.equal(typeof Config, 'function')
const defaults = Config({})
assert.equal(defaults.triggerMode.get(), 'auto')
assert.deepEqual(defaults.customKeywords.get(), [])
assert.deepEqual(defaults.customPatterns.get(), [])
assert.equal(Config({ triggerMode: 'custom' }).triggerMode.get(), 'custom')
assert.equal(Config({ customKeywords: ['Dockerfile'] }).customKeywords.get()[0], 'Dockerfile')
assert.throws(() => Config({ triggerMode: 'always' }), 'unknown trigger modes must be rejected')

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

// --- custom keywords: literal, case-insensitive, ASCII word boundaries ---
assert.equal(keywordSource('pr'), '\\bpr\\b')
assert.equal(keywordSource('部署脚本'), '部署脚本')
assert.equal(hasCodingIntent([user('看看这个 Dockerfile')], { customKeywords: ['Dockerfile'] }), true)
assert.equal(hasCodingIntent([user('看看这个 dockerfile')], { customKeywords: ['Dockerfile'] }), true)
assert.equal(hasCodingIntent([user('部署脚本跑不起来')], { customKeywords: ['部署脚本'] }), true)
assert.equal(hasCodingIntent([user('你好')], { customKeywords: ['Dockerfile'] }), false)
assert.equal(hasCodingIntent([user('this project is fine')], { triggerMode: 'custom', customKeywords: ['pr'] }), false, 'pr must not match project')
assert.equal(hasCodingIntent([user('look at this PR please')], { triggerMode: 'custom', customKeywords: ['pr'] }), true)
assert.equal(hasCodingIntent([user('please fix   bug now')], { triggerMode: 'custom', customKeywords: ['fix bug'] }), true)
assert.equal(hasCodingIntent([user('.')], { customKeywords: ['.'] }), true, 'regex metacharacters in keywords are literal')
assert.equal(hasCodingIntent([user('abc')], { customKeywords: ['.'] }), false)

// --- custom regexes ---
assert.equal(hasCodingIntent([user('KUBECTL apply -f app.yml')], { triggerMode: 'custom', customPatterns: ['^kubectl\\s+apply'] }), true)
assert.equal(hasCodingIntent([user('run kubectl apply')], { triggerMode: 'custom', customPatterns: ['^kubectl\\s+apply'] }), false)

// --- trigger mode: custom ignores built-in rules, auto keeps them ---
assert.equal(hasCodingIntent([user('帮我重构这个函数')], { triggerMode: 'custom' }), false)
assert.equal(hasCodingIntent([user('帮我重构这个函数')], { triggerMode: 'custom', customKeywords: ['重构'] }), true)
assert.equal(hasCodingIntent([user('帮我重构这个函数')], { triggerMode: 'auto' }), true)
assert.equal(hasCodingIntent([user('你好')], { triggerMode: 'auto', customKeywords: ['Dockerfile'] }), false)

// --- invalid regexes never throw; valid rules keep working ---
assert.doesNotThrow(() => compileIntentRules({ triggerMode: 'custom', customPatterns: ['('] }))
assert.equal(hasCodingIntent([user('anything')], { triggerMode: 'custom', customPatterns: ['('] }), false)
assert.equal(hasCodingIntent([user('Dockerfile here')], { triggerMode: 'custom', customPatterns: ['('], customKeywords: ['Dockerfile'] }), true)

// --- custom rules still ignore non-user messages ---
assert.equal(hasCodingIntent([{ source: { kind: 'tool' }, content: [{ type: 'text', text: 'Dockerfile' }] }], { customKeywords: ['Dockerfile'] }), false)
assert.equal(hasCodingIntent([{ source: { kind: 'user' }, content: [{ type: 'text', text: 'Dockerfile' }] }], { customKeywords: ['Dockerfile'] }), true)

// --- wiring: skill + session-latched resident system prompt section ---
let registered
let section
let claimed
const ctxStub = {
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
}
apply(ctxStub)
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

// --- live settings: volatile fields are read on every judgment ---
let liveMode = 'auto'
let liveKeywords = []
let livePatterns = []
const liveConfig = {
  triggerMode: { get: () => liveMode },
  customKeywords: { get: () => liveKeywords },
  customPatterns: { get: () => livePatterns },
}
apply(ctxStub, liveConfig)
const first = { deriveMessages: () => [] }
assert.equal(promptFor(first), '', 'default empty rules do not latch')
liveKeywords = ['Dockerfile']
claimed({ agent: { session: first }, message: user('看看这个 Dockerfile') })
assert.equal(promptFor(first), body.trim(), 'added keyword applies without reloading')

liveMode = 'custom'
liveKeywords = []
livePatterns = []
const customEmpty = { deriveMessages: () => [] }
claimed({ agent: { session: customEmpty }, message: user('帮我重构这个函数') })
assert.equal(promptFor(customEmpty), '', 'custom-only mode ignores the built-in heuristic')

livePatterns = ['kubectl\\s+apply']
const customRegex = { deriveMessages: () => [] }
claimed({ agent: { session: customRegex }, message: user('please KUBECTL apply') })
assert.equal(promptFor(customRegex), body.trim(), 'custom regex applies without reloading')

livePatterns = []
liveMode = 'auto'
assert.equal(promptFor(first), body.trim(), 'already-latched sessions stay latched after settings change')

// --- client: settings card wiring (loaded with a fake module loader + React) ---
let clientModule
const fakeReact = { createElement: (type, props, ...children) => ({ type, props, children }) }
globalThis.window = {
  __ModuleLoader__: {
    load: ({ id, factory }) => { clientModule = { id, exports: factory((name) => name === 'react' ? fakeReact : assert.fail(`unexpected require: ${name}`)) } },
  },
}
new Function(read('./client.js'))()
delete globalThis.window
assert.equal(clientModule.id, pkg.name)
assert.equal(clientModule.exports.name, pkg.name)
assert.deepEqual(clientModule.exports.inject, ['slots', 'locale'])

const mutations = []
const snapshot = { status: 'ready', value: { triggerMode: 'auto', customKeywords: [], customPatterns: [] }, base: undefined, user: {}, revision: 3, writable: true }
const form = {
  getSnapshot: () => snapshot,
  subscribe: (listener) => () => listener,
  mutate: async (ops, revision) => { mutations.push({ ops, revision }); return true },
}
let dictionaries
let slot
const innerCtx = {
  configForms: { get: (id) => id === 'karpathy-auto' ? form : undefined, whileServed: (ids, callback) => callback() },
  effect: (fn) => fn(),
  slots: {
    inject: (name, callback) => callback(),
    register: (spec, component) => { slot = { spec, component }; return () => {} },
  },
}
clientModule.exports.apply({
  effect: (fn) => fn(),
  locale: {
    register: (ns, value) => { dictionaries = { ns, value } },
    bind: (ns) => (key) => dictionaries.value.zh[key] ?? key,
  },
  inject: (names, callback) => {
    assert.ok(names.includes('configForms'))
    callback(innerCtx)
  },
})
assert.equal(dictionaries.ns, 'karpathy-auto')
for (const key of Object.keys(dictionaries.value.zh)) {
  assert.ok(text(dictionaries.value.en[key]), `English dictionary is missing ${key}`)
}
for (const key of Object.keys(dictionaries.value.en)) {
  assert.ok(text(dictionaries.value.zh[key]), `Chinese dictionary is missing ${key}`)
}
assert.equal(slot.spec.name, 'plugins.bundle.config')
assert.equal(slot.spec.key, pkg.name)
assert.equal(slot.spec.locale, 'karpathy-auto')
const injected = slot.spec.inject()
assert.equal(typeof injected.hooks.karpathyConfig.getSnapshot, 'function')
assert.equal(typeof injected.mutate, 'function')
const ops = [
  { op: 'set', path: ['triggerMode'], value: 'custom' },
  { op: 'set', path: ['customKeywords'], value: ['Dockerfile'] },
  { op: 'set', path: ['customPatterns'], value: [] },
]
await injected.mutate(ops, 3)
assert.deepEqual(mutations, [{ ops, revision: 3 }], 'settings card must write atomically through configForms')

console.log(`ok: ${pkg.name}@${pkg.version}, session-latched system prompt ${body.trim().length} bytes, configurable trigger rules + web settings card`)
