import * as Dialog from '@radix-ui/react-dialog'
import { Pause, Play, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import WebsiteBanner from '@/components/website/WebsiteBanner'
import { usePageMeta } from '@/hooks/usePageMeta'
import { cn } from '@/lib/utils'
import { getEnterprisePortalUrl } from '@/utils/analytics'
import { getDocsUrl } from '@/utils/urls'
import { art, type Copy } from './assets'
import { Glyph, Navigation, repo } from './Navigation'
import { PaperHome } from './PaperHome'
import { PaperNavigation } from './PaperNavigation'
import { ProductArt } from './ProductArt'
import { ProductFooter, ProductHero, pill, primary, productTheme, secondary, useProductSettings } from './ProductLayout'
import { StudioHero, Workspace } from './Studio'

const wrap = 'mx-auto w-[90%] md:w-[85%] max-w-[1632px]'
const wide =
  'mx-auto w-[calc(100%-24px)] max-w-[1888px] overflow-hidden rounded-[clamp(22px,2.5vw,48px)] lg:w-[98.333%]'
const heading =
  'font-medium text-[clamp(30px,2.88vw,55px)] leading-[1.15] tracking-[-.058em] group-data-[zh=true]/site:tracking-normal group-data-[zh=true]/site:text-[clamp(26px,2.66vw,51px)]'
const body =
  'text-[clamp(16px,1.15vw,22px)] leading-[1.5] tracking-[-.022em] text-[var(--sub)] group-data-[zh=true]/site:tracking-normal'
const toolbar = [
  'Command',
  'Globe',
  'CodeXml',
  'Sparkles',
  'MessageSquare',
  'Box',
  'Workflow',
  'CalendarClock',
  'Bot',
  'Folder',
  'Languages',
  'File',
  'ArrowUp',
  'Image',
  'Database',
  'Blocks',
  'BookOpen',
  'Terminal',
  'Settings2'
]
const features = [
  'agent-workspace/create-agent',
  'chat/model-compare-branches',
  'knowledge-content/notes-knowledge-agent',
  'extensions/mcp'
]
const examples = ['cases', 'cases/brand-image-kit', 'knowledge-content/painting-workflow']
const images = ['train-window', 'tennis-collage', 'light-trails'].map((name) => `/images/templates/${name}.webp`)

function Intro({ c, dark }: { c: Copy; dark: boolean }) {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => setIndex((index + 1) % c.tour.length), 5500)
    return () => window.clearTimeout(timer)
  }, [playing, index, c.tour.length])
  return (
    <>
      <div className="mb-5 flex items-center gap-3 pr-10">
        <button
          type="button"
          aria-label={playing ? c.pause : c.play}
          className="cursor-pointer rounded-full bg-[var(--tint)] p-3"
          onClick={() => setPlaying(!playing)}>
          {playing ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <Dialog.Title className="font-medium text-xl">{c.tour[index][0]}</Dialog.Title>
      </div>
      <div key={index} className="motion-safe:fade-in motion-safe:animate-in motion-safe:duration-500">
        <ProductArt c={c} index={index} dark={dark} />
        <p className="mt-5 min-h-[4.5em] text-[var(--sub)]">{c.tour[index][1]}</p>
      </div>
      <div className="mt-2 flex gap-2">
        {c.tour.map(([title], i) => (
          <button
            type="button"
            aria-label={title}
            aria-current={i === index}
            key={title}
            className="flex-1 cursor-pointer py-3"
            onClick={() => setIndex(i)}>
            <span className={cn('block h-1.5 rounded-full', index === i ? 'bg-[var(--ink)]' : 'bg-[var(--edge)]')} />
          </button>
        ))}
      </div>
    </>
  )
}

function ProductTour({ c, docs, classic, dark }: { c: Copy; docs: string; classic: boolean; dark: boolean }) {
  return (
    <div
      className={cn(
        'grid gap-16 md:gap-[clamp(28px,2vw,38px)] xl:gap-[min(1.46vw,28px)]',
        !classic && 'pt-[clamp(56px,5vw,96px)]'
      )}>
      {c.tour.map(([title, description, label], i) => (
        <section
          key={title}
          id={`feature-${i}`}
          className={cn(
            'grid scroll-mt-24 items-center gap-7 md:justify-between md:gap-0',
            classic ? 'md:grid-cols-[46%_48.1%]' : 'md:grid-cols-[42.9%_48.1%]'
          )}>
          <div className="flex min-h-[min(22.3vw,428px)] flex-col justify-between gap-6">
            <div className={classic ? 'max-w-[min(100%,545px)] md:w-[85%]' : 'lg:max-w-[min(28.4vw,545px)]'}>
              <h2 className={cn(heading, !classic && 'leading-[1.29]')}>{title}</h2>
              <p className={cn(body, 'mt-[clamp(12px,1.25vw,24px)] text-pretty')}>{description}</p>
            </div>
            <div className="flex flex-wrap gap-2.5 font-medium text-[clamp(13px,1.04vw,20px)]">
              <a className={cn(pill, secondary, 'h-[min(2.76vw,53px)]')} href={`${docs}advanced-basic/${features[i]}/`}>
                {label}
                {dark ? (
                  <img alt="" src={art('7-darkChevronRight.svg')} className="size-[1.1em]" />
                ) : (
                  <Glyph name="7-iconChevronRight" />
                )}
              </a>
              <a className={cn(pill, primary, 'h-[min(2.76vw,53px)]')} href="/download">
                {c.start}
              </a>
            </div>
          </div>
          <ProductArt index={i} c={c} dark={dark} />
        </section>
      ))}
    </div>
  )
}

function Cases({ c, show, classic }: { c: Copy; classic: boolean; show: (i: number) => void }) {
  const [first, setFirst] = useState(0)
  return (
    <section
      id="practice"
      className={cn(
        'scroll-mt-16 pt-[clamp(64px,6vw,116px)] pb-[clamp(48px,3.33vw,64px)]',
        !classic && 'md:min-h-[min(50.21vw,964px)]'
      )}>
      <div className="mb-[clamp(28px,2.7vw,52px)] flex items-center justify-between gap-4">
        <h2 className={heading}>{classic ? c.practice : c.studio.cases}</h2>
        <div className="flex gap-1.5">
          {[-1, 1].map((dir) => (
            <button
              key={dir}
              type="button"
              aria-label={dir === 1 ? c.next : c.prev}
              onClick={() => setFirst((first + dir + c.cases.length) % c.cases.length)}
              className="grid size-[clamp(40px,3vw,56px)] cursor-pointer place-items-center rounded-full bg-[var(--tint)] text-xl hover:opacity-75">
              <Glyph name={dir === 1 ? '8-iconChevronRight' : '8-iconChevronLeft'} />
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-[min(1.25vw,24px)] md:grid-cols-3" key={first} aria-live="polite">
        {c.cases.map((_, i) => {
          const index = (first + i) % c.cases.length
          const [title, description] = c.cases[index]
          return (
            <button
              type="button"
              key={title}
              onClick={() => show(index)}
              className={cn('group/case flex cursor-pointer flex-col text-left', i > 0 && 'max-md:hidden')}>
              <span
                className={cn('block aspect-square w-full overflow-hidden rounded-[8.3%]', !classic && 'rounded-[5%]')}>
                <img
                  src={images[index]}
                  alt=""
                  loading="lazy"
                  className="size-full object-cover transition-transform duration-500 motion-safe:group-hover/case:scale-105"
                />
              </span>
              <span className="mt-[clamp(16px,1.35vw,26px)] flex w-full items-center justify-between text-[clamp(19px,1.56vw,30px)] tracking-[-.04em]">
                {title}
                <span className="text-[.76em]">
                  <Glyph name="8-iconArrowUpRight" />
                </span>
              </span>
              <span className={cn(body, 'mt-2 text-[clamp(15px,1.09vw,21px)]')}>{description}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

function StarField() {
  return (
    <>
      <img src={art('10-light742534.svg')} className="absolute top-[18%] -left-[22%] -z-10 h-[156%] w-[51%]" alt="" />
      <img src={art('10-light243C84.svg')} className="absolute -top-[74%] left-[73%] -z-10 h-[169%] w-[50%]" alt="" />
      <img src={art('10-particleFieldStars.svg')} className="absolute inset-0 -z-10 size-full" alt="" />
    </>
  )
}

function Finale({ c, enterprise, classic }: { c: Copy; classic: boolean; enterprise: string }) {
  return (
    <>
      <section className="relative isolate mx-auto grid max-w-[1920px] gap-12 overflow-hidden py-14 text-center md:min-h-[min(23.33vw,448px)] md:grid-cols-2 md:gap-4 md:px-[7.5%] md:pt-0 md:pb-[min(4vw,76px)]">
        {classic && (
          <img
            src={art('9-particleFieldHorizon.svg')}
            alt=""
            className="absolute -top-[9%] -z-10 h-[118%] w-full object-cover"
          />
        )}
        {c.choices.map(([title, description, label], i) => (
          <div key={title} className="flex flex-col items-center justify-center px-4 md:px-0">
            <h2 className={cn(heading, 'text-[clamp(28px,2.55vw,49px)]')}>{title}</h2>
            <p className={cn(body, 'mt-3 text-[clamp(15px,1.09vw,21px)]')}>{description}</p>
            <a
              href={i ? enterprise : '/download'}
              className={cn(
                pill,
                i ? secondary : primary,
                !classic && 'rounded-[.78em]',
                'mt-[clamp(20px,1.8vw,34px)] h-[min(3.02vw,58px)] text-[clamp(14px,1vw,19px)]'
              )}>
              {!i && <Glyph name="9-iconDownload" />}
              {label}
              {!!i && <Glyph name="9-iconArrowRight" />}
            </a>
          </div>
        ))}
      </section>
      <section
        className={cn(
          wide,
          'relative isolate flex min-h-[clamp(310px,24.48vw,470px)] flex-col items-center justify-center gap-[clamp(24px,2vw,38px)] bg-[#040508] px-4 text-center text-white',
          !classic &&
            'w-[90%] max-w-[1632px] items-start rounded-[2vw] bg-[#111216] px-[5%] text-left md:w-[85%] lg:w-[85%] lg:px-[min(4.17vw,80px)] max-md:justify-start max-md:pt-10 max-md:pb-44 max-md:rounded-3xl md:min-h-[clamp(240px,24.48vw,470px)]'
        )}>
        {classic ? (
          <StarField />
        ) : (
          <img
            loading="lazy"
            className="absolute right-0 -bottom-[125px] -z-10 w-[310px] rotate-[22deg] md:-right-[3%] md:top-[52%] md:bottom-auto md:w-[46%] md:-translate-y-1/2"
            src={art('cherry-glass.webp')}
            alt=""
          />
        )}
        <h2
          className={cn(
            'text-balance text-[clamp(32px,4.06vw,78px)] leading-[1.12] tracking-[-.06em] group-data-[zh=true]/site:tracking-normal',
            !classic && 'md:max-w-[61%] md:text-[min(3.4vw,64px)]'
          )}>
          {c.build}
        </h2>
        <div
          className={cn(
            'flex flex-wrap justify-center gap-3.5 text-[clamp(13px,1.04vw,20px)]',
            !classic && 'justify-start [&>a]:rounded-[.78em] max-sm:[&>a]:px-3'
          )}>
          <a href="/download" className={cn(pill, 'h-[3em] bg-white text-[#15161a]')}>
            {c.download}
            <img alt="" src={art('10-iconDownload.svg')} className="size-[1.1em]" />
          </a>
          <a href={repo} className={cn(pill, 'h-[3em] border border-white/15 bg-[#15161a]')}>
            {c.github}
            <img alt="" src={art('10-iconArrowUpRight.svg')} className="size-[1.1em]" />
          </a>
        </div>
      </section>
    </>
  )
}

export default function AgentsHome() {
  usePageMeta('home')
  const [params] = useSearchParams()
  const { language, zh, dark, c, toggle: updatePreference } = useProductSettings()
  // Keep the original agents previews available only through their explicit design URLs.
  const layout = params.get('design') === 'agents' ? params.get('layout') : 'paper'
  const classic = layout === 'classic'
  const paper = layout === 'paper'
  const centered = classic || paper
  const [feature, setFeature] = useState(0)
  // The Chinese dark artboard presents all four features as individual sections.
  const fullTour = centered || (zh && dark)
  const docs = getDocsUrl(language)
  const enterprise = getEnterprisePortalUrl(language)
  const resources = [docs, '/theme', '/resources/articles', '/subscription/faq']
  const [dialog, setDialog] = useState<'intro' | number | null>(null)

  // The initial hash can arrive before the homepage has mounted.
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (
      id.startsWith('example-') ||
      id.startsWith('feature-') ||
      ['workspace', 'practice', 'testimonials', 'contributors', 'Community'].includes(id)
    ) {
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
    }
  }, [])

  function toggle(param: 'theme' | 'lang') {
    const nextFullTour = centered || (param === 'theme' ? zh && !dark : !zh && dark)
    let hash = window.location.hash
    if (nextFullTour !== fullTour) {
      // Map the section being read to the matching accordion panel, and vice versa.
      const readingLine = Math.min(window.innerHeight / 2, 300)
      const current = Array.from(document.querySelectorAll('#agents main section')).find((section) => {
        const { top, bottom } = section.getBoundingClientRect()
        return top <= readingLine && bottom >= readingLine
      })
      if (current?.id.startsWith('feature-')) {
        setFeature(Number(current.id.slice('feature-'.length)))
        hash = '#workspace'
      } else if (current?.id === 'workspace') {
        hash = `#feature-${feature}`
      }
    }
    updatePreference(param, hash)
  }
  return (
    <div id="agents" lang={language} data-zh={zh} data-dark={dark} className={productTheme(dark)}>
      {paper ? (
        <PaperNavigation language={language} c={c} dark={dark} toggle={toggle} />
      ) : (
        <Navigation
          c={c}
          zh={zh}
          dark={dark}
          toggle={toggle}
          enterprise={enterprise}
          resources={resources}
          showCase={setDialog}
          classic={classic}
          selectFeature={fullTour ? undefined : setFeature}
        />
      )}
      <main id={paper ? 'paper-content' : undefined} tabIndex={paper ? -1 : undefined}>
        {paper && <WebsiteBanner />}
        {centered && (
          <ProductHero
            zh={zh}
            dark={dark}
            paper={paper}
            headline={c.headline}
            alternate={c.mobile}
            download={c.desktop}
          />
        )}
        {paper ? (
          <PaperHome c={c} docs={docs} language={language} />
        ) : (
          <>
            {classic ? (
              <>
                <button
                  type="button"
                  onClick={() => setDialog('intro')}
                  aria-label={c.play}
                  className={cn(
                    wide,
                    'group/film relative grid aspect-[1888/970] cursor-pointer place-items-center bg-[#030305] max-md:aspect-[4/3]'
                  )}>
                  <img
                    alt=""
                    className="absolute inset-0 size-full object-cover"
                    src={art('4-particleFieldStars.svg')}
                  />
                  <img
                    alt=""
                    className="relative w-[48%] transition-transform duration-700 motion-safe:group-hover/film:scale-105 md:w-[32.25%]"
                    src={art('4-cherryStudioSpectralMark.svg')}
                  />
                  <span className="absolute right-[2.65%] bottom-[5.15%] grid size-[clamp(40px,3.5vw,67px)] place-items-center rounded-full bg-[#212125] transition-colors group-hover/film:bg-[#37373a]">
                    <img alt="" className="w-[39%]" src={art('4-iconPlay.svg')} />
                  </span>
                </button>
                <div
                  className="mx-auto flex h-[clamp(150px,14.84vw,285px)] max-w-[1920px] items-center justify-center gap-[clamp(6px,.52vw,10px)] overflow-hidden"
                  aria-hidden="true">
                  {toolbar.map((icon, i) => (
                    <span
                      key={icon}
                      className="grid size-[clamp(56px,5.42vw,104px)] shrink-0 place-items-center rounded-full border border-[var(--edge)] bg-[var(--panel)]"
                      style={{ transform: `translateY(${5 + 40 * Math.sin((i - 2) * 0.38)}%)` }}>
                      <img
                        src={art(`5-icon${icon}.svg`)}
                        alt=""
                        className="w-[33%] group-data-[dark=true]/site:invert"
                      />
                    </span>
                  ))}
                </div>
                <div className={wrap}>
                  <h2
                    className={cn(
                      'flex min-h-[min(20.42vw,392px)] items-center py-12 text-balance font-medium leading-[1.14] md:whitespace-pre-line',
                      zh ? 'text-[clamp(23px,2.86vw,55px)]' : 'text-[clamp(26px,3.07vw,59px)] tracking-[-.056em]'
                    )}>
                    {c.intro}
                  </h2>
                </div>
              </>
            ) : (
              <div className={wrap}>
                <StudioHero
                  c={c}
                  zh={zh}
                  play={() => setDialog('intro')}
                  showModels={fullTour ? undefined : () => setFeature(1)}
                />
              </div>
            )}
            <div className={wrap}>
              {fullTour ? (
                <ProductTour c={c} docs={docs} classic={classic} dark={dark} />
              ) : (
                <Workspace c={c} dark={dark} docs={docs} features={features} active={feature} select={setFeature} />
              )}
              <Cases c={c} classic={classic} show={setDialog} />
            </div>
            <Finale c={c} classic={classic} enterprise={enterprise} />
          </>
        )}
      </main>
      <ProductFooter c={c} language={language} paper={paper} classic={classic} />
      <Dialog.Root
        open={dialog !== null}
        onOpenChange={(open) => {
          if (!open) setDialog(null)
        }}>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/60 backdrop-blur-md" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 z-50 max-h-[92dvh] w-[92vw] max-w-[min(720px,92vh)] -translate-1/2 overflow-y-auto rounded-3xl bg-[var(--paper)] p-5 shadow-2xl md:p-7">
          <Dialog.Close
            aria-label={c.close}
            className="absolute top-5 right-5 z-10 cursor-pointer rounded-full bg-[var(--tint)] p-3">
            <X size={18} />
          </Dialog.Close>
          {dialog === 'intro' ? (
            <Intro c={c} dark={dark} />
          ) : (
            typeof dialog === 'number' && (
              <>
                <img className="mb-5 aspect-[2/1] w-full rounded-xl object-cover" src={images[dialog]} alt="" />
                <Dialog.Title className="font-medium text-2xl">{c.cases[dialog][0]}</Dialog.Title>
                <h3 className="mt-5 font-medium">{c.stepsLabel}</h3>
                <ol className="mt-2 list-decimal space-y-2 pl-5 text-[var(--sub)]">
                  {c.examples[dialog].map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
                <a className={cn(pill, primary, 'mt-6')} href={`${docs}advanced-basic/${examples[dialog]}/`}>
                  {c.more}
                </a>
              </>
            )
          )}
        </Dialog.Content>
      </Dialog.Root>
    </div>
  )
}
