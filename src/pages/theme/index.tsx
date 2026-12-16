import { ChevronDown, Loader2, Plus, Search, X } from 'lucide-react'
import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { fetchWebsiteConfigs, safePublicURL } from '@/assets/js/website-api'
import { Button } from '@/components/ui/button'
import FooterBar from '@/components/website/FooterBar'
import { usePageMeta } from '@/hooks/usePageMeta'
import { cn } from '@/lib/utils'
import { ProductFooter, useProductSettings } from '@/pages/home-agents/ProductLayout'
import { productTheme } from '@/pages/home-agents/productStyles'
import { ThemeCard } from './ThemeCard'
import { type Category, categories, pageSize, searchParams, useThemes } from './useThemes'

interface ErrorBoundaryProps {
  children: React.ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

const ErrorBoundaryContent: React.FC = () => {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center">
      <h2 className="text-foreground mb-4 text-xl font-semibold">{t('theme_page.loading_error')}</h2>
      <Button onClick={() => window.location.reload()}>{t('theme_page.refresh_page')}</Button>
    </div>
  )
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    console.error('Error caught by ErrorBoundary:', error)
    return { hasError: true }
  }

  render() {
    if (this.state.hasError) {
      return <ErrorBoundaryContent />
    }
    return this.props.children
  }
}

interface SubmitModalProps {
  isOpen: boolean
  onClose: () => void
  exampleImageURL: string
}

const SubmitModal: React.FC<SubmitModalProps> = ({ isOpen, onClose, exampleImageURL }) => {
  const { t } = useTranslation()
  const submissionAttempt = useRef<{ fingerprint: string; key: string } | null>(null)
  const [localFormData, setLocalFormData] = useState({
    name: '',
    author: '',
    light_mode: true,
    dark_mode: false,
    version: '',
    code: '',
    cdn_link: '',
    title: [] as string[]
  })

  const [lightImage, setLightImage] = useState<File | null>(null)
  const [darkImage, setDarkImage] = useState<File | null>(null)
  const [currentTag, setCurrentTag] = useState('')
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [internalPreviewUrl, setInternalPreviewUrl] = useState<string | null>(null)
  const [internalPreviewClosing, setInternalPreviewClosing] = useState(false)
  const internalPreviewCloseTimerRef = useRef<number | null>(null)

  const handleInternalPreview = (e: React.MouseEvent, url: string) => {
    e.preventDefault()
    e.stopPropagation()

    if (internalPreviewCloseTimerRef.current) {
      window.clearTimeout(internalPreviewCloseTimerRef.current)
      internalPreviewCloseTimerRef.current = null
    }

    setInternalPreviewUrl(url)
    setInternalPreviewClosing(false)
  }

  const closeInternalPreview = () => {
    if (internalPreviewClosing) return

    setInternalPreviewClosing(true)

    if (internalPreviewCloseTimerRef.current) {
      window.clearTimeout(internalPreviewCloseTimerRef.current)
    }

    internalPreviewCloseTimerRef.current = window.setTimeout(() => {
      setInternalPreviewUrl(null)
      setInternalPreviewClosing(false)
      internalPreviewCloseTimerRef.current = null
    }, 200)
  }

  useEffect(() => {
    return () => {
      if (internalPreviewCloseTimerRef.current) {
        window.clearTimeout(internalPreviewCloseTimerRef.current)
      }
    }
  }, [])

  const InternalPreviewModal = () => {
    if (!internalPreviewUrl) return null

    return (
      <div
        className={cn(
          'fixed inset-0 z-[10004] flex items-center justify-center bg-black/70 p-5 duration-200',
          internalPreviewClosing ? 'animate-out fade-out-0' : 'animate-in fade-in-0'
        )}
        onClick={closeInternalPreview}>
        <div
          className={cn(
            'bg-card relative max-h-[90%] max-w-[90%] overflow-auto rounded-lg p-2.5 duration-200',
            internalPreviewClosing ? 'animate-out fade-out-0 zoom-out-95' : 'animate-in fade-in-0 zoom-in-95'
          )}
          onClick={(e) => e.stopPropagation()}>
          <button
            className="bg-primary absolute top-1.5 right-1.5 z-10 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-sm text-white"
            onClick={closeInternalPreview}
            type="button">
            <X className="h-4 w-4" />
          </button>
          <img
            src={internalPreviewUrl}
            alt={t('theme_page.preview_example')}
            className="block max-h-[80vh] max-w-full"
          />
        </div>
      </div>
    )
  }

  const resetForm = useCallback(() => {
    setLocalFormData({
      name: '',
      author: '',
      light_mode: true,
      dark_mode: false,
      version: '',
      code: '',
      cdn_link: '',
      title: []
    })
    setLightImage(null)
    setDarkImage(null)
    setCurrentTag('')
    setSubmitSuccess(false)
    setSubmitError(null)
  }, [])

  const handleClose = useCallback(() => {
    onClose()
    setTimeout(resetForm, 300)
  }, [onClose, resetForm])

  const updateField = useCallback((field: string, value: string | boolean) => {
    setLocalFormData((prev) => ({ ...prev, [field]: value }))
  }, [])

  const handleTagKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if ((e.key === 'Enter' || e.key === ',') && currentTag.trim()) {
        e.preventDefault()
        if (!localFormData.title.includes(currentTag.trim())) {
          setLocalFormData((prev) => ({
            ...prev,
            title: [...prev.title, currentTag.trim()]
          }))
        }
        setCurrentTag('')
      }
    },
    [currentTag, localFormData.title]
  )

  const handleRemoveTag = useCallback((index: number) => {
    setLocalFormData((prev) => ({
      ...prev,
      title: prev.title.filter((_, i) => i !== index)
    }))
  }, [])

  const handleImageChange = useCallback((e: React.ChangeEvent<HTMLInputElement>, type: 'light' | 'dark') => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0]

      const isImage = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(file.type)
      const isLt2M = file.size / 1024 / 1024 < 2

      if (!isImage) {
        alert(t('theme_page.submit_modal.validation.file_type_error'))
        return
      }

      if (!isLt2M) {
        alert(t('theme_page.submit_modal.image_size_error'))
        return
      }

      if (type === 'light') {
        setLightImage(file)
      } else {
        setDarkImage(file)
      }
    }
  }, [])

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()

      if (!localFormData.name.trim()) {
        setSubmitError(t('theme_page.submit_modal.validation.name_required'))
        return
      }

      if (!localFormData.author.trim()) {
        setSubmitError(t('theme_page.submit_modal.author_required'))
        return
      }

      if (!localFormData.version.trim() || !/^\d+(\.\d+)*$/.test(localFormData.version)) {
        setSubmitError(t('theme_page.submit_modal.version_invalid'))
        return
      }

      if (!localFormData.code.trim()) {
        setSubmitError(t('theme_page.submit_modal.validation.code_required'))
        return
      }

      if (localFormData.light_mode && !lightImage) {
        setSubmitError(t('theme_page.submit_modal.validation.light_image_required'))
        return
      }

      if (localFormData.dark_mode && !darkImage) {
        setSubmitError(t('theme_page.submit_modal.validation.dark_image_required'))
        return
      }

      setIsSubmitting(true)
      setSubmitError(null)

      try {
        const fingerprint = JSON.stringify([
          localFormData,
          lightImage && [lightImage.name, lightImage.size, lightImage.lastModified],
          darkImage && [darkImage.name, darkImage.size, darkImage.lastModified]
        ])
        if (submissionAttempt.current?.fingerprint !== fingerprint)
          submissionAttempt.current = { fingerprint, key: crypto.randomUUID() }
        const body = new FormData()
        body.append('content', JSON.stringify({ ...localFormData, description: '' }))
        if (localFormData.light_mode && lightImage) body.append('light_pic', lightImage)
        if (localFormData.dark_mode && darkImage) body.append('dark_pic', darkImage)
        const response = await fetch('/api/website/theme-submissions', {
          method: 'POST',
          headers: { 'Idempotency-Key': submissionAttempt.current.key },
          body
        })

        if (!response.ok) {
          throw new Error(`提交失败: ${response.status} ${response.statusText}`)
        }

        setSubmitSuccess(true)

        setTimeout(() => {
          onClose()
        }, 1500)
      } catch (error) {
        console.error('提交失败:', error)
        setSubmitError(error instanceof Error ? error.message : t('theme_page.submit_modal.submit_error'))
      } finally {
        setIsSubmitting(false)
      }
    },
    [localFormData, lightImage, darkImage, onClose]
  )

  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!isOpen) return
    const modal = dialog.current
    modal?.showModal()
    return () => modal?.close()
  }, [isOpen])

  if (!isOpen) return null

  return (
    <dialog
      ref={dialog}
      aria-label={t('theme_page.submit_modal.title')}
      onCancel={(event) => {
        event.preventDefault()
        if (internalPreviewUrl) closeInternalPreview()
        else if (!isSubmitting) handleClose()
      }}
      className="m-auto w-[92vw] max-w-2xl overflow-visible bg-transparent text-[var(--ink)] backdrop:bg-black/50">
      <div className="animate-in fade-in slide-in-from-bottom-4 border-border bg-card relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border shadow-2xl">
        <div className="border-border flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-foreground text-xl font-semibold">{t('theme_page.submit_modal.title')}</h2>
          <button
            aria-label={t('theme_page.submit_modal.close')}
            className="text-muted-foreground hover:text-foreground text-2xl transition-colors"
            onClick={handleClose}
            type="button">
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="max-h-[calc(90vh-70px)] overflow-y-auto p-6">
          {submitSuccess ? (
            <div className="flex flex-col items-center py-10 text-center">
              <div className="bg-primary/10 text-primary mb-5 flex h-24 w-24 items-center justify-center rounded-full text-5xl">
                ✓
              </div>
              <h3 className="text-foreground mb-3 text-2xl font-semibold">
                {t('theme_page.submit_modal.success_title')}
              </h3>
              <p className="text-muted-foreground mb-6">{t('theme_page.submit_modal.success_message')}</p>
              <Button onClick={handleClose}>{t('theme_page.submit_modal.close')}</Button>
            </div>
          ) : (
            <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
              <div className="flex flex-col gap-2">
                <label htmlFor="name" className="text-foreground font-medium">
                  {t('theme_page.submit_modal.name_label')}
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  value={localFormData.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder={t('theme_page.submit_modal.name_placeholder')}
                  className="border-border bg-secondary/30 text-foreground focus:border-ring rounded-lg border px-3 py-2.5 transition-colors focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="author" className="text-foreground font-medium">
                  {t('theme_page.submit_modal.author_label')}
                </label>
                <input
                  type="text"
                  id="author"
                  name="author"
                  required
                  value={localFormData.author}
                  onChange={(e) => updateField('author', e.target.value)}
                  placeholder={t('theme_page.submit_modal.author_placeholder')}
                  className="border-border bg-secondary/30 text-foreground focus:border-ring rounded-lg border px-3 py-2.5 transition-colors focus:outline-none"
                />
              </div>

              <div className="flex gap-5">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="light_mode"
                    name="light_mode"
                    checked={localFormData.light_mode}
                    onChange={(e) => updateField('light_mode', e.target.checked)}
                    className="border-border text-primary focus-visible:ring-ring h-4 w-4 rounded"
                  />
                  <label htmlFor="light_mode" className="text-foreground">
                    {t('theme_page.submit_modal.support_light_mode')}
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="dark_mode"
                    name="dark_mode"
                    checked={localFormData.dark_mode}
                    onChange={(e) => updateField('dark_mode', e.target.checked)}
                    className="border-border text-primary focus-visible:ring-ring h-4 w-4 rounded"
                  />
                  <label htmlFor="dark_mode" className="text-foreground">
                    {t('theme_page.submit_modal.support_dark_mode')}
                  </label>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="version" className="text-foreground font-medium">
                  {t('theme_page.submit_modal.version_label')}
                </label>
                <input
                  type="text"
                  id="version"
                  name="version"
                  required
                  value={localFormData.version}
                  onChange={(e) => {
                    if (/^[0-9.]*$/.test(e.target.value)) {
                      updateField('version', e.target.value)
                    }
                  }}
                  placeholder={t('theme_page.submit_modal.version_placeholder')}
                  className="border-border bg-secondary/30 text-foreground focus:border-ring rounded-lg border px-3 py-2.5 transition-colors focus:outline-none"
                />
                <p className="text-muted-foreground mt-1 text-xs">{t('theme_page.submit_modal.version_hint')}</p>
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="code" className="text-foreground font-medium">
                  {t('theme_page.submit_modal.code_label')}
                </label>
                <textarea
                  id="code"
                  name="code"
                  required
                  value={localFormData.code}
                  onChange={(e) => updateField('code', e.target.value)}
                  placeholder={t('theme_page.submit_modal.code_placeholder')}
                  rows={10}
                  className="border-border bg-secondary/30 text-foreground focus:border-ring min-h-[200px] rounded-lg border px-3 py-2.5 font-mono whitespace-pre transition-colors focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="cdn_link" className="text-foreground font-medium">
                  {t('theme_page.submit_modal.cdn_link_label')}
                </label>
                <input
                  type="url"
                  id="cdn_link"
                  name="cdn_link"
                  value={localFormData.cdn_link}
                  onChange={(e) => updateField('cdn_link', e.target.value)}
                  placeholder={t('theme_page.submit_modal.cdn_link_placeholder')}
                  className="border-border bg-secondary/30 text-foreground focus:border-ring rounded-lg border px-3 py-2.5 transition-colors focus:outline-none"
                />
              </div>

              {localFormData.light_mode && (
                <div className="flex flex-col gap-2">
                  <label htmlFor="light_pic" className="text-foreground font-medium">
                    {t('theme_page.submit_modal.light_image_label')}
                  </label>
                  <div className="border-border overflow-hidden rounded-lg border-2 border-dashed">
                    {lightImage ? (
                      <div className="relative">
                        <img
                          src={URL.createObjectURL(lightImage)}
                          alt={t('theme_page.light_mode_preview')}
                          className="block max-h-72 w-full object-contain"
                        />
                        <button
                          type="button"
                          className="absolute right-2.5 bottom-2.5 rounded bg-black/60 px-3 py-1.5 text-xs text-white"
                          onClick={() => setLightImage(null)}>
                          {t('theme_page.submit_modal.remove_image')}
                        </button>
                      </div>
                    ) : (
                      <div
                        className="hover:bg-secondary/30 flex cursor-pointer flex-col items-center justify-center gap-2.5 p-8 transition-colors"
                        onClick={() => document.getElementById('light_pic')?.click()}>
                        <span className="text-muted-foreground text-2xl">📷</span>
                        <span className="text-foreground">{t('theme_page.submit_modal.upload_image')}</span>
                        <span className="text-muted-foreground mt-2 text-xs">
                          {t('theme_page.submit_modal.image_format_hint')}
                        </span>
                      </div>
                    )}
                    <input
                      type="file"
                      id="light_pic"
                      name="light_pic"
                      accept=".jpg,.jpeg,.png,.gif,.webp"
                      onChange={(e) => handleImageChange(e, 'light')}
                      className="hidden"
                    />
                  </div>
                  <p className="text-muted-foreground mt-1 text-xs">
                    {t('theme_page.submit_modal.preview_background_hint')}
                    <a
                      href="#"
                      onClick={(e) => handleInternalPreview(e, exampleImageURL)}
                      className="text-primary ml-1 hover:underline">
                      {t('theme_page.view_example')}
                    </a>
                  </p>
                </div>
              )}

              {localFormData.dark_mode && (
                <div className="flex flex-col gap-2">
                  <label htmlFor="dark_pic" className="text-foreground font-medium">
                    {t('theme_page.submit_modal.dark_image_label')}
                  </label>
                  <div className="border-border overflow-hidden rounded-lg border-2 border-dashed">
                    {darkImage ? (
                      <div className="relative">
                        <img
                          src={URL.createObjectURL(darkImage)}
                          alt={t('theme_page.dark_mode_preview')}
                          className="block max-h-72 w-full object-contain"
                        />
                        <button
                          type="button"
                          className="absolute right-2.5 bottom-2.5 rounded bg-black/60 px-3 py-1.5 text-xs text-white"
                          onClick={() => setDarkImage(null)}>
                          {t('theme_page.submit_modal.remove_image')}
                        </button>
                      </div>
                    ) : (
                      <div
                        className="hover:bg-secondary/30 flex cursor-pointer flex-col items-center justify-center gap-2.5 p-8 transition-colors"
                        onClick={() => document.getElementById('dark_pic')?.click()}>
                        <span className="text-muted-foreground text-2xl">📷</span>
                        <span className="text-foreground">{t('theme_page.submit_modal.upload_image')}</span>
                        <span className="text-muted-foreground mt-2 text-xs">
                          {t('theme_page.submit_modal.image_format_hint')}
                        </span>
                      </div>
                    )}
                    <input
                      type="file"
                      id="dark_pic"
                      name="dark_pic"
                      accept=".jpg,.jpeg,.png,.gif,.webp"
                      onChange={(e) => handleImageChange(e, 'dark')}
                      className="hidden"
                    />
                  </div>
                  <p className="text-muted-foreground mt-1 text-xs">
                    {t('theme_page.submit_modal.preview_background_hint')}
                    <a
                      href="#"
                      onClick={(e) => handleInternalPreview(e, exampleImageURL)}
                      className="text-primary ml-1 hover:underline">
                      {t('theme_page.view_example')}
                    </a>
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <label htmlFor="title" className="text-foreground font-medium">
                  {t('theme_page.submit_modal.tags_label')}
                </label>
                <div className="flex flex-col gap-2">
                  <input
                    type="text"
                    id="title"
                    value={currentTag}
                    onChange={(e) => setCurrentTag(e.target.value.replace(/[^\w\u4e00-\u9fa5]/g, ''))}
                    onKeyDown={handleTagKeyDown}
                    placeholder={t('theme_page.submit_modal.tags_placeholder')}
                    className="border-border bg-secondary/30 text-foreground focus:border-ring rounded-lg border px-3 py-2.5 transition-colors focus:outline-none"
                  />
                  <div className="flex flex-wrap gap-2">
                    {localFormData.title.map((tag, index) => (
                      <span
                        key={index}
                        className="bg-primary/10 text-primary inline-flex items-center gap-1.5 rounded px-2 py-1 text-sm">
                        {tag}
                        <button
                          type="button"
                          className="text-primary hover:text-primary/80"
                          onClick={() => handleRemoveTag(index)}>
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
                <p className="text-muted-foreground mt-1 text-xs">{t('theme_page.submit_modal.tags_hint')}</p>
              </div>

              {submitError && (
                <div className="bg-destructive/10 text-destructive flex items-center gap-2 rounded-lg px-4 py-3 text-sm">
                  <span>⚠</span> {submitError}
                </div>
              )}

              <div className="mt-5 flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={handleClose} disabled={isSubmitting}>
                  {t('theme_page.submit_modal.cancel')}
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      {t('theme_page.submit_modal.submitting')}
                    </>
                  ) : (
                    t('theme_page.submit_modal.submit')
                  )}
                </Button>
              </div>
            </form>
          )}
        </div>

        {internalPreviewUrl && <InternalPreviewModal />}
      </div>
    </dialog>
  )
}

interface ThemeResultsProps {
  query: string
  category: Category
  count: number
  loadMore: () => void
  reset: () => void
  onFilter: (key: 'author' | 'tag', value: string) => void
}

function ThemeResults({ query, category, count, loadMore, reset, onFilter }: ThemeResultsProps) {
  const { t } = useTranslation()
  const { items, loading, failed, retry, hasMore } = useThemes(query, category, count)
  const button =
    'inline-flex h-[54px] min-w-[166px] cursor-pointer items-center justify-center gap-3 rounded-full border border-[var(--edge)] px-6 font-medium transition-colors hover:bg-[var(--tint)] disabled:cursor-wait'

  return (
    <div aria-busy={loading}>
      <div className="grid grid-cols-1 gap-x-[clamp(20px,1.67vw,32px)] gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:gap-y-14">
        {items.map((item) => (
          <ThemeCard key={`${category}:${item.id}`} item={item} category={category} onFilter={onFilter} />
        ))}
        {loading &&
          !items.length &&
          Array.from({ length: 6 }, (_, index) => (
            <div key={index} aria-hidden="true" className="motion-safe:animate-pulse">
              <div className="aspect-video rounded-2xl bg-[var(--tint)]" />
              <div className="mt-5 h-4 w-2/5 rounded-full bg-[var(--tint)]" />
              <div className="mt-3 mb-14 h-6 w-3/5 rounded-full bg-[var(--tint)]" />
            </div>
          ))}
      </div>
      <div aria-live="polite" className="text-center not-empty:mt-12 xl:not-empty:mt-16">
        {failed ? (
          <>
            <p className="mb-5 text-[var(--sub)]">{t('theme_page.notifications.data_fetch_error')}</p>
            <button type="button" onClick={retry} className={button}>
              {t('theme_page.retry')}
            </button>
          </>
        ) : !items.length ? (
          loading ? (
            <span className="sr-only">{t('theme_page.loading')}</span>
          ) : (
            <>
              <p className="mb-5 text-[var(--sub)]">{t('theme_page.no_results')}</p>
              <button type="button" onClick={reset} className={button}>
                {t('theme_page.clear_all_filters')}
              </button>
            </>
          )
        ) : (
          hasMore && (
            <button type="button" onClick={loadMore} disabled={loading} className={button}>
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  {t('theme_page.loading_more')}
                </>
              ) : (
                <>
                  {t('theme_page.load_more')}
                  <ChevronDown size={16} />
                </>
              )}
            </button>
          )
        )}
      </div>
    </div>
  )
}

export default function ThemePage() {
  const { t } = useTranslation()
  const { language, c, dark, zh } = useProductSettings()
  usePageMeta('theme')
  const [category, setCategory] = useState<Category>('all')
  const [count, setCount] = useState(pageSize)
  const [value, setValue] = useState('')
  const [query, setQuery] = useState('')
  const [submitModalOpen, setSubmitModalOpen] = useState(false)
  const [exampleImageURL, setExampleImageURL] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const toolbar = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!submitModalOpen) return
    let active = true
    fetchWebsiteConfigs()
      .then((values) => {
        if (active) setExampleImageURL(safePublicURL(values['theme.example_image']))
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [submitModalOpen])

  function search(text: string, params = searchParams(text)) {
    setValue(text)
    setQuery(params.toString())
    setCount(pageSize)
  }

  function filter(key: 'author' | 'tag', value: string) {
    const params = new URLSearchParams(query)
    if (params.get(key) === value) params.delete(key)
    else params.set(key, value)
    const tokens = [
      params.has('tag') && `#${params.get('tag')}`,
      params.has('author') && `@${params.get('author')}`,
      params.get('search')
    ]
    search(tokens.filter(Boolean).join(' '), params)
    toolbar.current?.scrollIntoView({ block: 'start' })
  }

  function changeCategory(next: Category) {
    setCategory(next)
    setCount(pageSize)
  }

  return (
    <ErrorBoundary>
      <div
        lang={language}
        data-zh={zh}
        data-dark={dark}
        className={cn(productTheme(dark), 'relative isolate pt-[65px] md:pt-[73px] xl:pt-[81px]')}>
        <main
          id="themes-content"
          tabIndex={-1}
          className="mx-auto min-h-[75svh] w-[90%] max-w-[1344px] pt-[clamp(44px,4.375vw,84px)] pb-[clamp(64px,5vw,96px)] md:w-[85%] group-data-[dark=false]/site:[--sub:#65676e]">
          <h1
            className={cn(
              'text-[clamp(38px,4vw,68px)] leading-[1.18]',
              zh ? 'font-semibold tracking-[-.03em]' : 'font-medium tracking-[-.055em]'
            )}>
            {t('theme_page.title')}
          </h1>
          <p className="mt-4 text-[clamp(15px,1.1vw,18px)] leading-relaxed text-[var(--sub)]">
            {t('theme_page.subtitle')}
          </p>
          <div
            ref={toolbar}
            className="mt-[clamp(32px,3vw,56px)] mb-6 flex scroll-mt-28 flex-col-reverse gap-4 xl:mb-8 xl:flex-row xl:items-center xl:justify-between">
            <nav aria-label={t('theme_page.title')} className="flex gap-1 overflow-x-auto whitespace-nowrap sm:gap-2">
              {categories.map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={key === category}
                  onClick={() => changeCategory(key)}
                  className={cn(
                    'h-11 shrink-0 cursor-pointer rounded-full px-3 text-sm font-medium transition-colors focus-visible:-outline-offset-2 max-[360px]:px-2 sm:px-5 md:text-base',
                    category === key
                      ? 'bg-[var(--ink)] text-[var(--paper)]'
                      : 'text-[var(--sub)] hover:bg-[var(--tint)] hover:text-[var(--ink)]'
                  )}>
                  {t(`theme_page.filters.${key}`)}
                </button>
              ))}
            </nav>
            <div className="flex min-w-0 gap-2 sm:gap-3">
              <form
                role="search"
                onSubmit={(event) => {
                  event.preventDefault()
                  search(value)
                }}
                className="relative flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-[var(--edge)] px-3 transition-colors focus-within:border-current sm:gap-2.5 sm:px-4 xl:w-[280px]">
                <button
                  type="submit"
                  className="cursor-pointer text-[var(--sub)] hover:text-[var(--ink)]"
                  aria-label={t('theme_page.search_button')}>
                  <Search size={18} />
                </button>
                <input
                  ref={input}
                  value={value}
                  type="search"
                  placeholder={t('theme_page.search_placeholder')}
                  aria-label={t('theme_page.search_placeholder')}
                  title={t('theme_page.search_help_tips.combined_search')}
                  onChange={(event) => {
                    const text = event.target.value
                    if (text) setValue(text)
                    else search('')
                  }}
                  className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-sm placeholder:text-[var(--sub)] max-sm:placeholder:text-transparent md:text-sm [&::-webkit-search-cancel-button]:hidden"
                />
                {!value && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-10 text-sm text-[var(--sub)] sm:hidden">
                    {t('theme_page.search_short')}
                  </span>
                )}
                {value && (
                  <button
                    type="button"
                    aria-label={t('articles.clear')}
                    className="cursor-pointer text-[var(--sub)] hover:text-[var(--ink)]"
                    onClick={() => {
                      search('')
                      input.current?.focus()
                    }}>
                    <X size={16} />
                  </button>
                )}
              </form>
              <button
                type="button"
                onClick={() => setSubmitModalOpen(true)}
                className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[var(--ink)] px-3 text-sm font-medium text-[var(--paper)] transition-opacity hover:opacity-80 sm:min-w-[130px] sm:gap-2 sm:px-5 sm:text-base">
                <Plus size={18} />
                {t('theme_page.submit_theme')}
              </button>
            </div>
          </div>
          <ThemeResults
            key={query}
            query={query}
            category={category}
            count={count}
            loadMore={() => setCount((n) => n + pageSize)}
            reset={() => {
              search('')
              changeCategory('all')
            }}
            onFilter={filter}
          />
        </main>
        <SubmitModal
          exampleImageURL={exampleImageURL}
          isOpen={submitModalOpen}
          onClose={() => setSubmitModalOpen(false)}
        />
        <div className="border-t border-[var(--edge)]">
          <ProductFooter language={language} c={c} bottom={<FooterBar />} />
        </div>
      </div>
    </ErrorBoundary>
  )
}
