import type { AltchaWidgetElement } from 'altcha'
import { motion, useReducedMotion } from 'framer-motion'
import { Check, LockKeyhole, MessageSquareHeart, Minus, Sparkle, X } from 'lucide-react'
import { createElement, type FormEvent, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { cn } from '@/lib/utils'
import {
  descriptionLimit,
  type RequestError,
  submitTutorialRequest,
  type TutorialRequest,
  topicLimit,
  tutorialProducts
} from './tutorialRequest'

const emptyDraft: TutorialRequest = { product: 'desktop', topic: '', description: '', email: '' }
type Panel = 'closed' | 'form' | 'sent' | 'sentWithEmail'
const label = 'block text-sm leading-6 font-medium'
const note = 'text-[13px] font-normal leading-5 text-[var(--sub)]'
const input = cn(
  'mt-1.5 block w-full rounded-xl border border-[color-mix(in_srgb,var(--ink)_13%,transparent)] bg-transparent px-3 py-2.5 text-base leading-[22px] outline-none transition-colors sm:text-sm',
  'placeholder:text-[var(--sub)]/75 focus:border-[var(--ink)]/60 focus:ring-2 focus:ring-[var(--ink)]/5 aria-invalid:border-[var(--accent-ink)]'
)

function RequestIcon() {
  return (
    <svg aria-hidden="true" className="size-6 shrink-0" viewBox="0 0 32 32" fill="none">
      <path
        d="M6.5 4.8h14.7a5 5 0 0 1 5 5v9.4a5 5 0 0 1-5 5h-8.4l-5.6 4.1c-.7.5-1.5.1-1.5-.7v-3.5a5 5 0 0 1-4.2-4.9V9.8a5 5 0 0 1 5-5Z"
        className="fill-[#fff1ed] dark:fill-[#40242e]"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path d="M11.2 10.4a1 1 0 0 1 1.55-.84l6.5 4.04a1 1 0 0 1 0 1.72l-6.5 4.08a1 1 0 0 1-1.55-.84Z" fill="#ea3b4f" />
      <circle cx="25.4" cy="6.5" r="6.2" fill="var(--surface)" />
      <path d="M25.4 2.7v7.6m-3.8-3.8h7.6" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  )
}

function SuccessIcon() {
  const reducedMotion = useReducedMotion()
  return (
    <motion.div
      aria-hidden="true"
      initial={reducedMotion ? false : { scale: 0.65, rotate: -12 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 270, damping: 14 }}
      className="relative mx-auto grid size-16 place-items-center rounded-full bg-[#fff0ef] text-[#dc4555] dark:bg-[#46252a] dark:text-[#ff8793]">
      <MessageSquareHeart
        size={34}
        strokeWidth={1.9}
        className="fill-white dark:fill-[#46252a] [&>path:last-child]:fill-current"
      />
      <span className="absolute right-0 -bottom-0.5 grid size-6 place-items-center rounded-full border-[2.5px] border-[var(--surface)] bg-[#198660] text-white">
        <Check size={13} strokeWidth={3.1} />
      </span>
      <Sparkle strokeWidth={1.8} className="absolute top-1 -right-3.5 size-3.5 fill-[#ffcc56] text-[#d79819]" />
      <Sparkle strokeWidth={1.8} className="absolute bottom-3 -left-4 size-3 fill-[#ffacb1] text-[#e96272]" />
    </motion.div>
  )
}

export function TutorialRequestWidget() {
  const { t } = useTranslation('translation', { keyPrefix: 'videos.request' })
  const reducedMotion = useReducedMotion()
  const [panel, setPanel] = useState<Panel>('closed')
  const expanded = panel !== 'closed'
  const confirmed = panel === 'sent' || panel === 'sentWithEmail'
  const [draft, setDraft] = useState(emptyDraft)
  const [phase, setPhase] = useState<'submit' | 'verifying' | 'sending'>('submit')
  const sending = phase !== 'submit'
  const submitting = useRef(false)
  const captcha = useRef<AltchaWidgetElement>(null)
  const [error, setError] = useState<RequestError>()
  const launcher = useRef<HTMLButtonElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const dock = useRef<HTMLDivElement>(null)
  const done = useRef<HTMLButtonElement>(null)
  const restoreFocus = useRef(false)

  useEffect(() => {
    if (!confirmed) return
    function dismissOutside(event: MouseEvent) {
      if (!dock.current || event.composedPath().includes(dock.current)) return
      // Leave focus on the link or control the visitor clicked.
      restoreFocus.current = false
      setPanel('closed')
    }
    document.addEventListener('click', dismissOutside, true)
    return () => document.removeEventListener('click', dismissOutside, true)
  }, [confirmed])

  useEffect(() => {
    if (!expanded) {
      if (restoreFocus.current) launcher.current?.focus({ preventScroll: true })
      return
    }
    restoreFocus.current = true
    const desktop = window.matchMedia('(pointer: fine) and (min-width: 700px)').matches
    const target = desktop ? form.current?.querySelector<HTMLInputElement>('input[name="topic"]') : null
    const focusTarget = confirmed ? done.current : (target ?? form.current)
    focusTarget?.focus({ preventScroll: true })

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented && !event.isComposing) setPanel('closed')
    }

    // Keep the controls above a mobile keyboard without locking the video list.
    const viewport = window.visualViewport
    const container = dock.current
    function resize() {
      if (!container || !viewport || viewport.scale !== 1) return
      const keyboard = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop)
      container.style.setProperty('--keyboard', `${keyboard}px`)
      container.style.setProperty('--available', `${viewport.height}px`)
    }
    resize()
    viewport?.addEventListener('resize', resize)
    viewport?.addEventListener('scroll', resize)
    document.addEventListener('keydown', handleEscape)
    return () => {
      viewport?.removeEventListener('resize', resize)
      viewport?.removeEventListener('scroll', resize)
      document.removeEventListener('keydown', handleEscape)
      container?.style.removeProperty('--keyboard')
      container?.style.removeProperty('--available')
    }
  }, [expanded, confirmed])

  const formError = error === 'failed' || error === 'rateLimited' || error === 'captcha'

  function update(change: Partial<TutorialRequest>) {
    setDraft((previous) => ({ ...previous, ...change }))
    if (error && (error in change || formError)) setError(undefined)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting.current) return
    submitting.current = true
    setPhase('verifying')
    setError(undefined)
    const widget = captcha.current
    try {
      const result = await submitTutorialRequest(
        draft,
        async (challenge) => {
          await import('altcha')
          if (!widget?.isConnected) return
          await widget.configure({ challenge })
          const result = await widget.verify()
          return widget.isConnected ? result?.payload : undefined
        },
        () => setPhase('sending')
      )
      if (result === 'saved') {
        setDraft(emptyDraft)
        const success = draft.email.trim() ? 'sentWithEmail' : 'sent'
        setPanel((current) => (current === 'form' ? success : current))
      } else {
        setError(result)
      }
    } finally {
      submitting.current = false
      setPhase('submit')
      widget?.reset?.()
    }
  }

  useEffect(() => {
    if (panel !== 'form' || !error) return
    const field = form.current?.querySelector<HTMLElement>('[aria-invalid=true]')
    field?.focus({ preventScroll: true })
    field?.scrollIntoView({ block: 'nearest' })
  }, [panel, error])

  const optional = <span className={cn(note, 'ml-2')}>{t('optional')}</span>
  const message = error && (
    <p id="tutorial-error" role="alert" className="text-[13px] leading-5 text-[var(--accent-ink)]">
      {t(`errors.${error}`, { count: error === 'topic' ? topicLimit : descriptionLimit })}
    </p>
  )
  const fieldProps = (name: keyof TutorialRequest) => ({
    name,
    'aria-invalid': error === name,
    'aria-describedby': error === name ? 'tutorial-error' : undefined
  })

  return (
    <motion.div
      layoutRoot
      ref={dock}
      className={cn(
        'ph-no-capture fixed z-40 [--gap:12px] sm:[--gap:clamp(20px,2.15vw,36px)]',
        'right-[max(var(--gap),env(safe-area-inset-right))] bottom-[calc(max(var(--gap),env(safe-area-inset-bottom))+var(--keyboard,0px))]'
      )}>
      {createElement('altcha-widget', { ref: captcha, hidden: true, display: 'invisible', auto: 'off', workers: 4 })}
      <motion.div
        key={confirmed ? 'confirmation' : 'request'}
        layout={!confirmed && !reducedMotion}
        layoutDependency={expanded}
        initial={confirmed && !reducedMotion ? { opacity: 0, scale: 0.96, y: 4 } : false}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        role={expanded ? 'dialog' : undefined}
        aria-labelledby={expanded ? 'tutorial-title' : undefined}
        aria-describedby={confirmed ? 'tutorial-confirmation' : undefined}
        transition={{ duration: 0.24, ease: [0.2, 0.78, 0.18, 1] }}
        className={cn(
          'border border-[var(--ink)]/10 bg-[var(--surface)] text-[var(--ink)] dark:shadow-black/40',
          expanded
            ? 'rounded-[23px] shadow-[0_18px_52px_-10px_#0e162531,0_3px_10px_#15182b0c]'
            : 'rounded-full shadow-[0_10px_32px_-7px_#161c3026,0_2px_7px_#1719280e]'
        )}>
        {confirmed ? (
          <div className="relative w-[min(334px,calc(100vw-2*var(--gap)-2px))] max-h-[calc(var(--available,100dvh)-2*var(--gap)-2px)] overflow-y-auto px-4 pt-7 pb-5 text-center sm:px-6">
            <button
              type="button"
              aria-label={t('success.dismiss')}
              onClick={() => setPanel('closed')}
              className="absolute top-2 right-2 grid size-10 cursor-pointer place-items-center rounded-full text-[var(--sub)] hover:bg-[var(--tint)] hover:text-[var(--ink)]">
              <X size={17} strokeWidth={1.8} aria-hidden="true" />
            </button>
            <SuccessIcon />
            <h2 id="tutorial-title" className="mt-4 text-xl leading-7 font-semibold tracking-tight">
              {t('success.title')}
            </h2>
            <p id="tutorial-confirmation" className="mt-1.5 text-sm leading-[22px] text-pretty text-[var(--sub)]">
              {t(panel === 'sentWithEmail' ? 'success.withEmail' : 'success.thanks')}
            </p>
            <button
              ref={done}
              type="button"
              onClick={() => setPanel('closed')}
              className="mt-[22px] min-h-11 cursor-pointer rounded-full bg-[var(--ink)] px-6 text-sm font-medium text-[var(--paper)] hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2">
              {t('success.continue')}
            </button>
          </div>
        ) : !expanded ? (
          <button
            ref={launcher}
            type="button"
            aria-haspopup="dialog"
            onClick={() => setPanel('form')}
            className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full pr-4 pl-3.5 text-sm font-medium whitespace-nowrap sm:h-[50px] sm:gap-2.5 sm:pr-5 sm:pl-4 sm:text-[15px] motion-safe:[&>svg]:transition-transform motion-safe:hover:[&>svg]:-rotate-6">
            <RequestIcon />
            {t('title')}
          </button>
        ) : (
          <form
            ref={form}
            aria-busy={sending}
            tabIndex={-1}
            onSubmit={submit}
            noValidate
            autoComplete="off"
            className={cn(
              'flex w-[min(434px,calc(100vw-2*var(--gap)-2px))] flex-col outline-none [--pad:16px] sm:[--pad:22px]',
              'max-h-[calc(var(--available,100dvh)-max(var(--gap),env(safe-area-inset-bottom))-76px)]'
            )}>
            <div className="flex shrink-0 items-center gap-2.5 border-b border-[var(--edge)] px-[var(--pad)] py-2 sm:py-3">
              <RequestIcon />
              <h2 id="tutorial-title" className="text-[17px] font-semibold tracking-tight sm:text-lg">
                {t('title')}
              </h2>
              <button
                type="button"
                aria-label={t('minimize')}
                onClick={() => setPanel('closed')}
                className="-mr-2.5 ml-auto grid size-10 cursor-pointer place-items-center rounded-full text-[var(--sub)] hover:bg-[var(--tint)]">
                <Minus size={20} aria-hidden="true" />
              </button>
            </div>
            <div className="min-h-0 space-y-3.5 overflow-y-auto overscroll-contain scroll-py-12 px-[var(--pad)] py-4 sm:space-y-4">
              <fieldset disabled={sending}>
                <legend className={label}>{t('product')}</legend>
                <div className="mt-1.5 flex flex-wrap gap-1.5 max-[370px]:gap-1 sm:gap-2">
                  {tutorialProducts.map((product) => (
                    <label key={product} className="relative cursor-pointer">
                      <input
                        type="radio"
                        name="product"
                        value={product}
                        className="peer sr-only"
                        checked={draft.product === product}
                        aria-invalid={error === 'product' && draft.product === product}
                        aria-describedby={error === 'product' ? 'tutorial-error' : undefined}
                        onChange={() => update({ product })}
                      />
                      <span
                        className={cn(
                          'inline-flex min-h-9 items-center rounded-full px-2.5 text-[13px] font-medium max-[370px]:px-1.5 max-[370px]:text-xs sm:px-4 sm:text-sm',
                          'transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2',
                          draft.product === product
                            ? 'bg-[var(--ink)] text-[var(--paper)]'
                            : 'bg-[var(--tint)] text-[var(--sub)] hover:bg-[var(--edge)]'
                        )}>
                        {t(`products.${product}`)}
                      </span>
                    </label>
                  ))}
                </div>
                {error === 'product' && message}
              </fieldset>
              <div>
                <label className={label} htmlFor="tutorial-topic">
                  {t('topic')}
                </label>
                <input
                  id="tutorial-topic"
                  {...fieldProps('topic')}
                  required
                  className={input}
                  value={draft.topic}
                  readOnly={sending}
                  onChange={(event) => update({ topic: event.target.value })}
                  placeholder={t(`examples.${draft.product}`)}
                />
                {error === 'topic' && message}
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <label className={label} htmlFor="tutorial-description">
                    {t('description')} {optional}
                  </label>
                  <span className="text-xs text-[var(--sub)] tabular-nums">
                    {Array.from(draft.description).length} / {descriptionLimit}
                  </span>
                </div>
                <textarea
                  id="tutorial-description"
                  {...fieldProps('description')}
                  rows={3}
                  className={cn(input, 'resize-none')}
                  readOnly={sending}
                  value={draft.description}
                  onChange={(event) => update({ description: event.target.value })}
                  placeholder={t('descriptionHint')}
                />
                {error === 'description' && message}
              </div>
              <div>
                <label className={label} htmlFor="tutorial-email">
                  {t('email')} {optional}
                </label>
                <input
                  id="tutorial-email"
                  {...fieldProps('email')}
                  type="email"
                  className={input}
                  value={draft.email}
                  placeholder="name@example.com"
                  spellCheck={false}
                  readOnly={sending}
                  aria-describedby={error === 'email' ? 'tutorial-error' : 'tutorial-email-note'}
                  onChange={(event) => update({ email: event.target.value })}
                />
                <div className="mt-1.5">
                  {error === 'email' ? (
                    message
                  ) : (
                    <p id="tutorial-email-note" className={note}>
                      {t('emailHint')}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[var(--edge)] px-[var(--pad)] py-3 sm:py-3.5">
              {formError ? (
                message
              ) : (
                <span className="flex items-center gap-1.5 text-xs text-[var(--sub)]">
                  <LockKeyhole aria-hidden="true" size={13} className="shrink-0" />
                  {t('privacy')}
                </span>
              )}
              <button
                type="submit"
                disabled={sending}
                className="inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-full bg-[var(--ink)] px-4 text-sm font-medium text-[var(--paper)] transition-opacity hover:opacity-85 disabled:cursor-wait disabled:opacity-60 sm:px-5">
                {t(phase)}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </motion.div>
  )
}
