import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { type ReactNode, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import capabilitiesEn from '@/assets/images/screenshots/mobile/en/agent-capabilities.webp'
import filesEn from '@/assets/images/screenshots/mobile/en/file-library.webp'
import previewEn from '@/assets/images/screenshots/mobile/en/html-preview.webp'
import tabletDrawingEn from '@/assets/images/screenshots/mobile/en/ipad-image-preview.webp'
import drawingEn from '@/assets/images/screenshots/mobile/en/iphone-drawing.webp'
import modelsEn from '@/assets/images/screenshots/mobile/en/iphone-models.webp'
import modelDetailEn from '@/assets/images/screenshots/mobile/en/model-detail.webp'
import boardEn from '@/assets/images/screenshots/mobile/en/painting-board.webp'
import editingEn from '@/assets/images/screenshots/mobile/en/painting-branch.webp'
import pluginsEn from '@/assets/images/screenshots/mobile/en/plugins.webp'
import tripEn from '@/assets/images/screenshots/mobile/en/share-preview.webp'
import capabilitiesZh from '@/assets/images/screenshots/mobile/zh/agent-capabilities.webp'
import filesZh from '@/assets/images/screenshots/mobile/zh/file-library.webp'
import previewZh from '@/assets/images/screenshots/mobile/zh/html-preview.webp'
import tabletDrawingZh from '@/assets/images/screenshots/mobile/zh/ipad-image-preview.webp'
import drawingZh from '@/assets/images/screenshots/mobile/zh/iphone-drawing.webp'
import modelsZh from '@/assets/images/screenshots/mobile/zh/iphone-models.webp'
import modelDetailZh from '@/assets/images/screenshots/mobile/zh/model-detail.webp'
import boardZh from '@/assets/images/screenshots/mobile/zh/painting-board.webp'
import editingZh from '@/assets/images/screenshots/mobile/zh/painting-branch.webp'
import pluginsZh from '@/assets/images/screenshots/mobile/zh/plugins.webp'
import tripZh from '@/assets/images/screenshots/mobile/zh/share-preview.webp'
import { featureHoldMs, useFeatureSteps } from '@/components/demos/primitives/useCenteredPlayback'
import { cn } from '@/lib/utils'
import { markPreviewReturn } from '../../../../shared/preview-focus'
import { useMobileCopy } from '../useMobileCopy'

const captures = {
  trip: { zh: tripZh, en: tripEn },
  preview: { zh: previewZh, en: previewEn },
  files: { zh: filesZh, en: filesEn },
  tablet_drawing: { zh: tabletDrawingZh, en: tabletDrawingEn },
  drawing: { zh: drawingZh, en: drawingEn },
  editing: { zh: editingZh, en: editingEn },
  board: { zh: boardZh, en: boardEn },
  models: { zh: modelsZh, en: modelsEn },
  model_detail: { zh: modelDetailZh, en: modelDetailEn },
  plugins: { zh: pluginsZh, en: pluginsEn },
  capabilities: { zh: capabilitiesZh, en: capabilitiesEn }
}
type Screen = keyof typeof captures

const previewTransition =
  'motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in-0 motion-safe:data-[state=open]:duration-300 motion-safe:data-[state=open]:ease-out motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=closed]:fade-out-0 motion-safe:data-[state=closed]:duration-200 motion-safe:data-[state=closed]:ease-in'

export function Preview({
  src,
  slides = [src],
  alt,
  className,
  caption,
  onZoom,
  onLoad,
  eager
}: {
  src: string
  slides?: readonly string[]
  alt: string
  className: string
  caption?: ReactNode
  onZoom?: () => void
  onLoad?: (src: string) => void
  eager?: boolean
}) {
  const opener = useRef<HTMLButtonElement>(null)
  const { t } = useMobileCopy()
  // Freeze the selected image while a timed demo advances behind the dialog.
  const [zoom, setZoom] = useState<{ src: string; alt: string } | null>(null)
  return (
    <Dialog.Root
      onOpenChange={(open) => {
        if (!open) return
        setZoom({ src, alt })
        onZoom?.()
      }}>
      <Dialog.Trigger
        ref={opener}
        type="button"
        aria-label={`${t('zoom')} · ${alt}`}
        className={cn(
          'cursor-zoom-in data-[preview-return]:outline-none overflow-hidden shadow-[0_25px_60px_#0009]',
          className
        )}>
        <span className={cn('relative block w-full rounded-[inherit]', caption ? 'aspect-square' : 'h-full')}>
          {slides.map((image) => (
            <img
              key={image}
              src={image}
              alt={image === src ? alt : ''}
              onLoad={onLoad && (() => onLoad(image))}
              loading={eager ? 'eager' : 'lazy'}
              className={cn(
                'absolute inset-0 size-full rounded-[inherit] object-cover motion-safe:transition-opacity',
                image === src
                  ? 'z-10 opacity-100 motion-safe:duration-500'
                  : 'opacity-0 motion-safe:delay-500 motion-safe:duration-0'
              )}
            />
          ))}
        </span>
        {caption}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className={cn('fixed inset-0 z-50 bg-black/85 backdrop-blur-lg', previewTransition)} />
        <Dialog.Content
          onCloseAutoFocus={() => markPreviewReturn(opener.current)}
          aria-describedby={undefined}
          className={cn(
            'fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 outline-none motion-safe:data-[state=open]:zoom-in-95 motion-safe:data-[state=closed]:zoom-out-95',
            previewTransition
          )}>
          <Dialog.Title className="sr-only">{zoom?.alt}</Dialog.Title>
          <img src={zoom?.src} alt={zoom?.alt} className="max-h-[86dvh] max-w-[92vw] rounded-xl object-contain" />
          <Dialog.Close
            aria-label={t('close')}
            className="absolute -top-3 -right-2 grid size-11 place-items-center rounded-full border border-white/20 bg-[#1a1a1c] text-white shadow-xl">
            <X size={20} />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export function Device({
  screen,
  className,
  slides,
  onZoom
}: {
  screen: Screen
  className: string
  slides?: readonly Screen[]
  onZoom?: () => void
}) {
  const { t, i18n } = useTranslation()
  const locale = i18n.language.startsWith('zh') ? 'zh' : 'en'
  const tablet = screen === 'tablet_drawing'
  return (
    <div
      className={cn(
        'border border-white/55 bg-linear-to-b from-[#77767a] to-[#272628] p-[2.5px] shadow-2xl',
        tablet ? 'rounded-[5%/3.8%]' : 'rounded-[15%/7%]',
        className
      )}>
      <div
        className={cn(
          'bg-black ring-1 ring-white/40',
          tablet ? 'rounded-[4.6%/3.5%] p-[min(1.4%,8.5px)]' : 'rounded-[14%/6.5%] p-[min(3%,8.5px)]'
        )}>
        <Preview
          src={captures[screen][locale]}
          slides={slides?.map((key) => captures[key][locale])}
          onZoom={onZoom}
          alt={t(`mobile_site.screenshots.${screen}`)}
          className={cn(
            'block w-full',
            tablet ? 'aspect-[3/4] rounded-[3.3%/2.5%]' : 'aspect-[1206/2622] rounded-[12%/5.6%]'
          )}
        />
      </div>
    </div>
  )
}

export function ScreenDemo({ screens, className }: { screens: readonly [Screen, Screen]; className: string }) {
  const { ref, step } = useFeatureSteps([4200, featureHoldMs])
  return (
    <div ref={ref} className={className}>
      <Device screen={screens[step === 1 ? 1 : 0]} slides={screens} className="w-full" />
    </div>
  )
}

// The two unmodified WebP recordings have different frame timings. Only mount
// the animation while playing and start its clock after the image has loaded.
const recordingMs = { zh: 21250, en: 15500 }

export function PaintingDemo({ locale, children }: { locale: 'zh' | 'en'; children: ReactNode }) {
  const { t } = useTranslation()
  const { ref, step, setStep } = useFeatureSteps([null, recordingMs[locale], featureHoldMs])
  const screen = step === 1 ? 'editing' : 'board'
  const board = captures.board[locale]
  const editing = captures.editing[locale]

  // Observe the entire hero because the phone extends above the viewport.
  return (
    <div ref={ref}>
      <div className="relative isolate mx-auto aspect-[486/659] w-[clamp(248px,74vw,330px)] sm:w-[clamp(315px,27vw,410px)] [container-type:inline-size]">
        <div className="absolute inset-x-0 bottom-0 h-[197.53cqw] rounded-[16cqw] border border-white/60 bg-linear-to-b from-[#212124] to-[#68676c] p-[calc(.72cqw-1px)] shadow-2xl">
          <div className="size-full rounded-[15.4cqw] bg-black p-[1.75cqw] ring-1 ring-white/30">
            <Preview
              className="block size-full rounded-[13.6cqw] [&_img]:object-bottom"
              src={captures[screen][locale]}
              slides={step === 0 || step === 1 ? [board, editing] : [board]}
              alt={t(`mobile_site.screenshots.${screen}`)}
              onLoad={(src) => {
                if (step === 0 && src === editing) setStep(1)
              }}
              eager
            />
          </div>
        </div>
      </div>
      {children}
    </div>
  )
}
