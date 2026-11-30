import { m, useReducedMotion } from 'framer-motion'
import { FileText, Globe } from 'lucide-react'
import type { ReactNode } from 'react'

import coverImage from '@/assets/images/paintings/train-window.webp'
import { KyotoPage } from '@/components/demos/mobile/KyotoPage'
import MobileComposerDemo from '@/components/demos/mobile/MobileComposerDemo'
import PhoneFrame from '@/components/demos/mobile/PhoneFrame'
import { useDemoLocale } from '@/components/demos/primitives/useDemoLocale'
import { mobileComposerDemo, mobileFilesDemo } from '@/content/demos/mobile'
import { ease } from '@/lib/motion'
import { cn } from '@/lib/utils'

/** A glass callout that lifts out of the chat when its part lands, then drifts gently. */
function Callout({ delay, className, children }: { delay: number; className: string; children: ReactNode }) {
  const reduced = useReducedMotion() ?? false
  return (
    <m.div
      aria-hidden="true"
      initial={reduced ? false : { opacity: 0, y: 14, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, delay, ease: ease.settle }}
      className={cn('absolute z-20 hidden xl:block', className)}>
      <m.div
        animate={reduced ? undefined : { y: [0, -6, 0] }}
        transition={{ duration: 5, delay: delay + 0.6, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut' }}
        className="flex items-center gap-3 rounded-2xl border border-white/50 bg-white/70 px-3.5 py-3 text-[13px] text-neutral-900 shadow-[0_18px_40px_-18px_rgb(0_0_0/0.45)] backdrop-blur-xl dark:border-white/10 dark:bg-neutral-900/70 dark:text-white">
        {children}
      </m.div>
    </m.div>
  )
}

/**
 * The hero's device scene: the live chat in front, the itinerary it writes on a second phone behind it, and
 * callouts for the search, the cover image and the file as each lands (in step with the chat's 7s script).
 */
export default function HeroShowcase() {
  const { locale } = useDemoLocale()
  const chat = mobileComposerDemo[locale]
  const files = mobileFilesDemo[locale]

  return (
    <div className="relative flex justify-center lg:justify-end lg:pr-6 xl:pr-16">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 size-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(255_255_255/0.28),transparent_65%)] blur-2xl dark:bg-[radial-gradient(circle,rgb(255_160_140/0.18),transparent_65%)]"
      />
      {/* The file the chat writes, open on a second phone set back and turned away. */}
      <div
        aria-hidden="true"
        className="absolute top-14 right-[42%] hidden w-[300px] origin-bottom-right -rotate-[8deg] opacity-95 lg:block xl:right-[46%]">
        <PhoneFrame bare className="w-full lg:w-full 2xl:w-full">
          <div className="h-full overflow-hidden pt-[54px]">
            <KyotoPage copy={files} />
          </div>
        </PhoneFrame>
      </div>

      <div className="relative z-10">
        <MobileComposerDemo />
      </div>

      <Callout delay={2.4} className="top-28 -right-6 2xl:-right-20">
        <span className="flex size-8 items-center justify-center rounded-full bg-sky-500/15 text-sky-600 dark:text-sky-300">
          <Globe className="size-4" />
        </span>
        <span>
          <span className="block font-semibold">{chat.toolNames.webSearch}</span>
          <span className="text-neutral-500 dark:text-neutral-400">{chat.sources.count}</span>
        </span>
      </Callout>

      <Callout delay={5.4} className="top-[40%] right-[62%] xl:right-[66%]">
        <img src={coverImage} alt="" className="h-16 w-24 rounded-lg object-cover" />
        <span className="font-semibold">{chat.toolNames.generateImage}</span>
      </Callout>

      <Callout delay={7.6} className="right-[54%] bottom-20 xl:right-[58%]">
        <span className="flex size-8 items-center justify-center rounded-lg bg-orange-500/15 text-orange-600 dark:text-orange-300">
          <FileText className="size-4" />
        </span>
        <span>
          <span className="block font-semibold">{chat.file.name}.html</span>
          <span className="text-neutral-500 dark:text-neutral-400">{chat.file.meta}</span>
        </span>
      </Callout>
    </div>
  )
}
