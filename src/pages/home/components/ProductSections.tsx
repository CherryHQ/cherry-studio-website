import { ArrowUpRight, RotateCcw } from 'lucide-react'
import { type ReactNode, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import BeatDots from '@/components/demos/primitives/BeatDots'
import StreamingText from '@/components/demos/primitives/StreamingText'
import { featureHoldMs, useCenteredPlayback, useFeatureSteps } from '@/components/demos/primitives/useCenteredPlayback'
import ToolIcon from '@/components/website/ToolIcon'
import { cn } from '@/lib/utils'
import { getDocsUrl } from '@/utils/urls'
import McpToolLogos from './McpToolLogos'
import { ModelGrid } from './ModelGrid'
import { SectionHeading } from './SectionHeading'
import { moveHighlight } from './useFeatureReveals'
import { useHomeDesign } from './useHomeDesign'

type Heading = { title: string; intro: string }

const panel =
  'relative rounded-[18px] border border-white/12 bg-linear-to-b from-[#1e1f25]/80 to-[#121317]/80 text-[#f6f6f7] shadow-[0_15px_38px_#0006]'
const demo =
  'relative flex w-full items-center justify-center before:absolute before:-inset-10 before:bg-[radial-gradient(ellipse,#56668124,transparent_68%)]'
const card =
  'relative flex min-w-0 flex-col gap-2 overflow-hidden rounded-3xl border border-white/8 bg-[#101114]/70 p-4 light:border-border light:bg-card sm:p-7 xl:p-8'

function AgentCard({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <article
      onPointerMove={moveHighlight}
      className={cn(
        card,
        'home-feature-reveal home-feature-card hover:border-white/20 lg:even:[animation-delay:90ms]'
      )}>
      <h3 className="text-lg font-semibold leading-snug sm:text-xl">{title}</h3>
      <p className="mb-4 text-[15px] leading-6 text-muted-foreground">{description}</p>
      <div className={cn(demo, 'before:inset-x-0')}>{children}</div>
    </article>
  )
}
export function ResearchDemo() {
  const {
    art,
    copy: { agent: a }
  } = useHomeDesign()
  return (
    <div className={cn(panel, 'grid w-full gap-3 p-4 text-sm sm:gap-4 sm:p-6')}>
      <p className="flex items-center gap-3 border-b border-white/10 pb-3 font-medium">
        <img className="size-6 shrink-0 brightness-0 invert" alt="" src={art.bot} />
        {a.prompt}
      </p>
      {a.steps.map(([step, status]) => (
        <div key={step} className="flex min-h-[25px] items-center gap-2.5 text-[#d4d5dc]">
          <img className="size-[17px] shrink-0" alt="" src={art.check} />
          {step}
          <span className="ml-auto shrink-0 text-[13px] text-[#a3a4ae]">{status}</span>
        </div>
      ))}
      <div className="flex min-h-[52px] items-center gap-3 rounded-xl border border-white/5 bg-[#25252b] px-3">
        <img src={art.presentation} alt="" className="size-6 shrink-0" />
        <span className="break-words">{a.file}</span>
        <img src={art.fileDownload} alt="" className="ml-auto size-4 shrink-0" />
      </div>
    </div>
  )
}

export function BriefingDemo() {
  const {
    art,
    copy: { agent: a }
  } = useHomeDesign()
  return (
    <div className={cn(panel, 'grid w-full gap-3 p-4 sm:gap-4 sm:p-6')}>
      <div className="flex items-center gap-3.5 border-b border-white/10 pb-4">
        <img src={art.sun} alt="" className="size-11 sm:size-14" />
        <div>
          <p className="text-[15px] font-medium">{a.news}</p>
          <p className="text-sm text-[#a3a4ae]">{a.repeat}</p>
        </div>
        <span className="ml-auto text-sm text-[#70d3ae]">{a.active}</span>
      </div>
      {a.runs.map(([time, summary]) => (
        <div
          key={time}
          className="flex min-h-[33px] items-center justify-between sm:min-h-[38px] gap-2 text-[13px] text-[#dddde2] sm:text-sm">
          <span className="flex items-center gap-2.5 text-[#a3a4ae]">
            <img src={art.clock} alt="" className="size-4" />
            {time}
          </span>
          {summary}
          <img src={art.right} alt="" className="size-4" />
        </div>
      ))}
    </div>
  )
}

export function AgentSection() {
  const {
    copy: { agent: a }
  } = useHomeDesign()
  return (
    <section className="mx-auto max-w-[1284px] px-3 py-12 sm:px-8 lg:py-16">
      <SectionHeading title={a.title} intro={a.intro} />
      <div className="mt-9 grid gap-5 lg:grid-cols-2">
        <AgentCard title={a.research} description={a.progress}>
          <ResearchDemo />
        </AgentCard>
        <AgentCard title={a.briefing} description={a.schedule}>
          <BriefingDemo />
        </AgentCard>
      </div>
    </section>
  )
}

const translationSteps = {
  idle: { ms: 1000, next: 'select' },
  select: { ms: 1300, next: 'translate' },
  translate: { ms: 950, next: 'stream' },
  done: { ms: 5000, next: 'fade' },
  fade: { ms: 450, next: 'idle' }
} as const

function QuickTranslation() {
  const { t, i18n } = useTranslation()
  const {
    art,
    zh,
    copy: { quick: q }
  } = useHomeDesign()
  const { ref: card, playing } = useCenteredPlayback()
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<keyof typeof translationSteps | 'stream'>('idle')
  const exampleCount = q.examples.length

  useEffect(() => {
    if (!playing) {
      setPhase('idle')
      return
    }
    // StreamingText advances the timeline when the last word is visible.
    if (phase === 'stream') return
    const { ms, next } = translationSteps[phase]
    const timer = window.setTimeout(() => {
      if (phase === 'fade') setIndex((current) => (current + 1) % exampleCount)
      setPhase(next)
    }, ms)
    return () => window.clearTimeout(timer)
  }, [playing, phase, exampleCount])

  const selected = phase === 'select' || phase === 'translate'
  const complete = !playing || phase === 'done' || phase === 'fade'
  const fade = cn('motion-safe:transition-opacity motion-safe:duration-400', playing && phase === 'fade' && 'opacity-0')

  return (
    <div
      ref={card}
      className={cn(
        panel,
        'grid w-full max-w-[760px] gap-4 sm:gap-5 rounded-[22px] from-[#1e1f25]/50 to-[#121317]/50 p-4 backdrop-blur-[26px] sm:p-8'
      )}>
      <div className="flex items-center gap-3">
        <img
          className={cn(
            'size-8 rounded-lg motion-safe:transition-shadow motion-safe:duration-500',
            selected && 'shadow-[0_0_22px_#ff566480]'
          )}
          alt=""
          src={art.logo}
        />
        <strong className="text-base font-medium">{q.action}</strong>
        <img src={art.quickLanguages} alt="" className="ml-auto size-5" />
        <span className="text-sm text-[#a3a4ae]">{q.languages}</span>
      </div>
      {/* Stack all examples in the same grid cells to reserve the tallest wrapped text at each width. */}
      <p
        lang={zh ? 'en' : 'fr'}
        className="grid border-t border-white/10 pt-4 text-[15px] leading-relaxed text-[#a3a4ae] sm:text-base">
        {q.examples.map(({ source }, i) => (
          <span key={source} className={cn('col-start-1 row-start-1', fade, i !== index && 'invisible')}>
            <span
              className={cn(
                'rounded-sm bg-linear-to-r from-[#ff667b]/35 to-[#ff8898]/25 bg-no-repeat py-0.5 motion-safe:transition-[background-size,color]',
                selected ? 'bg-size-[100%_100%] text-white duration-1000' : 'bg-size-[0%_100%] duration-300'
              )}>
              {source}
            </span>
          </span>
        ))}
      </p>
      <p className={cn('relative grid text-base font-medium leading-relaxed sm:text-[17px]', fade)}>
        {q.examples.map(({ result }, i) => (
          <span
            key={result}
            className={cn('col-start-1 row-start-1', i !== index && 'invisible', !complete && 'opacity-0')}>
            {result}
          </span>
        ))}
        {!complete && (
          <span aria-hidden="true" className="absolute inset-0">
            {phase === 'translate' && <BeatDots className="text-[#ff8089]" />}
            {phase === 'stream' && (
              <StreamingText
                active={playing}
                text={q.examples[index].result}
                locale={i18n.language}
                rate={zh ? 5 : 10}
                onDone={() => setPhase('done')}
                className="after:inline-block after:h-[1em] after:w-0.5 after:translate-y-0.5 after:bg-[#ff7883] motion-safe:after:animate-caret"
              />
            )}
          </span>
        )}
      </p>
      <div className="flex items-center gap-3 border-t border-white/10 pt-[18px] text-sm text-[#a3a4ae]">
        <img src={art.quickPaperclip} alt="" className="size-[19px]" />
        {q.placeholder}
        <button
          type="button"
          aria-label={t('demos.replay')}
          title={t('demos.replay')}
          disabled={!playing || phase !== 'done'}
          onClick={() => setPhase('select')}
          className={cn(
            'group/replay ml-auto grid size-9 shrink-0 place-items-center rounded-[10px] bg-linear-to-b from-[#ff8089] to-[#ca3442] text-white enabled:cursor-pointer enabled:hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 motion-safe:transition-transform',
            phase === 'translate' && 'motion-safe:scale-90'
          )}>
          <img
            className="size-5 group-enabled/replay:group-hover/replay:hidden group-focus-visible/replay:hidden"
            src={art.quickArrowUp}
            alt=""
          />
          <RotateCcw
            aria-hidden="true"
            className="hidden size-[18px] group-enabled/replay:group-hover/replay:block group-focus-visible/replay:block"
          />
        </button>
      </div>
    </div>
  )
}

function QuickAssistant() {
  const {
    art,
    copy: { quick }
  } = useHomeDesign()
  return (
    <section id="quick-assistant" className="mx-auto max-w-[1284px] px-3 py-12 sm:px-8 lg:py-16">
      <SectionHeading {...quick} />
      <div className="home-feature-reveal relative mt-9 grid min-h-[388px] place-items-center overflow-hidden rounded-3xl border border-white/5 bg-[#0b0c10] p-2 sm:p-8 sm:min-h-[450px] lg:min-h-[536px]">
        <img src={art.quickFrostedArcsDim} loading="lazy" alt="" className="absolute inset-0 size-full object-cover" />
        <QuickTranslation key={quick.languages} />
      </div>
    </section>
  )
}

function Feature({
  heading,
  reverse,
  children,
  action
}: {
  heading: Heading
  reverse?: boolean
  children: ReactNode
  action: ReactNode
}) {
  return (
    <section className="home-feature-reveal mx-auto grid max-w-[1084px] items-center gap-7 px-5 py-9 sm:px-8 sm:py-12 min-[900px]:grid-cols-2 min-[900px]:gap-10">
      <div
        className={cn(
          'mx-auto w-full min-w-0 max-w-[528px]',
          reverse && 'min-[900px]:col-start-2 min-[900px]:row-start-1'
        )}>
        <h2 className="text-balance text-[clamp(1.5rem,3vw,2rem)] font-semibold leading-[1.25] tracking-[-.025em]">
          {heading.title}
        </h2>
        <p className="mt-3 text-pretty text-[15px] leading-relaxed text-muted-foreground sm:mt-4 sm:text-[17px] sm:text-balance">
          {heading.intro}
        </p>
        {action}
      </div>
      <div className={cn(demo, 'mx-auto min-w-0 max-w-[528px]', reverse && 'before:hidden')}>{children}</div>
    </section>
  )
}

export function KnowledgeDemo() {
  const { i18n } = useTranslation()
  const {
    art,
    zh,
    copy: { knowledge: k }
  } = useHomeDesign()
  // StreamingText signals completion so both languages get the full reading time.
  const { ref, step, setStep } = useFeatureSteps([2100, null, 2300, featureHoldMs])
  const searching = step === 0
  const streaming = step === 1
  const cited = step === 2

  return (
    <div ref={ref} id="knowledge-base" className={cn(panel, 'grid w-full max-w-[544px] gap-4 p-5 sm:gap-5 sm:p-8')}>
      <p className="flex items-center gap-3 border-b border-white/10 pb-4 text-[15px] font-medium leading-6">
        <ToolIcon
          name="book"
          size={24}
          className={cn('motion-safe:transition duration-700', searching && 'scale-110 drop-shadow-[0_0_8px_#83afff]')}
        />
        {k.library}
      </p>
      <strong className="text-base leading-snug font-semibold sm:text-lg">{k.question}</strong>
      <p className="relative text-[15px] leading-relaxed text-[#c0c1ca]">
        <span className={cn((searching || streaming) && 'opacity-0')}>{k.answer}</span>
        {searching && (
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center gap-2 text-sm text-[#a3bff6] motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300">
            {k.searching}
            <BeatDots />
          </span>
        )}
        {streaming && (
          <span aria-hidden="true" className="absolute inset-0">
            <StreamingText
              active
              text={k.answer}
              locale={i18n.language}
              rate={zh ? 5 : 10}
              onDone={() => setStep(2)}
              className="after:inline-block after:h-[1em] after:w-0.5 after:translate-y-0.5 after:bg-[#a3bff6] motion-safe:after:animate-caret"
            />
          </span>
        )}
      </p>
      <div
        className={cn(
          'relative flex items-center gap-3 overflow-hidden rounded-xl bg-[#222631] px-4 py-3.5 text-sm text-[#a3bff6] motion-safe:transition-all duration-700',
          (searching || streaming) && 'opacity-50',
          cited &&
            '-translate-y-0.5 bg-[#293753] text-[#cfdeff] shadow-[0_0_22px_#76aaff25] ring-1 ring-inset ring-[#8cb4ff]/50'
        )}>
        <span
          className={cn(
            'absolute inset-0 bg-linear-to-r from-transparent via-[#a3bff6]/20 to-transparent',
            searching ? 'translate-x-full motion-safe:transition-transform duration-[2000ms]' : '-translate-x-full'
          )}
        />
        <ToolIcon name="document" size={20} />
        {k.file}
        <img
          src={art.knowledgeArrowUpRight1}
          className={cn(
            'size-4 motion-safe:transition-transform duration-700',
            cited && 'translate-x-1 -translate-y-1'
          )}
          alt=""
        />
      </div>
    </div>
  )
}

function ToolsDemo() {
  const {
    art,
    copy: { tools }
  } = useHomeDesign()
  const { ref, step } = useFeatureSteps([650, 260, 260, 260, 260, 260, 1600, 1800, 2200, featureHoldMs])
  const focused = step >= 0 && step <= 8
  const filtering = focused && step > 0
  const adding = step === 7
  const added = step >= 8
  const rows = [
    [art.toolsFolder1, tools.filesystem, tools.files, tools.active],
    [art.toolsGlobe1, tools.fetch, tools.web, tools.enabled],
    [art.toolsGithub1, tools.github, tools.issues, tools.add]
  ]
  return (
    <div
      ref={ref}
      id="mcp-tools"
      className={cn(panel, 'grid w-full max-w-[528px] gap-4 p-5 text-[15px] sm:gap-5 sm:p-8')}>
      <div
        className={cn(
          'flex h-12 items-center gap-3 rounded-xl border border-white/5 bg-[#101115] px-3.5 text-[#83858f] motion-safe:transition duration-500',
          focused && 'border-white/55 ring-2 ring-white/10',
          filtering && 'text-white'
        )}>
        <img className="size-[19px]" alt="" src={art.toolsSearch} />
        <span className="sr-only">{tools.search}</span>
        <span
          aria-hidden="true"
          className={cn(
            filtering &&
              'after:inline-block after:h-4 after:w-0.5 after:translate-y-0.5 after:bg-white motion-safe:after:animate-caret'
          )}>
          {filtering ? tools.github.slice(0, step) : tools.search}
        </span>
      </div>
      {rows.map(([icon, title, body, state], i) => {
        const target = i === 2
        const highlighted = target && filtering
        return (
          <div
            key={title}
            className={cn(
              'relative flex min-h-[60px] items-center gap-3 motion-safe:transition-opacity duration-700 sm:min-h-[68px] sm:gap-5',
              filtering && !target && 'opacity-35'
            )}>
            <div
              className={cn(
                'pointer-events-none absolute -inset-x-2 -inset-y-1 rounded-xl border border-white/25 bg-white/5 opacity-0 motion-safe:transition duration-700 sm:-inset-x-3',
                highlighted && 'opacity-100',
                target && added && 'border-[#70d3ae]/30 bg-[#70d3ae]/5'
              )}
            />
            <img
              src={icon}
              alt=""
              className={cn(
                'size-11 rounded-[10px] motion-safe:transition-transform duration-700 sm:size-[52px]',
                highlighted && 'scale-105'
              )}
            />
            <div>
              <p className="font-medium">{title}</p>
              <p className="text-[13px] text-[#a3a4ae]">{body}</p>
            </div>
            <span
              className={cn(
                'relative ml-auto grid shrink-0 text-right text-sm text-[#70d3ae] motion-safe:transition duration-500',
                target && !added && 'text-white',
                target && step === 6 && 'scale-110'
              )}>
              <span className={cn('col-start-1 row-start-1', target && (adding || added) && 'invisible')}>{state}</span>
              {target && <span className={cn('col-start-1 row-start-1', !added && 'invisible')}>{tools.enabled}</span>}
              {target && adding && <BeatDots className="col-start-1 row-start-1 justify-self-end" />}
            </span>
          </div>
        )
      })}
    </div>
  )
}

export function ProductSections() {
  const { i18n } = useTranslation()
  const docs = getDocsUrl(i18n.language)
  const {
    copy: { knowledge: k, models: m, tools, privacy }
  } = useHomeDesign()
  const link =
    'inline-flex w-fit items-center gap-1 rounded-md bg-foreground/8 px-2 py-1 text-sm font-medium text-muted-foreground transition-colors hover:bg-foreground/12 hover:text-foreground'
  return (
    <>
      <QuickAssistant />
      <Feature
        heading={k}
        action={
          <a className={cn(link, 'mt-5')} href={`${docs}knowledge-base/knowledge-base/`}>
            {k.link}
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        }>
        <KnowledgeDemo key={i18n.language} />
      </Feature>
      <Feature
        heading={m}
        reverse
        action={
          <div className="mt-6 grid gap-5 sm:mt-8 sm:gap-7">
            {[
              [m.cloud, m.cloudText],
              [m.local, m.localText]
            ].map(([title, body]) => (
              <div key={title}>
                <h3 className="font-medium">{title}</h3>
                <p className="mt-1.5 text-pretty text-sm leading-6 text-muted-foreground/85 sm:text-[15px] sm:text-balance">
                  {body}
                </p>
              </div>
            ))}
            <a
              className="inline-flex w-fit items-center gap-1 text-[15px] font-medium text-muted-foreground transition-colors hover:text-foreground"
              href={`${docs}pre-basic/providers/quick-reference/`}>
              {m.link}
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          </div>
        }>
        <ModelGrid />
      </Feature>
      <Feature
        heading={tools}
        action={
          <>
            <McpToolLogos />
            <div className="grid grid-cols-2 gap-4 sm:gap-8">
              {[
                [tools.setup, tools.setupText, tools.link, 'advanced-basic/extensions/mcp/'],
                [
                  tools.agent,
                  tools.agentText,
                  tools.agentLink,
                  'advanced-basic/agent-workspace/tools-knowledge-skills-mcp/'
                ]
              ].map(([title, body, label, path]) => (
                <div key={path} className="flex flex-col items-start">
                  <h3 className="text-pretty text-[15px] font-medium sm:text-base">{title}</h3>
                  <p className="mt-1.5 mb-4 grow text-pretty text-sm leading-relaxed text-muted-foreground/85">
                    {body}
                  </p>
                  <a className={link} href={`${docs}${path}`}>
                    {label}
                    <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
                  </a>
                </div>
              ))}
            </div>
          </>
        }>
        <ToolsDemo />
      </Feature>
      <section className="mx-auto max-w-[1120px] px-5 py-12 sm:px-8 lg:py-20">
        <SectionHeading {...privacy} />
        <div className="mt-9 grid gap-5 md:grid-cols-2">
          {privacy.items.map((item) => (
            <article
              onPointerMove={moveHighlight}
              className="home-feature-reveal home-feature-card relative hover:border-white/20 md:even:[animation-delay:90ms] rounded-[18px] border border-white/8 bg-[#111215]/80 p-5 sm:p-6 light:border-border light:bg-card"
              key={item.title}>
              <h3 className="mb-2 text-base font-semibold leading-6 sm:text-[17px]">{item.title}</h3>
              <p className="text-[15px] leading-relaxed text-muted-foreground">{item.body}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
