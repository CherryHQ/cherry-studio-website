import { motion } from 'framer-motion'
import { LockKeyhole, Minus } from 'lucide-react'
import { type FormEvent, useEffect, useRef, useState } from 'react'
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

export function TutorialRequestWidget() {
  const { t } = useTranslation('translation', { keyPrefix: 'videos.request' })
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(emptyDraft)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<RequestError>()
  const launcher = useRef<HTMLButtonElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const dock = useRef<HTMLDivElement>(null)
  const wasOpen = useRef(false)

  useEffect(() => {
    if (!open) {
      if (wasOpen.current) launcher.current?.focus({ preventScroll: true })
      return
    }
    wasOpen.current = true
    const desktop = window.matchMedia('(pointer: fine) and (min-width: 700px)').matches
    const target = desktop ? form.current?.querySelector<HTMLInputElement>('input[name="topic"]') : null
    const focusTarget = target ?? form.current
    focusTarget?.focus({ preventScroll: true })

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented && !event.isComposing) setOpen(false)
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
  }, [open])

  function update(change: Partial<TutorialRequest>) {
    setDraft((previous) => ({ ...previous, ...change }))
    if (error && (error in change || error === 'failed' || error === 'rateLimited')) setError(undefined)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending) return
    setSending(true)
    setError(undefined)
    const result = await submitTutorialRequest(draft)
    setSending(false)
    if (result === 'saved') {
      setDraft(emptyDraft)
      setOpen(false)
    } else {
      setError(result)
    }
  }

  useEffect(() => {
    if (!open || !error) return
    const field = form.current?.querySelector<HTMLElement>('[aria-invalid=true]')
    field?.focus({ preventScroll: true })
    field?.scrollIntoView({ block: 'nearest' })
  }, [open, error])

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
      <motion.div
        layout
        layoutDependency={open}
        role={open ? 'dialog' : undefined}
        aria-labelledby={open ? 'tutorial-title' : undefined}
        transition={{ layout: { duration: 0.26, ease: [0.2, 0.78, 0.18, 1] } }}
        className={cn(
          'border border-[var(--ink)]/10 bg-[var(--surface)] text-[var(--ink)] dark:shadow-black/40',
          open
            ? 'rounded-[23px] shadow-[0_18px_52px_-10px_#0e162531,0_3px_10px_#15182b0c]'
            : 'rounded-full shadow-[0_10px_32px_-7px_#161c3026,0_2px_7px_#1719280e]'
        )}>
        {!open ? (
          <button
            ref={launcher}
            type="button"
            aria-haspopup="dialog"
            onClick={() => setOpen(true)}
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
                onClick={() => setOpen(false)}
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
              {error === 'failed' || error === 'rateLimited' ? (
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
                {t(sending ? 'sending' : 'submit')}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </motion.div>
  )
}
