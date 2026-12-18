window.__ModuleLoader__.load({
  id: '@mrmingzhang/dsh-karpathy-auto',
  factory: (require) => {
    const module = { exports: {} }
    const exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })

    const React = require('react')
    const h = React.createElement

    const NS = 'karpathy-auto'
    const ENTRY_ID = 'karpathy-auto'
    const PACKAGE_NAME = '@mrmingzhang/dsh-karpathy-auto'
    const FIELDS = ['triggerMode', 'customKeywords', 'customPatterns']

    const ZH = {
      'title': '触发规则',
      'intro': '决定什么情况下把编码准则注入系统提示词。修改后立即生效，无需重启。',
      'mode.label': '触发方式',
      'mode.auto': '内置规则 + 自定义',
      'mode.autoDesc': '保留内置编码意图识别，并追加下面的关键词和正则。',
      'mode.custom': '仅自定义规则',
      'mode.customDesc': '停用内置规则，只有匹配下面的关键词或正则时才注入；两者都留空则不自动触发。',
      'mode.hint': '已触发的会话会继续保持注入；新设置作用于尚未触发的会话和后续新会话。',
      'keywords.label': '自定义关键词',
      'keywords.hint': '每行一个，不区分大小写。以英文字母、数字或下划线开头或结尾的关键词按整词匹配（例如 pr 不会命中 project）；中文按子串匹配。',
      'keywords.placeholder': '例如：\nDockerfile\nk8s\n部署脚本',
      'patterns.label': '自定义正则表达式',
      'patterns.hint': '每行一个 JavaScript 正则源码，匹配时忽略大小写。适合补充关键词覆盖不到的句式；保存前会校验语法。',
      'patterns.placeholder': '例如：\n\\b(compose|helm)\\b\nkubectl\\s+apply',
      'patterns.error': '正则有误：',
      'save': '保存',
      'saving': '保存中…',
      'reset': '恢复默认',
      'resetting': '恢复中…',
      'saved': '已保存，新的判断立即生效。',
      'resetDone': '已恢复默认设置。',
      'rejected': '宿主拒绝了这次修改，已显示当前生效值。',
      'saveFailed': '保存失败：',
      'resetFailed': '恢复默认失败：',
      'loading': '正在加载设置…',
      'unavailable': '当前 DSH 部署未提供该插件的设置表单。',
      'readonly': '当前配置为只读，无法在此修改。',
    }

    const EN = {
      'title': 'Trigger rules',
      'intro': 'Choose when the coding guidelines are injected into the system prompt. Changes apply immediately, without a reload.',
      'mode.label': 'Trigger mode',
      'mode.auto': 'Built-in + custom',
      'mode.autoDesc': 'Keep the built-in coding-intent detection and add the keywords and patterns below.',
      'mode.custom': 'Custom rules only',
      'mode.customDesc': 'Ignore built-in rules and inject only when a keyword or pattern below matches. Leave both empty to disable automatic injection.',
      'mode.hint': 'Sessions that already triggered stay injected; new settings apply to sessions that have not triggered yet and to new sessions.',
      'keywords.label': 'Custom keywords',
      'keywords.hint': 'One per line, case-insensitive. Keywords starting or ending with an ASCII letter, digit or underscore match whole words (so pr does not match project); Chinese keywords match as substrings.',
      'keywords.placeholder': 'For example:\nDockerfile\nk8s\ndeploy script',
      'patterns.label': 'Custom regular expressions',
      'patterns.hint': 'One JavaScript regular expression source per line, matched case-insensitively. Useful for phrasing keywords cannot cover; syntax is checked before saving.',
      'patterns.placeholder': 'For example:\n\\b(compose|helm)\\b\nkubectl\\s+apply',
      'patterns.error': 'Invalid pattern: ',
      'save': 'Save',
      'saving': 'Saving…',
      'reset': 'Reset defaults',
      'resetting': 'Resetting…',
      'saved': 'Saved. New judgments use these rules immediately.',
      'resetDone': 'Defaults restored.',
      'rejected': 'The host rejected this change; the currently active values are shown.',
      'saveFailed': 'Save failed: ',
      'resetFailed': 'Reset failed: ',
      'loading': 'Loading settings…',
      'unavailable': 'This DSH deployment does not expose a settings form for this plugin.',
      'readonly': 'Configuration is read-only and cannot be changed here.',
    }

    const CSS = [
      '.dka-card{display:flex;flex-direction:column;gap:14px;padding:14px 16px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-xl,12px);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.5}',
      '.dka-head{display:flex;flex-direction:column;gap:4px}',
      '.dka-title{margin:0;font-size:14px;font-weight:600;line-height:22px;color:var(--dsw-alias-label-primary)}',
      '.dka-hint{margin:0;font-size:12px;line-height:1.55;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}',
      '.dka-field{display:flex;flex-direction:column;gap:6px;min-width:0}',
      '.dka-label{font-size:13px;font-weight:600;line-height:20px;color:var(--dsw-alias-label-primary)}',
      '.dka-modes{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px}',
      '.dka-mode{display:flex;align-items:flex-start;gap:8px;padding:10px 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md,8px);background:var(--dsw-alias-bg-layer-2);cursor:pointer;transition:border-color .15s ease,background-color .15s ease}',
      '.dka-mode[data-checked="true"]{border-color:var(--dsw-alias-state-business-primary);background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 6%,var(--dsw-alias-bg-layer-2))}',
      '.dka-mode[data-disabled="true"]{cursor:not-allowed;opacity:.6}',
      '.dka-mode:focus-within{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:1px}',
      '.dka-radio{margin:3px 0 0;flex:none;accent-color:var(--dsw-alias-state-business-primary)}',
      '.dka-mode-copy{display:flex;flex-direction:column;gap:2px;min-width:0}',
      '.dka-mode-title{font-size:13px;font-weight:600;line-height:20px;color:var(--dsw-alias-label-primary)}',
      '.dka-mode-desc{font-size:12px;line-height:1.5;color:var(--dsw-alias-label-secondary)}',
      '.dka-input{box-sizing:border-box;width:100%;min-height:88px;padding:8px 10px;resize:vertical;background:var(--dsw-alias-bg-layer-2);border:.5px solid var(--dsw-alias-border-l4);border-radius:var(--dsw-radius-md,8px);color:var(--dsw-alias-label-primary);font:12px/1.6 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}',
      '.dka-input::placeholder{color:var(--dsw-alias-label-tertiary)}',
      '.dka-input:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}',
      '.dka-input[aria-invalid="true"]{border-color:var(--dsw-alias-state-error-primary)}',
      '.dka-input:disabled{opacity:.55;cursor:not-allowed}',
      '.dka-error{margin:0;font-size:12px;line-height:1.5;color:var(--dsw-alias-state-error-primary);white-space:pre-wrap;overflow-wrap:anywhere}',
      '.dka-actions{display:flex;align-items:center;flex-wrap:wrap;gap:8px}',
      '.dka-btn{height:28px;padding:0 12px;border-radius:var(--dsw-radius-sm,6px);font:inherit;font-size:12px;line-height:18px;cursor:pointer;transition:background-color .15s ease,opacity .15s ease}',
      '.dka-btn:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:1px}',
      '.dka-btn:disabled{opacity:.45;cursor:not-allowed}',
      '.dka-btn-primary{border:1px solid transparent;background:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary-foreground)}',
      '.dka-btn-primary:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover,var(--dsw-alias-button-primary-fill))}',
      '.dka-btn-secondary{border:1px solid var(--dsw-alias-border-l4);background:transparent;color:var(--dsw-alias-label-primary)}',
      '.dka-btn-secondary:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2)}',
      '.dka-note{margin:0;font-size:12px;line-height:1.5;overflow-wrap:anywhere}',
      '.dka-note[data-kind="ok"]{color:var(--dsw-alias-state-success-primary)}',
      '.dka-note[data-kind="err"]{color:var(--dsw-alias-state-error-primary)}',
      '.dka-status{margin:0;font-size:12px;color:var(--dsw-alias-label-secondary)}',
    ].join('')

    const splitLines = text => String(text ?? '').split(/\r?\n/).map(line => line.trim()).filter(Boolean)

    const normalizeValue = value => ({
      triggerMode: value?.triggerMode === 'custom' ? 'custom' : 'auto',
      customKeywords: splitLines(Array.isArray(value?.customKeywords) ? value.customKeywords.join('\n') : ''),
      customPatterns: splitLines(Array.isArray(value?.customPatterns) ? value.customPatterns.join('\n') : ''),
    })

    const draftFromValue = value => {
      const normalized = normalizeValue(value)
      return {
        mode: normalized.triggerMode,
        keywordsText: normalized.customKeywords.join('\n'),
        patternsText: normalized.customPatterns.join('\n'),
      }
    }

    const sameRules = (a, b) => a.triggerMode === b.triggerMode &&
      JSON.stringify(a.customKeywords) === JSON.stringify(b.customKeywords) &&
      JSON.stringify(a.customPatterns) === JSON.stringify(b.customPatterns)

    const hasOverride = user => user !== null && typeof user === 'object' &&
      FIELDS.some(field => Object.prototype.hasOwnProperty.call(user, field))

    const errorMessage = error => error && typeof error.message === 'string' && error.message ? error.message : String(error)

    function SettingsCard(props) {
      const t = props.t
      const snapshot = props.useKarpathyConfig(state => state)
      const [draft, setDraft] = React.useState({ mode: 'auto', keywordsText: '', patternsText: '' })
      const [busyAction, setBusyAction] = React.useState(null)
      const [note, setNote] = React.useState(null)

      const status = snapshot?.status
      const ready = status === 'ready' && snapshot?.value !== undefined
      const writable = ready && snapshot.writable === true
      const revision = snapshot?.revision
      const savedValue = snapshot?.value

      React.useEffect(() => {
        if (!ready) return
        setDraft(draftFromValue(savedValue))
      }, [revision, status, savedValue, ready])

      const nextRules = normalizeValue({
        triggerMode: draft.mode,
        customKeywords: splitLines(draft.keywordsText),
        customPatterns: splitLines(draft.patternsText),
      })
      const savedRules = normalizeValue(savedValue)
      const dirty = ready && !sameRules(nextRules, savedRules)
      const overridden = hasOverride(snapshot?.user)
      const busy = busyAction !== null
      const locked = !writable || busy

      const patternErrors = React.useMemo(() => {
        const errors = []
        String(draft.patternsText).split(/\r?\n/).forEach((raw, index) => {
          const source = raw.trim()
          if (!source) return
          try {
            new RegExp(source, 'i')
          } catch (error) {
            errors.push({ line: index + 1, message: errorMessage(error) })
          }
        })
        return errors
      }, [draft.patternsText])

      const changeDraft = patch => {
        setDraft(previous => ({ ...previous, ...patch }))
        setNote(null)
      }

      const applyMutation = (ops, action, successKey, failureKey) => {
        setBusyAction(action)
        setNote(null)
        let pending
        try {
          pending = Promise.resolve(props.mutate(ops, revision))
        } catch (error) {
          pending = Promise.reject(error)
        }
        pending.then(landed => {
          setBusyAction(null)
          setNote(landed
            ? { kind: 'ok', text: t(successKey) }
            : { kind: 'err', text: t('rejected') })
        }, error => {
          setBusyAction(null)
          setNote({ kind: 'err', text: t(failureKey) + errorMessage(error) })
        })
      }

      const save = () => {
        if (locked || !dirty || patternErrors.length > 0) return
        applyMutation([
          { op: 'set', path: ['triggerMode'], value: nextRules.triggerMode },
          { op: 'set', path: ['customKeywords'], value: nextRules.customKeywords },
          { op: 'set', path: ['customPatterns'], value: nextRules.customPatterns },
        ], 'save', 'saved', 'saveFailed')
      }

      const reset = () => {
        if (locked || !overridden) return
        applyMutation(FIELDS.map(field => ({ op: 'unset', path: [field] })), 'reset', 'resetDone', 'resetFailed')
      }

      const style = h('style', { 'data-plugin-css': `${PACKAGE_NAME}/config` }, CSS)

      if (!ready) {
        const message = status === 'unavailable' ? t('unavailable') : t('loading')
        return h('section', { className: 'dka-card', 'aria-busy': status === 'loading' ? 'true' : 'false', 'data-status': status || 'loading' }, style,
          h('p', { className: 'dka-status', role: 'status' }, message))
      }

      return h('section', { className: 'dka-card', 'aria-busy': busy ? 'true' : 'false' }, style,
        h('div', { className: 'dka-head' },
          h('h3', { className: 'dka-title', id: 'dka-title' }, t('title')),
          h('p', { className: 'dka-hint' }, t('intro'))),
        !writable ? h('p', { className: 'dka-note', 'data-kind': 'err', role: 'status' }, t('readonly')) : null,
        h('div', { className: 'dka-field' },
          h('span', { className: 'dka-label', id: 'dka-mode-label' }, t('mode.label')),
          h('div', { className: 'dka-modes', role: 'radiogroup', 'aria-labelledby': 'dka-mode-label', 'aria-describedby': 'dka-mode-hint' },
            [
              { value: 'auto', label: t('mode.auto'), desc: t('mode.autoDesc') },
              { value: 'custom', label: t('mode.custom'), desc: t('mode.customDesc') },
            ].map(option => h('label', {
              key: option.value,
              className: 'dka-mode',
              'data-checked': draft.mode === option.value ? 'true' : 'false',
              'data-disabled': locked ? 'true' : 'false',
            },
              h('input', {
                type: 'radio',
                className: 'dka-radio',
                name: 'dka-trigger-mode',
                value: option.value,
                checked: draft.mode === option.value,
                disabled: locked,
                onChange: () => changeDraft({ mode: option.value }),
              }),
              h('span', { className: 'dka-mode-copy' },
                h('span', { className: 'dka-mode-title' }, option.label),
                h('span', { className: 'dka-mode-desc' }, option.desc))))),
          h('p', { className: 'dka-hint', id: 'dka-mode-hint' }, t('mode.hint'))),
        h('div', { className: 'dka-field' },
          h('label', { className: 'dka-label', htmlFor: 'dka-keywords' }, t('keywords.label')),
          h('textarea', {
            id: 'dka-keywords',
            className: 'dka-input',
            value: draft.keywordsText,
            placeholder: t('keywords.placeholder'),
            disabled: locked,
            spellCheck: false,
            autoCapitalize: 'off',
            autoCorrect: 'off',
            'aria-describedby': 'dka-keywords-hint',
            onChange: event => changeDraft({ keywordsText: event.target.value }),
          }),
          h('p', { className: 'dka-hint', id: 'dka-keywords-hint' }, t('keywords.hint'))),
        h('div', { className: 'dka-field' },
          h('label', { className: 'dka-label', htmlFor: 'dka-patterns' }, t('patterns.label')),
          h('textarea', {
            id: 'dka-patterns',
            className: 'dka-input',
            value: draft.patternsText,
            placeholder: t('patterns.placeholder'),
            disabled: locked,
            spellCheck: false,
            autoCapitalize: 'off',
            autoCorrect: 'off',
            'aria-invalid': patternErrors.length > 0 ? 'true' : 'false',
            'aria-describedby': patternErrors.length > 0 ? 'dka-patterns-hint dka-patterns-error' : 'dka-patterns-hint',
            onChange: event => changeDraft({ patternsText: event.target.value }),
          }),
          h('p', { className: 'dka-hint', id: 'dka-patterns-hint' }, t('patterns.hint')),
          patternErrors.length > 0
            ? h('p', { className: 'dka-error', id: 'dka-patterns-error', role: 'alert' },
              t('patterns.error') + patternErrors.map(error => ` #${error.line} ${error.message}`).join('；'))
            : null),
        h('div', { className: 'dka-actions' },
          h('button', {
            type: 'button',
            className: 'dka-btn dka-btn-primary',
            disabled: locked || !dirty || patternErrors.length > 0,
            onClick: save,
          }, busyAction === 'save' ? t('saving') : t('save')),
          h('button', {
            type: 'button',
            className: 'dka-btn dka-btn-secondary',
            disabled: locked || !overridden,
            onClick: reset,
          }, busyAction === 'reset' ? t('resetting') : t('reset'))),
        note
          ? h('p', {
            className: 'dka-note',
            'data-kind': note.kind,
            role: note.kind === 'err' ? 'alert' : 'status',
          }, note.text)
          : null)
    }

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), `${PACKAGE_NAME}: dictionaries`)
      const t = ctx.locale.bind(NS)

      // configForms is optional at activation: old or trimmed deployments simply
      // omit the settings card instead of failing the whole plugin.
      ctx.inject(['configForms'], (inner) => {
        const configForms = inner.configForms
        if (!configForms || typeof configForms.get !== 'function' || typeof configForms.whileServed !== 'function') return
        const form = configForms.get(ENTRY_ID)
        if (!form || typeof form.getSnapshot !== 'function' || typeof form.subscribe !== 'function') return

        const store = {
          getSnapshot: () => form.getSnapshot(),
          subscribe: listener => form.subscribe(listener),
        }

        inner.effect(() => configForms.whileServed([ENTRY_ID], () =>
          inner.slots.inject('plugins.bundle.config', () =>
            inner.slots.register({
              name: 'plugins.bundle.config',
              key: PACKAGE_NAME,
              locale: NS,
              inject: () => ({
                hooks: { karpathyConfig: store },
                mutate: (ops, revision) => form.mutate(ops, revision),
                t,
              }),
            }, SettingsCard))), `${PACKAGE_NAME}: plugins-page card`)
      })
    }

    exports.name = '@mrmingzhang/dsh-karpathy-auto'
    exports.inject = ['slots', 'locale']
    exports.apply = apply
    return module.exports
  },
})
