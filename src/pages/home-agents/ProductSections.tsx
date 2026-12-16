import { type ReactNode, useRef, useState } from 'react'

import type { ChinaModels } from '@/content/chinaModels'
import { cn } from '@/lib/utils'
import { moveHighlight } from '@/pages/home/components/useFeatureReveals'
import { paperArt } from './assets'
import BannerStars from './BannerStars'
import { body, small } from './productStyles'

export { cardTitle, productContent, small } from './productStyles'
export const linkLabel =
  'relative after:absolute after:inset-x-0 after:bottom-[0.25em] after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-250 after:ease-out group-hover/link:after:scale-x-100 group-focus-visible/link:after:scale-x-100 group-active/link:after:scale-x-100 motion-reduce:after:transition-none'
const internationalLogos = ['DeepSeek', 'Qwen', 'Mistral', 'Kimi', 'Ollama', 'GLM', 'Groq']
export const invert = 'group-data-[dark=true]/site:invert'
export const label =
  'text-[clamp(11px,.68vw,13px)] font-semibold tracking-[.17em] leading-[1.7] text-[#78746d] group-data-[dark=true]/site:text-[#a3a6b0]'
export const heading =
  "font-semibold tracking-[-.027em] [&:lang(zh)]:[font-family:'Noto_Serif_SC','Source_Han_Serif_SC','Songti_SC',STSong,Georgia,serif]"
export const section = 'py-[clamp(36px,5.21vw,100px)] scroll-mt-20 lg:mb-px space-y-[clamp(28px,2.82vw,54px)]'
export const ctaPill =
  'inline-flex min-h-11 items-center gap-2.5 rounded-full px-[1.55em] h-[3em] font-medium text-[clamp(14px,.94vw,18px)] transition-opacity hover:opacity-80'

export const productLink =
  'group/link inline-flex pointer-coarse:min-h-11 w-fit items-center gap-[7px] font-medium text-[clamp(14px,.89vw,17px)] leading-[1.88]'

export function Heading({
  tag,
  lines,
  href,
  newTab,
  modelSection
}: {
  tag: string
  lines: string[]
  href?: string
  newTab?: boolean
  modelSection?: boolean
}) {
  const [title, description, link] = lines
  return (
    <div
      className={cn(
        'flex flex-col gap-[clamp(12px,.84vw,16px)]',
        href && 'lg:gap-[min(1.1vw,21px)]',
        modelSection && 'md:gap-[clamp(12px,1.25cqw,16px)]',
        !href && 'md:grid md:grid-cols-[45.78%_46.48%] md:items-end md:justify-between'
      )}>
      <p className={cn(label, 'md:col-span-full', modelSection && 'md:text-[clamp(11px,1.02cqw,13px)]')}>{tag}</p>
      <h2
        className={cn(
          heading,
          'whitespace-pre-line text-balance text-[clamp(30px,2.4vw,46px)] leading-[1.26]',
          !href && 'md:mb-[-.087em]',
          modelSection && 'md:text-[clamp(30px,3.59cqw,46px)]'
        )}>
        {title}
      </h2>
      <p
        className={cn(
          body,
          href ? 'max-w-[494px] leading-[1.79]' : 'xl:whitespace-pre-line',
          modelSection && 'md:text-[clamp(15px,1.48cqw,19px)]'
        )}>
        {description}
      </p>
      {href && (
        <a
          href={href}
          className={productLink}
          target={newTab ? '_blank' : undefined}
          rel={newTab ? 'noopener noreferrer' : undefined}>
          <span className={linkLabel}>{link}</span>
          <img alt="" className={invert} src={paperArt('arrow.svg')} />
        </a>
      )}
    </div>
  )
}

export function ProviderLogos({ catalog }: { catalog: ChinaModels | null }) {
  if (catalog) {
    return (
      <div
        className={cn(
          'flex flex-wrap items-center justify-center gap-y-3 md:min-h-[min(4vw,60px)] md:flex-nowrap md:gap-x-[5%]',
          catalog.families.length > 1 && 'md:justify-between'
        )}>
        {catalog.families.map(({ name }) => (
          <span key={name} className="flex min-w-0 basis-1/4 justify-center md:basis-auto">
            <img
              src={paperArt(`${name.toLowerCase()}.svg`)}
              alt={name}
              loading="lazy"
              className={cn(invert, 'h-[clamp(20px,5.7vw,34px)] w-auto object-contain md:h-auto')}
            />
          </span>
        ))}
      </div>
    )
  }
  return (
    <div className="flex min-h-[min(3.13vw,60px)] flex-wrap items-center justify-center gap-x-5 gap-y-2 md:justify-between md:gap-0">
      {internationalLogos.map((name) => (
        <img
          key={name}
          src={paperArt(`${name.toLowerCase()}.svg`)}
          alt={name}
          loading="lazy"
          className={cn(
            invert,
            'h-[clamp(26px,6vw,38px)] w-auto max-w-[30%] object-contain grayscale md:h-auto md:max-w-[12.64%]'
          )}
        />
      ))}
    </div>
  )
}

type Question = { id: number | string; question: string; answer: ReactNode }
export function ProductFAQ({
  lines,
  href,
  items,
  variant,
  mobile = false
}: {
  lines: string[]
  href: string
  items: Question[]
  variant?: string
  mobile?: boolean
}) {
  const [active, setActive] = useState<Question['id'] | null>(items[0]?.id ?? null)
  const prefix = variant ? `${variant}-answer` : mobile ? 'mobile-faq-answer' : 'paper-answer'
  return (
    <section
      id={variant ? `${variant}-faq` : mobile ? 'faq' : undefined}
      className="grid scroll-mt-20 grid-cols-1 items-start justify-between gap-8 pt-[clamp(42px,5.68vw,109px)] pb-[clamp(44px,3.85vw,74px)] md:grid-cols-[30%_64.5%] md:min-h-[min(39.53vw,759px)]">
      <div className="[&>div]:gap-[18px] [&_p:last-of-type]:text-[clamp(15px,.94vw,18px)]">
        <Heading tag="FAQ" lines={lines} href={href} newTab={!!variant} />
      </div>
      <div>
        {items.map(({ id: i, question, answer }) => {
          const open = active === i
          const questionId = variant ? `${variant}-question-${i}` : `${prefix}-question-${i}`
          return (
            <div key={i} className="border-b border-[#dddad2]/55 group-data-[dark=true]/site:border-[var(--edge)]">
              <h3>
                <button
                  id={questionId}
                  type="button"
                  aria-expanded={open}
                  aria-controls={`${prefix}-${i}`}
                  onClick={() => setActive(open ? null : i)}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 py-[clamp(18px,1.2vw,23px)] text-left text-[clamp(16px,.956vw,18.36px)] leading-[1.6] font-medium hover:text-[var(--sub)] aria-expanded:pb-[13px] motion-safe:transition-[padding-bottom] motion-safe:duration-300">
                  {question}
                  <img
                    className={cn(invert, 'size-[1em] shrink-0')}
                    alt=""
                    src={paperArt(open ? 'minus.svg' : 'plus.svg')}
                  />
                </button>
              </h3>
              <div
                id={`${prefix}-${i}`}
                aria-hidden={!open}
                aria-labelledby={questionId}
                role="region"
                className={cn(
                  'grid motion-safe:transition-[grid-template-rows,opacity,visibility] motion-safe:duration-300',
                  open ? 'grid-rows-[1fr]' : 'invisible grid-rows-[0fr] opacity-0'
                )}>
                <div className="min-h-0 overflow-hidden">
                  <p className={cn(small, 'pb-[23px] pr-6 text-[clamp(14px,.813vw,15.6px)] leading-[1.765]')}>
                    {answer}
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export function ProductBanner({
  title,
  description,
  children
}: {
  title: string
  description: string
  children: ReactNode
}) {
  const banner = useRef<HTMLElement>(null)
  return (
    <section
      ref={banner}
      onPointerMove={(event) => {
        if (event.pointerType === 'mouse') moveHighlight(event)
      }}
      className="group/banner relative isolate mx-auto mb-[clamp(16px,4.12vw,79px)] flex min-h-[clamp(310px,24.48vw,470px)] w-[calc(100%-24px)] max-w-[1888px] flex-col items-center justify-center overflow-hidden rounded-[clamp(22px,2.4vw,46px)] bg-[#040508] px-4 py-8 text-center text-white lg:w-[98.333%]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 [--dx:calc(var(--mx,50%)_-_50%)] [--dy:calc(var(--my,50%)_-_50%)]">
        <div className="absolute inset-0 motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out motion-safe:group-hover/banner:translate-x-[calc(var(--dx)*0.07)] motion-safe:group-hover/banner:translate-y-[calc(var(--dy)*0.14)] motion-safe:group-hover/banner:scale-110">
          <img
            alt=""
            loading="lazy"
            className="absolute top-[17.66%] -left-[22.35%] w-[51.17%] max-md:top-[40%] max-md:w-[85%]"
            src={paperArt('red-glow.svg')}
          />
          <img
            alt=""
            loading="lazy"
            className="absolute -top-[73.62%] left-[72.83%] w-[50.11%] max-md:-top-[24%] max-md:left-[47%] max-md:w-[85%]"
            src={paperArt('blue-glow.svg')}
          />
        </div>
        <BannerStars banner={banner} />
      </div>
      <h2
        className={cn(
          heading,
          'text-balance font-medium text-[clamp(26px,3vw,57px)] leading-[1.44] tracking-[-.032em] md:mt-4'
        )}>
        {title}
      </h2>
      <p className="mt-[11px] text-[clamp(15px,1.05vw,20px)] leading-[1.7] text-[#bdbdbd]">{description}</p>
      <div className="mt-[clamp(24px,3.125vw,60px)] flex flex-wrap justify-center gap-3 sm:gap-4 max-[425px]:[&>a]:px-3">
        {children}
      </div>
    </section>
  )
}

export function ProductCTA({
  lines,
  downloadLabel,
  downloadHref,
  primaryDownload = false,
  repository
}: {
  lines: string[]
  downloadLabel: string
  downloadHref: string
  primaryDownload?: boolean
  repository: string
}) {
  const light = 'bg-[#f5f6f8] text-[#211f1d]'
  const dark = 'bg-[#211f1d] text-white'
  return (
    <ProductBanner title={lines[0]} description={lines[1]}>
      <a href={downloadHref} className={cn(ctaPill, 'font-semibold px-[1.445em]', primaryDownload ? light : dark)}>
        <img alt="" src={paperArt('download.svg')} className={cn(primaryDownload && 'invert')} />
        {downloadLabel}
      </a>
      <a
        href={repository}
        className={cn(
          ctaPill,
          'h-[3.176em] px-[1.706em] text-[clamp(14px,.89vw,17px)]',
          primaryDownload ? dark : light
        )}>
        <img alt="" src={paperArt('repo.svg')} className={cn(primaryDownload && 'brightness-0 invert')} />
        {lines[2]}
      </a>
    </ProductBanner>
  )
}
