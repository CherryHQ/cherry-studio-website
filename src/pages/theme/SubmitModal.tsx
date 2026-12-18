import { Loader2, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const modes = ['light', 'dark'] as const

interface ThemeImageProps {
  mode: (typeof modes)[number]
  file: File | null
  onChange: (file: File | null) => void
  onExample: () => void
}

function ThemeImage({ mode, file, onChange, onExample }: ThemeImageProps) {
  const { t } = useTranslation()
  const [url, setUrl] = useState('')
  const id = `${mode}_pic`

  useEffect(() => {
    if (!file) {
      setUrl('')
      return
    }
    const src = URL.createObjectURL(file)
    setUrl(src)
    return () => URL.revokeObjectURL(src)
  }, [file])

  function selectImage(event: React.ChangeEvent<HTMLInputElement>) {
    const image = event.target.files?.[0]
    event.target.value = ''
    if (!image) return
    if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(image.type)) {
      alert(t('theme_page.submit_modal.validation.file_type_error'))
      return
    }
    if (image.size >= 2 * 1024 * 1024) {
      alert(t('theme_page.submit_modal.image_size_error'))
      return
    }
    onChange(image)
  }

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-foreground font-medium">
        {t(`theme_page.submit_modal.${mode}_image_label`)}
      </label>
      <div className="border-border overflow-hidden rounded-lg border-2 border-dashed">
        {file ? (
          <div className="relative">
            <img
              src={url || undefined}
              alt={t(`theme_page.${mode}_mode_preview`)}
              className="block max-h-72 w-full object-contain"
            />
            <button
              type="button"
              className="absolute right-2.5 bottom-2.5 rounded bg-black/60 px-3 py-1.5 text-xs text-white"
              onClick={() => onChange(null)}>
              {t('theme_page.submit_modal.remove_image')}
            </button>
          </div>
        ) : (
          <label
            htmlFor={id}
            className="hover:bg-secondary/30 flex cursor-pointer flex-col items-center justify-center gap-2.5 p-8 transition-colors">
            <span className="text-muted-foreground text-2xl">📷</span>
            <span className="text-foreground">{t('theme_page.submit_modal.upload_image')}</span>
            <span className="text-muted-foreground mt-2 text-xs">{t('theme_page.submit_modal.image_format_hint')}</span>
          </label>
        )}
        <input
          type="file"
          id={id}
          name={id}
          accept=".jpg,.jpeg,.png,.gif,.webp"
          onChange={selectImage}
          className="hidden"
        />
      </div>
      <p className="text-muted-foreground mt-1 text-xs">
        {t('theme_page.submit_modal.preview_background_hint')}
        <button type="button" onClick={onExample} className="text-primary ml-1 cursor-pointer hover:underline">
          {t('theme_page.view_example')}
        </button>
      </p>
    </div>
  )
}

interface SubmitModalProps {
  isOpen: boolean
  onClose: () => void
  exampleImageURL: string
}

const initialForm = {
  name: '',
  author: '',
  light_mode: true,
  dark_mode: false,
  version: '',
  code: '',
  cdn_link: '',
  title: [] as string[]
}

export default function SubmitModal({ isOpen, onClose, exampleImageURL }: SubmitModalProps) {
  const { t } = useTranslation()
  const submissionAttempt = useRef<{ fingerprint: string; key: string } | null>(null)
  const [localFormData, setLocalFormData] = useState(initialForm)
  const [lightImage, setLightImage] = useState<File | null>(null)
  const [darkImage, setDarkImage] = useState<File | null>(null)
  const [currentTag, setCurrentTag] = useState('')
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [preview, setPreview] = useState<'open' | 'closing' | null>(null)

  useEffect(() => {
    if (preview !== 'closing') return
    const timer = window.setTimeout(() => setPreview(null), 200)
    return () => window.clearTimeout(timer)
  }, [preview])

  function showExample() {
    if (exampleImageURL) setPreview('open')
  }

  const handleClose = useCallback(() => {
    onClose()
    setPreview(null)
    setLocalFormData(initialForm)
    setLightImage(null)
    setDarkImage(null)
    setCurrentTag('')
    setSubmitSuccess(false)
    setSubmitError(null)
  }, [onClose])

  useEffect(() => {
    if (!submitSuccess || !isOpen) return
    const timer = window.setTimeout(handleClose, 1500)
    return () => window.clearTimeout(timer)
  }, [submitSuccess, isOpen, handleClose])

  function updateField<K extends keyof typeof initialForm>(field: K, value: (typeof initialForm)[K]) {
    setLocalFormData((prev) => ({ ...prev, [field]: value }))
  }

  function handleTagKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    const tag = currentTag.trim()
    if (!tag || (event.key !== 'Enter' && event.key !== ',')) return
    event.preventDefault()
    if (!localFormData.title.includes(tag)) {
      setLocalFormData((prev) => ({ ...prev, title: [...prev.title, tag] }))
    }
    setCurrentTag('')
  }

  function handleRemoveTag(index: number) {
    setLocalFormData((prev) => ({ ...prev, title: prev.title.filter((_, i) => i !== index) }))
  }

  async function handleSubmit(e: React.FormEvent) {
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
    } catch (error) {
      console.error('提交失败:', error)
      setSubmitError(error instanceof Error ? error.message : t('theme_page.submit_modal.submit_error'))
    } finally {
      setIsSubmitting(false)
    }
  }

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
        if (preview) setPreview('closing')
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
                {modes.map((mode) => (
                  <label key={mode} className="flex items-center gap-2 text-foreground">
                    <input
                      type="checkbox"
                      id={`${mode}_mode`}
                      name={`${mode}_mode`}
                      checked={localFormData[`${mode}_mode`]}
                      onChange={(e) => updateField(`${mode}_mode`, e.target.checked)}
                      className="border-border text-primary focus-visible:ring-ring h-4 w-4 rounded"
                    />
                    {t(`theme_page.submit_modal.support_${mode}_mode`)}
                  </label>
                ))}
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
                <ThemeImage mode="light" file={lightImage} onChange={setLightImage} onExample={showExample} />
              )}
              {localFormData.dark_mode && (
                <ThemeImage mode="dark" file={darkImage} onChange={setDarkImage} onExample={showExample} />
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

        {preview && (
          <div
            className={cn(
              'fixed inset-0 z-[10004] flex items-center justify-center bg-black/70 p-5 duration-200',
              preview === 'closing' ? 'animate-out fade-out-0' : 'animate-in fade-in-0'
            )}
            onClick={() => setPreview('closing')}>
            <div
              className={cn(
                'bg-card relative max-h-[90%] max-w-[90%] overflow-auto rounded-lg p-2.5 duration-200',
                preview === 'closing' ? 'animate-out fade-out-0 zoom-out-95' : 'animate-in fade-in-0 zoom-in-95'
              )}
              onClick={(e) => e.stopPropagation()}>
              <button
                className="bg-primary absolute top-1.5 right-1.5 z-10 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-sm text-white"
                onClick={() => setPreview('closing')}
                type="button">
                <X className="h-4 w-4" />
              </button>
              <img
                src={exampleImageURL}
                alt={t('theme_page.preview_example')}
                className="block max-h-[80vh] max-w-full"
              />
            </div>
          </div>
        )}
      </div>
    </dialog>
  )
}
