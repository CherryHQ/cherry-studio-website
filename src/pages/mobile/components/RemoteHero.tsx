import { AnimatePresence, m, useInView, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  Building2,
  CalendarDays,
  Check,
  Download,
  Laptop,
  Loader2,
  Puzzle,
  Server,
  Smartphone,
  Upload
} from 'lucide-react'
import { type ReactNode, type RefObject, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { useDemoLocale } from '@/components/demos/primitives/useDemoLocale'
import Phrases from '@/components/website/Phrases'
import { type RemoteScene, remoteHero } from '@/content/demos/mobileRemote'
import { ease } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { getMobileDocsUrl } from '@/utils/urls'

// Each scene: the task arrives, the agent works, asks the phone, is approved, runs, and reports.
const PHASES = [800, 1400, 1400, 450, 1700, 2700]
const SCENE_MS = PHASES.reduce((sum, ms) => sum + ms, 0)
type Phase = 0 | 1 | 2 | 3 | 4 | 5
const SCENE_ICONS = { agent: Laptop, ssh: Server, tools: CalendarDays } as const

/** Steps through the phases of each scene, then moves to the next scene; paused off screen. */
function useScene(count: number): {
  ref: RefObject<HTMLDivElement>
  scene: number
  phase: Phase
  pick: (index: number) => void
} {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.3 })
  const reduced = useReducedMotion() ?? false
  const [state, setState] = useState({ scene: 0, phase: (reduced ? 5 : 0) as Phase })
  useEffect(() => {
    if (reduced) return setState((value) => ({ ...value, phase: 5 }))
    if (!inView) return
    const timer = setTimeout(
      () =>
        setState(({ scene, phase }) =>
          phase === 5 ? { scene: (scene + 1) % count, phase: 0 } : { scene, phase: (phase + 1) as Phase }
        ),
      PHASES[state.phase]
    )
    return () => clearTimeout(timer)
  }, [state, inView, reduced, count])
  return { ref, ...state, pick: (scene) => setState({ scene, phase: reduced ? 5 : 0 }) }
}

const HIGHLIGHTS = [
  { key: 'remote', icon: Laptop },
  { key: 'ssh', icon: Server },
  { key: 'tools', icon: Puzzle },
  { key: 'spaces', icon: Building2 },
  { key: 'deepseek', icon: Upload }
] as const

function Title() {
  const { t } = useTranslation()
  return (
    <>
      <p className="mb-4 text-sm font-medium opacity-70">{t('mobile_site.hero.eyebrow')}</p>
      <h1 className="font-display text-5xl leading-[1.06] text-balance sm:text-6xl xl:text-7xl">
        <Phrases text={t('mobile_site.remote_hero.title')} />
      </h1>
      <p className="mt-5 max-w-xl text-pretty text-base leading-7 opacity-75 sm:text-lg">
        {t('mobile_site.remote_hero.description')}
      </p>
    </>
  )
}

function Actions() {
  const { t, i18n } = useTranslation()
  return (
    <div className="mt-8 flex flex-wrap items-center gap-3">
      <Link
        to="/download?platform=mobile"
        className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-6 text-[15px] font-semibold text-background transition-colors hover:bg-foreground/85">
        <Download className="size-4" aria-hidden="true" />
        {t('mobile_site.hero.download')}
      </Link>
      <a
        href={getMobileDocsUrl(i18n.language)}
        className="inline-flex h-11 items-center gap-2 rounded-full px-6 text-[15px] font-semibold ring-1 ring-border transition-colors hover:bg-accent">
        {t('mobile_site.hero.docs')}
        <ArrowRight className="size-4" aria-hidden="true" />
      </a>
    </div>
  )
}

function Highlights() {
  const { t } = useTranslation()
  return (
    <ul className="flex flex-wrap gap-2">
      {HIGHLIGHTS.map(({ key, icon: Icon }) => (
        <li key={key} className="flex items-center gap-2 rounded-full bg-card px-3.5 py-1.5 text-sm ring-1 ring-border">
          <Icon className="size-4 opacity-80" aria-hidden="true" />
          {t(`mobile_site.remote_hero.highlights.${key}`)}
        </li>
      ))}
    </ul>
  )
}

/** Scene tabs that fill with the scene's progress, like story bars; a click jumps to that scene. */
function SceneTabs({
  scenes,
  active,
  onPick
}: {
  scenes: RemoteScene[]
  active: number
  onPick: (index: number) => void
}) {
  const reduced = useReducedMotion() ?? false
  return (
    <div className="flex flex-wrap gap-2">
      {scenes.map((scene, index) => {
        const Icon = SCENE_ICONS[scene.key]
        const on = index === active
        return (
          <button
            key={scene.key}
            type="button"
            onClick={() => onPick(index)}
            className={cn(
              'relative flex cursor-pointer items-center gap-2 overflow-hidden rounded-full px-4 py-2 text-sm font-medium transition-colors',
              on
                ? 'bg-card text-foreground ring-1 ring-border'
                : 'text-muted-foreground ring-1 ring-transparent hover:text-foreground'
            )}>
            {on && !reduced && (
              <m.span
                key={`bar-${active}`}
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: SCENE_MS / 1000, ease: 'linear' }}
                className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-[#ff6f61]"
              />
            )}
            <Icon className="size-4" aria-hidden="true" />
            {scene.tab}
          </button>
        )
      })}
    </div>
  )
}

/** Output of the run: terminal lines that print one by one, or the record the tool created. */
function Output({ scene, phase }: { scene: RemoteScene; phase: Phase }) {
  if (phase < 4) return null
  if (scene.record) {
    return (
      <m.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: ease.settle }}
        className="flex gap-3 rounded-xl bg-[#ff6f61]/10 p-3 text-start ring-1 ring-[#ff6f61]/25">
        <span className="w-1 shrink-0 rounded-full bg-[#ff6f61]" />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground">{scene.record.title}</p>
          <p className="mt-0.5 text-xs opacity-70">{scene.record.meta}</p>
        </div>
      </m.div>
    )
  }
  return (
    <div className="rounded-xl bg-neutral-950 px-3.5 py-3 text-start font-mono text-[12px] leading-5 text-neutral-300">
      {scene.output?.map((line, index) => (
        <m.p
          key={line.text}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: phase === 4 ? index * 0.28 : 0, duration: 0.2 }}
          className={cn(
            'truncate',
            line.tone === 'pass' && 'text-emerald-400',
            line.tone === 'fail' && 'text-rose-400',
            line.tone === 'muted' && 'text-neutral-500'
          )}>
          {line.text}
        </m.p>
      ))}
    </div>
  )
}

/** The link between phone and target: a flowing light along the line and a spark that travels with the data. */
function Beam({ phase }: { phase: Phase }) {
  const reduced = useReducedMotion() ?? false
  const toPhone = phase === 2
  const toTarget = phase === 0 || phase === 3
  return (
    <div aria-hidden="true" className="relative h-8 w-full">
      <span className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 overflow-hidden rounded-full bg-border">
        {!reduced && (
          <m.span
            className="absolute inset-y-0 w-1/2 bg-[linear-gradient(90deg,transparent,#ffd6a8,#ff6f61,transparent)]"
            animate={{ x: ['-100%', '200%'] }}
            transition={{ duration: 1.6, ease: 'linear', repeat: Number.POSITIVE_INFINITY }}
          />
        )}
      </span>
      {(toPhone || toTarget) && (
        <m.span
          key={phase}
          initial={{ left: toTarget ? '0%' : '100%' }}
          animate={{ left: toTarget ? '100%' : '0%', opacity: [0, 1, 1, 0] }}
          transition={{ duration: 0.8, ease: ease.inOut }}
          className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_16px_4px_rgb(255_160_140/0.9)]"
        />
      )}
    </div>
  )
}

/** The stage's backdrop: a quiet card with a fine dot grid that fades toward the edges. */
function StageMesh() {
  return (
    <>
      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-card" />
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-foreground)_14%,transparent)_1px,transparent_1.5px)] [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_80%)] bg-[size:18px_18px]"
      />
    </>
  )
}

/**
 * The /mobile hero: the headline on the left; on the right a fixed stage where the phone and the computer, a server
 * or a connected tool trade messages, one scene at a time.
 */
export default function RemoteHero() {
  const { locale } = useDemoLocale()
  const copy = remoteHero[locale]
  const { ref, scene, phase, pick } = useScene(copy.scenes.length)
  const current = copy.scenes[scene]
  const TargetIcon = SCENE_ICONS[current.key]
  const events: { at: Phase; side: 'phone' | 'target'; title: string; body: ReactNode }[] = [
    { at: 0, side: 'phone', title: copy.sent, body: current.prompt },
    {
      at: 2,
      side: 'target',
      title: copy.approval,
      body: (
        <code className="font-mono text-[12.5px]">
          <span className="opacity-60">{current.approval.tool} · </span>
          {current.approval.call}
        </code>
      )
    },
    { at: 3, side: 'phone', title: copy.approved, body: null },
    {
      at: 4,
      side: 'target',
      title: phase === 4 ? copy.running : copy.done,
      body: (
        <div className="space-y-3">
          <Output scene={current} phase={phase} />
          {phase === 5 && (
            <m.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-foreground">
              {current.result}
            </m.p>
          )}
        </div>
      )
    }
  ]
  return (
    <section className="site-page-top relative isolate overflow-hidden pb-20 sm:pb-28">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-[-10%] -z-10 size-[900px] rounded-full bg-[radial-gradient(closest-side,rgb(255_111_97/0.18),rgb(180_140_255/0.08)_55%,transparent)] blur-2xl"
      />
      <div className="site-container site-split lg:items-center">
        <div className="max-w-xl">
          <Title />
          <Actions />
          <div className="mt-10">
            <Highlights />
          </div>
        </div>
        {/* A fixed-size stage, so cards arriving never resize the hero or move the headline beside it. */}
        <div
          ref={ref}
          className="relative isolate mx-auto flex h-[640px] w-full max-w-[540px] flex-col overflow-hidden rounded-[32px] p-5 shadow-[0_50px_100px_-50px_rgb(60_10_20/0.45),inset_0_0_0_1px_rgb(0_0_0/0.05)] sm:p-6 dark:shadow-[0_50px_100px_-50px_rgb(0_0_0/0.9),inset_0_0_0_1px_rgb(255_255_255/0.08)]">
          <StageMesh />
          <div className="mb-4 flex justify-start">
            <SceneTabs scenes={copy.scenes} active={scene} onPick={pick} />
          </div>
          <div className="mb-4 flex items-center gap-3 rounded-2xl bg-white/60 px-4 py-3 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.6)] backdrop-blur-xl dark:bg-white/[0.06] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]">
            <span className="flex size-8 items-center justify-center rounded-full bg-[#ff6f61] text-white">
              <Smartphone className="size-4" aria-hidden="true" />
            </span>
            <span className="text-sm font-medium">{copy.phone}</span>
            <div className="mx-1 flex-1">
              <Beam phase={phase} />
            </div>
            <span className="truncate text-sm font-medium">{current.target.split(' · ')[0]}</span>
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
              <TargetIcon className="size-4" aria-hidden="true" />
            </span>
          </div>
          {/* A thread between the two devices: the phone's messages on the right, the target's on the left. Newest
              at the bottom; older ones fade out at the top. */}
          <div className="-mx-2 flex min-h-0 flex-1 flex-col justify-end gap-3 overflow-hidden px-2 pb-3 [mask-image:linear-gradient(to_bottom,transparent,black_14%)]">
            <AnimatePresence mode="popLayout">
              {events
                .filter((event) => event.at <= phase)
                .map((event) => {
                  const phone = event.side === 'phone'
                  const Icon = phone ? Smartphone : TargetIcon
                  const waiting = event.at === 2 && phase === 2
                  return (
                    <m.div
                      key={`${current.key}-${event.at}`}
                      layout
                      initial={{ opacity: 0, y: 14, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, transition: { duration: 0.2 } }}
                      transition={{ duration: 0.4, ease: ease.settle }}
                      className={cn('flex flex-col gap-1.5', phone ? 'items-end ps-12' : 'items-start pe-12')}>
                      <span className="flex items-center gap-1.5 px-1 text-xs text-muted-foreground">
                        <Icon className="size-3.5" aria-hidden="true" />
                        {phone ? copy.phone : current.target.split(' · ')[0]}
                      </span>
                      <div
                        className={cn(
                          'min-w-0 max-w-full rounded-2xl p-4 text-sm ring-1',
                          phone
                            ? 'rounded-tr-md bg-foreground text-background ring-transparent'
                            : 'rounded-tl-md bg-white/85 shadow-[0_14px_34px_-20px_rgb(0_0_0/0.35)] backdrop-blur-xl dark:bg-neutral-900/80',
                          !phone && (waiting ? 'ring-amber-400/70' : 'ring-border')
                        )}>
                        <p className="flex items-center gap-2 font-semibold">
                          {event.at === 3 && <Check className="size-4" aria-hidden="true" />}
                          {event.title}
                          {event.at === 4 && phase === 4 && (
                            <Loader2 className="size-3.5 animate-spin opacity-60" aria-hidden="true" />
                          )}
                        </p>
                        {event.body && (
                          <div className={cn('mt-2 leading-6', phone ? 'opacity-75' : 'text-muted-foreground')}>
                            {event.body}
                          </div>
                        )}
                        {waiting && (
                          <div className="mt-3 flex gap-2">
                            <span className="rounded-full px-3 py-1 text-xs ring-1 ring-border">{copy.deny}</span>
                            <span className="rounded-full bg-foreground px-3 py-1 text-xs text-background">
                              {copy.continue}
                            </span>
                          </div>
                        )}
                      </div>
                    </m.div>
                  )
                })}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
