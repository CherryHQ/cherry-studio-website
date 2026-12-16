import * as Dialog from '@radix-ui/react-dialog'
import {
  ArrowDownRight,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Clock3,
  Download,
  Github,
  Menu,
  Play,
  X
} from 'lucide-react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import mark from '@/assets/images/home/cherry-relief.svg'
import deepseek from '@/assets/images/home/workspace/provider-deep-seek-logo.svg'
import glm from '@/assets/images/home/workspace/provider-glm.svg'
import kimi from '@/assets/images/home/workspace/provider-kimi.svg'
import mistral from '@/assets/images/home/workspace/provider-mistral.svg'
import ollama from '@/assets/images/home/workspace/provider-ollama.svg'
import qwen from '@/assets/images/home/workspace/provider-qwen-logo.svg'
import dream from '@/assets/images/paintings/dream-stuff.webp'
import coral from '@/assets/images/paintings/dream-stuff-coral.webp'
import train from '@/assets/images/paintings/train-window.webp'
import phoneEn from '@/assets/images/screenshots/mobile/en/iphone-drawing.webp'
import phoneZh from '@/assets/images/screenshots/mobile/zh/iphone-drawing.webp'
import { usePageMeta } from '@/hooks/usePageMeta'
import { cn } from '@/lib/utils'
import { getEnterprisePortalUrl, trackEnterpriseNavigation } from '@/utils/analytics'
import { getDocsUrl } from '@/utils/urls'
import { Compare, type Copy, Library, Research } from './Examples'

const providers = [
  [deepseek, 'DeepSeek', 'w-[98px] lg:w-[146px]'],
  [qwen, 'Qwen', 'w-[77px] lg:w-[115px]'],
  [mistral, 'Mistral', 'w-[78px] lg:w-[116px]'],
  [ollama, 'Ollama', 'w-[80px] lg:w-[119px]'],
  [kimi, 'Kimi', 'w-[58px] lg:w-[86px]'],
  [glm, 'GLM', 'w-[63px] lg:w-[94px]']
]
const examples = [
  { id: 'compare', Illustration: Compare, video: null },
  { id: 'agents', Illustration: Research, video: 'agents' },
  { id: 'knowledge', Illustration: Library, video: 'knowledge' }
] as const
const github = 'https://github.com/CherryHQ/cherry-studio'
const button =
  'inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full font-medium transition-colors'
const dark = 'bg-[#161616] text-white hover:bg-[#393939]'
const light = 'border border-black/10 bg-white text-[#161616] shadow-xs hover:bg-[#f2f2f2]'
const videos = import.meta.glob<string>('/src/assets/images/home/capability-previews/*-light.mp4', {
  eager: true,
  query: '?url',
  import: 'default'
})

function Brand() {
  return (
    <a
      href="#top"
      className="flex shrink-0 items-center gap-2 text-[17px] min-[360px]:text-[20px] font-semibold tracking-[-.04em]">
      <img src={mark} alt="" className="w-[30px]" />
      Cherry Studio
    </a>
  )
}

type PageProps = { copy: Copy; language: string }

function Header({ copy, language }: PageProps) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const dismiss = (e: Event) => {
      if (e.target instanceof Node && !header.current?.contains(e.target)) setOpen(false)
    }
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open])
  const links = (
    <>
      <a href={getDocsUrl(language)}>{copy.docs}</a>
      <a href={getEnterprisePortalUrl(language)} onClick={() => trackEnterpriseNavigation('header', language)}>
        {copy.enterprise}
      </a>
      <a href="/subscription">{copy.pricing}</a>
    </>
  )
  return (
    <header
      ref={header}
      className="relative z-10 flex h-[62px] items-center gap-3 text-sm md:h-[72px] md:gap-8 lg:gap-10">
      <a href="#main" className="sr-only focus:not-sr-only">
        {t('home_page.skip')}
      </a>
      <Brand />
      <div className="order-last md:relative md:order-none">
        <button
          ref={toggle}
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="products"
          className="flex cursor-pointer items-center gap-1 md:text-[15px]">
          <span className="hidden md:inline">{copy.product}</span>
          <ChevronDown size={15} className={cn('hidden md:inline', open && 'rotate-180')} />
          <span className="md:hidden">
            {open ? <X size={22} /> : <Menu size={22} />}
            <span className="sr-only">{open ? t('nav.close_menu') : t('nav.menu')}</span>
          </span>
        </button>
        <nav
          id="products"
          hidden={!open}
          className="absolute inset-x-0 top-full rounded-2xl border border-black/10 bg-white p-2 shadow-xl shadow-black/5 md:top-[calc(100%+14px)] md:w-56 [&_a]:block [&_a]:rounded-lg [&_a]:p-3 [&_a:hover]:bg-[#f5f5f5]">
          <a href="/">{copy.desktop}</a>
          <a href="/mobile">{copy.mobile}</a>
          <a href="/theme">{copy.themes}</a>
          <div className="md:hidden">
            {links}
            <a href={github}>GitHub</a>
          </div>
        </nav>
      </div>
      <nav className="hidden items-center gap-6 text-[15px] text-[#424242] md:flex [&_a:hover]:text-black">{links}</nav>
      <a href={github} className={cn(button, light, 'ml-auto hidden h-[34px] rounded-[9px] px-3 lg:flex')}>
        <Github size={16} />
        GitHub
      </a>
      <a href="/download" className={cn(button, dark, 'ml-auto h-[34px] rounded-[9px] px-3.5 lg:-ml-6')}>
        {copy.download}
      </a>
    </header>
  )
}

function Actions({ copy, language }: PageProps) {
  const size = 'h-11 px-3 text-sm min-[360px]:px-4 sm:h-12 sm:px-[22px] sm:text-[15px]'
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 lg:justify-start">
      <a className={cn(button, dark, size)} href="/download">
        <Download size={17} />
        {copy.get}
      </a>
      <a className={cn(button, light, size)} href={getDocsUrl(language)}>
        {copy.docs}
      </a>
    </div>
  )
}

function Hero({ copy, language }: PageProps) {
  const en = language.startsWith('en')
  return (
    <section className="pb-[60px] lg:pb-[120px]">
      <a
        href="/mobile"
        className="group mx-auto mt-3.5 flex w-fit flex-wrap items-center justify-center gap-2 text-xs max-[360px]:text-[11px] sm:gap-3 sm:text-[15px] lg:mt-10">
        <span className="rounded-md bg-[#ffe9ec] px-2 py-1 text-[.92em] font-medium text-[#ca1633]">{copy.mobile}</span>
        <span>{copy.announcement}</span>
        <span
          className={cn(
            button,
            light,
            'h-[26px] gap-1 px-2 text-[11px] group-hover:border-black/25 sm:h-8 sm:px-3 sm:text-[13px]'
          )}>
          {copy.learn}
          <ChevronRight size={13} />
        </span>
      </a>
      <div className="flex min-h-[524px] flex-col items-center justify-center gap-7 py-12 text-center lg:grid lg:min-h-[clamp(500px,calc(100svh-235px),668px)] lg:grid-cols-[1fr_23%_1fr] lg:gap-0 lg:py-0 lg:text-left">
        <div>
          <h1
            className={cn(
              'mb-[22px] whitespace-pre-line font-medium tracking-[-.04em] lg:mb-9',
              en
                ? 'text-[clamp(32px,9vw,54px)] tracking-[-.06em] lg:text-[min(4.45vw,68px)]'
                : 'text-[46px] lg:text-[min(5.4vw,80px)]',
              'leading-[1.1]'
            )}>
            {copy.headline}
          </h1>
          <Actions copy={copy} language={language} />
        </div>
        <div
          className="group relative -order-1 grid aspect-square w-[158px] place-items-center justify-self-center lg:order-none lg:w-full"
          aria-hidden="true">
          <div className="absolute inset-x-[11%] bottom-0 h-[16%] bg-[radial-gradient(ellipse,rgba(255,54,80,.2),transparent_70%)] lg:bottom-[2%]" />
          <img
            src={mark}
            alt=""
            className="relative w-[140px] drop-shadow-[0_10px_10px_rgba(0,0,0,.1)] motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:-translate-y-2 motion-safe:group-hover:-rotate-6 lg:w-[70%]"
          />
        </div>
        <nav className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-[#515151] lg:w-fit lg:flex-col lg:justify-self-end lg:pr-[min(5vw,76px)] lg:text-[clamp(16px,1.35vw,19px)] lg:text-[#161616]">
          {examples.map(({ id }, i) => (
            <a key={id} className="group flex items-center gap-2 hover:text-[#db1533]" href={`#${id}`}>
              <span className="lg:hidden">{copy.short[i]}</span>
              <span className="hidden lg:inline">{copy.links[i]}</span>
              <ArrowDownRight
                size={16}
                className="hidden opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 lg:inline"
              />
            </a>
          ))}
        </nav>
      </div>
      <div className="grid grid-cols-3 items-center gap-y-[22px] max-md:[&>:nth-child(3n)]:justify-self-end max-md:[&>:nth-child(3n+2)]:justify-self-center md:flex md:justify-between">
        {providers.map(([src, name, width]) => (
          <img key={name} src={src} alt={name} className={cn('max-h-[42px] brightness-0', width)} />
        ))}
      </div>
    </section>
  )
}

function Demo({
  kind,
  children,
  title,
  language,
  copy,
  className
}: {
  kind: 'knowledge' | 'agents' | 'tasks' | 'creation'
  children: ReactNode
  title: string
  className: string
} & PageProps) {
  const locale = language.startsWith('zh') ? 'zh' : 'en'
  const src = videos[`/src/assets/images/home/capability-previews/${kind}-${locale}-light.mp4`]
  return (
    <Dialog.Root>
      <Dialog.Trigger className={className}>{children}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[90] bg-black/65 backdrop-blur-sm" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-1/2 left-1/2 z-[91] w-[94vw] max-w-5xl -translate-1/2 rounded-2xl bg-white p-3 text-[#161616]">
          <div className="mb-2 flex items-center justify-between pl-2">
            <Dialog.Title className="font-medium">{title}</Dialog.Title>
            <Dialog.Close aria-label={copy.close} className="cursor-pointer rounded-full bg-[#eee] p-2">
              <X size={18} />
            </Dialog.Close>
          </div>
          <video
            className="aspect-video max-h-[74dvh] w-full rounded-lg"
            muted
            controls
            autoPlay
            playsInline
            src={src}
            aria-label={title}
          />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

const heading =
  'whitespace-pre-line text-[30px] font-medium leading-[1.25] tracking-[-.035em] sm:text-[44px] lg:text-[min(4.3vw,60px)]'
const tile = 'group block w-full cursor-pointer text-left'
const scene = 'relative aspect-[464/295] overflow-hidden rounded-2xl [container-type:inline-size]'
const caption = 'mt-4 flex items-center justify-between text-[17px] font-medium group-hover:text-[#db1533] lg:text-xl'

function Gallery({ copy, language }: PageProps) {
  return (
    <section className="pt-[70px] lg:pt-28">
      <h2 className={heading}>{copy.more}</h2>
      <div className="mt-8 grid gap-8 sm:grid-cols-3 sm:gap-6 lg:mt-16">
        <Demo kind="creation" copy={copy} language={language} title={copy.gallery[0]} className={tile}>
          <div className={cn(scene, 'bg-[#f2eeeb]')}>
            {[train, dream, coral].map((src, i) => (
              <img
                key={src}
                src={src}
                loading="lazy"
                alt=""
                className={cn(
                  'absolute top-[13%] h-[77%] w-[38%] rounded-[3cqw] object-cover shadow-lg motion-safe:transition-transform motion-safe:duration-500',
                  [
                    'left-[11%] -rotate-12 group-hover:-translate-x-3',
                    'right-[11%] rotate-12 group-hover:translate-x-3',
                    'left-[31%] group-hover:-translate-y-2'
                  ][i]
                )}
              />
            ))}
          </div>
          <span className={caption}>
            {copy.gallery[0]}
            <Play size={16} fill="currentColor" />
          </span>
        </Demo>
        <Demo kind="tasks" copy={copy} language={language} title={copy.gallery[1]} className={tile}>
          <div className={cn(scene, 'grid place-items-center bg-[#efeff3]')}>
            <div className="grid w-[68%] gap-[3cqw] rounded-[4cqw] border border-black/10 bg-white p-[5cqw] text-[5cqw] font-medium shadow-xl shadow-black/10 motion-safe:transition-transform motion-safe:group-hover:-translate-y-2">
              <span className="flex items-center gap-[2cqw] text-[3.6cqw] text-[#656565]">
                <Clock3 className="size-[4.5cqw] text-rose-500" />
                {copy.schedule}
              </span>
              {copy.digest}
            </div>
          </div>
          <span className={caption}>
            {copy.gallery[1]}
            <Play size={16} fill="currentColor" />
          </span>
        </Demo>
        <a href="/mobile" className={tile}>
          <div className={cn(scene, 'bg-[#eeeff1] pt-[8%]')}>
            <img
              className="mx-auto w-[48%] rounded-[7cqw] border-[1.3cqw] border-[#161616] shadow-xl motion-safe:transition-transform motion-safe:group-hover:-translate-y-2"
              alt=""
              loading="lazy"
              src={language.startsWith('zh') ? phoneZh : phoneEn}
            />
          </div>
          <span className={caption}>
            {copy.gallery[2]}
            <ArrowUpRight size={20} />
          </span>
        </a>
      </div>
    </section>
  )
}

function Footer({ copy, language }: PageProps) {
  const groups = [
    {
      name: copy.product,
      items: [
        [copy.desktop, '/'],
        [copy.mobile, '/mobile'],
        [copy.pricing, '/subscription']
      ]
    },
    {
      name: copy.resources,
      items: [
        [copy.docs, getDocsUrl(language)],
        [copy.articles, '/resources/articles'],
        [copy.themes, '/theme']
      ]
    },
    {
      name: copy.company,
      items: [
        ['GitHub', github],
        [copy.enterprise, getEnterprisePortalUrl(language)],
        [copy.jobs, '/careers']
      ]
    }
  ]
  return (
    <footer className="flex flex-col justify-between gap-9 border-t border-black/10 py-10 text-sm lg:flex-row lg:py-[70px] lg:text-[15px]">
      <div>
        <Brand />
        <p className="mt-5 text-sm text-[#616161]">© {new Date().getFullYear()} Cherry Studio</p>
      </div>
      <div className="flex flex-wrap gap-x-10 gap-y-8 sm:gap-x-20 lg:gap-x-[10vw]">
        {groups.map(({ name, items }) => (
          <div key={name} className="grid gap-3.5">
            <h3 className="font-medium">{name}</h3>
            {items.map(([label, href]) => (
              <a key={href} className="text-[#616161] hover:text-black" href={href}>
                {label}
              </a>
            ))}
          </div>
        ))}
      </div>
    </footer>
  )
}

export default function LightHome() {
  usePageMeta('home')
  const { t, i18n } = useTranslation()
  const language = i18n.language
  const copy = t('light_home', { returnObjects: true }) as Copy
  const props = { copy, language }
  return (
    <div
      id="top"
      className="min-h-dvh overflow-clip bg-[#fafafa] text-[#161616] [color-scheme:light] [font-family:Inter,var(--site-font-zh,system-ui),sans-serif]">
      <div className="mx-auto w-[calc(100%-40px)] max-w-[1440px] sm:w-[calc(100%-64px)]">
        <Header {...props} />
        <main id="main">
          <Hero {...props} />
          {examples.map(({ id, Illustration, video }, i) => {
            const chapter = copy.chapters[i]
            return (
              <section key={id} id={id} className="pt-[55px] pb-10 lg:pt-[110px] lg:pb-[105px]">
                <h2 className={heading}>{chapter.title}</h2>
                <div className="mt-[22px] grid items-center gap-8 lg:mt-[60px] lg:grid-cols-[65%_29%] lg:justify-between lg:gap-0">
                  <div className="relative sm:aspect-[840/476] w-full [container-type:inline-size]">
                    <div className="text-sm sm:text-[2cqw]">
                      <Illustration copy={copy} />
                    </div>
                  </div>
                  <div className="grid max-w-[395px] justify-items-start gap-5 lg:gap-8">
                    <p className="text-[19px] leading-[1.55] lg:text-[min(2vw,25px)]">{chapter.body}</p>
                    <div>
                      <h3 className="mb-2 text-[15px] text-[#696969]">{copy.features}</h3>
                      <ul className="grid gap-2 text-[15px] lg:text-[17px]">
                        {chapter.list.map((feature) => (
                          <li key={feature}>{feature}</li>
                        ))}
                      </ul>
                    </div>
                    {video ? (
                      <Demo
                        {...props}
                        kind={video}
                        title={copy.short[i]}
                        className={cn(button, light, 'h-9 px-4 text-sm')}>
                        <Play size={13} fill="currentColor" />
                        {copy.watch}
                      </Demo>
                    ) : (
                      <a className={cn(button, 'text-[15px] hover:text-[#db1533]')} href={getDocsUrl(language)}>
                        {copy.docs}
                        <ArrowUpRight size={16} />
                      </a>
                    )}
                  </div>
                </div>
              </section>
            )
          })}
          <Gallery {...props} />
          <section className="flex min-h-[420px] flex-col items-center justify-center gap-6 text-center lg:min-h-[650px] lg:gap-9">
            <img src={mark} alt="" className="w-[54px] lg:w-[72px]" />
            <h2 className="text-[25px] font-medium tracking-[-.035em] lg:text-[52px]">{copy.cta}</h2>
            <Actions {...props} />
          </section>
        </main>
        <Footer {...props} />
      </div>
    </div>
  )
}
