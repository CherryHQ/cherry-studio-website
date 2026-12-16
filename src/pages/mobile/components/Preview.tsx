import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { type ReactNode, useRef } from 'react'

import { cn } from '@/lib/utils'
import { markPreviewReturn } from '../../../../shared/preview-focus'
import { useMobileCopy } from '../useMobileCopy'

const previewTransition =
  'motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in-0 motion-safe:data-[state=open]:duration-300 motion-safe:data-[state=open]:ease-out motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=closed]:fade-out-0 motion-safe:data-[state=closed]:duration-200 motion-safe:data-[state=closed]:ease-in'

export function Preview({
  src,
  alt,
  className,
  caption
}: {
  src: string
  alt: string
  className: string
  caption: ReactNode
}) {
  const opener = useRef<HTMLButtonElement>(null)
  const { t } = useMobileCopy()
  return (
    <Dialog.Root>
      <Dialog.Trigger
        ref={opener}
        type="button"
        aria-label={`${t('zoom')} · ${alt}`}
        className={cn('cursor-zoom-in data-[preview-return]:outline-none', className)}>
        <img src={src} alt={alt} loading="lazy" className="aspect-square w-full rounded-[inherit] object-cover" />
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
          <Dialog.Title className="sr-only">{alt}</Dialog.Title>
          <img src={src} alt={alt} className="max-h-[86dvh] max-w-[92vw] rounded-xl object-contain" />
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
