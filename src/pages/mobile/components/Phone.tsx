import { ChevronDown } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'

import logo from '@/assets/images/home/workspace/logo.png'
import { PhoneStatusIcons } from '@/components/demos/mobile/PhoneFrame'
import { cn } from '@/lib/utils'
import { useMobileCopy } from '../useMobileCopy'

export const apps = ['hero-app-git-hub', 'hero-app', 'hero-app1', 'hero-app2', 'hero-app-notion']
const circle = 'grid size-[46px] place-items-center rounded-full bg-white shadow-[0_5px_22px_#0001]'
const bubble = 'ml-auto w-[314px] rounded-[21px] bg-[#e9e9eb] p-4 leading-[25px]'
const input =
  'absolute inset-x-4 bottom-[35px] flex items-center gap-3 rounded-full bg-white p-3 text-[#808187] shadow-[0_4px_12px_#0001]'

function Icon({ name, className }: { name: string; className?: string }) {
  return <img alt="" className={className} src={`/images/mobile/${name}.svg`} />
}

function RoundIcon({ name }: { name: string }) {
  return (
    <div className={circle}>
      <Icon name={name} className="w-5" />
    </div>
  )
}

function Composer({ art = false }: { art?: boolean }) {
  const { t } = useMobileCopy()
  const prefix = art ? 'art' : 'hero'
  return (
    <div className={input}>
      <Icon name={`${prefix}-plus`} className="ml-1 w-5" />
      {t(art ? 'newScene' : 'chatHint')}
      <Icon name={`${prefix}-arrow-up`} className="ml-auto size-8 rounded-full bg-[#818286] p-1.5" />
    </div>
  )
}

function Drawing() {
  const { t } = useMobileCopy()
  return (
    <>
      <RoundIcon name="hero-arrow-left1" />
      <div
        className={cn(
          bubble,
          'mt-[26px] text-[14px] leading-5 group-data-[zh=true]/site:text-[16px] group-data-[zh=true]/site:leading-[25px]'
        )}>
        {t('prompt')}
      </div>
      <div className="mt-5 flex aspect-square justify-center overflow-hidden rounded-xl border border-[#e9e9ec] bg-white">
        <img src="/images/mobile/hero-cherry-studio-app.png" alt="" className="h-full w-3/4 rounded-lg object-cover" />
      </div>
      <div className="absolute inset-x-4 bottom-[33px] rounded-[26px] bg-white px-3 py-3.5 shadow-[0_4px_14px_#0001]">
        <p className="mb-2.5 pl-1 text-[#808187]">{t('drawHint')}</p>
        <div className="flex items-center gap-2">
          {['hero-plus1', 'hero-sliders-horizontal'].map((name) => (
            <Icon key={name} name={name} className="size-8 rounded-full bg-[#f5f6f8] p-2" />
          ))}
          <div className="flex h-[34px] items-center gap-1.5 rounded-full bg-[#f5f6f8] px-4 text-sm font-medium">
            <Icon name="hero-sparkles" />
            Qwen Image 3.0
          </div>
          <Icon name="hero-arrow-up1" className="ml-auto size-8 rounded-full bg-[#818286] p-1.5" />
        </div>
      </div>
    </>
  )
}

function Chat() {
  const { t } = useMobileCopy()
  return (
    <>
      <div className="flex items-center justify-between font-medium">
        <RoundIcon name="hero-panel-left" />
        <span className="flex items-center gap-2">
          {t('assistant')}
          <Icon name="hero-chevron-down" />
        </span>
        <RoundIcon name="hero-square-pen" />
      </div>
      <p className="my-2.5 mt-6 text-center text-[13px] text-[#606168]">09/15&nbsp; 19:58</p>
      <div className={bubble}>{t('chatQuery')}</div>
      <div className="mt-6 flex items-center gap-2 text-[15px] font-medium">
        <img src={logo} alt="" className="size-[22px] rounded-md" />
        {t('assistant')}
        <span className="text-[12px] font-normal text-[#808187]">MiniMax · MiniMax-M2.7</span>
      </div>
      <p className="mt-5 border-b border-black/5 pb-3 text-sm text-[#606168]">{t('time')}　›</p>
      <ol className="mt-4 list-decimal space-y-8 pl-7 leading-[26px] marker:font-medium">
        {[0, 1, 2].map((i) => (
          <li key={i} className="pl-1.5">
            <strong className="font-medium">{t(`ideas.${i}`)}</strong>
            <p>{t(`ideasDesc.${i}`)}</p>
          </li>
        ))}
      </ol>
      <div className="absolute inset-x-5 bottom-[112px] flex gap-5 text-[13px] text-[#606168]">
        {['hero-copy', 'hero-split', 'hero-share'].map((name) => (
          <Icon key={name} name={name} />
        ))}
        <span className="ml-auto">8,085 Tokens · 6.964s</span>
      </div>
      <Composer />
    </>
  )
}

function Plugins() {
  const { t } = useMobileCopy()
  return (
    <>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center font-semibold">
        <RoundIcon name="hero-arrow-left" />
        {t('plugins')}
      </div>
      <p className="mx-2 mt-[29px] mb-9 leading-[25px] text-[#56585f]">{t('pluginsDesc')}</p>
      <div className="space-y-[45px] px-2">
        {apps.map((app, i) => (
          <div key={app} className="flex items-center gap-4">
            <img alt="" src={`/images/mobile/${app}.png`} className="size-7" />
            <div>
              <p className="text-lg font-semibold">{t(`apps.${i}`)}</p>
              <p className="mt-1 text-[15px] text-[#56585f]">{t(`appHints.${i}`)}</p>
            </div>
            <Icon name={`hero-chevron-right${i || ''}`} className="ml-auto" />
          </div>
        ))}
      </div>
    </>
  )
}

function Models({ filter = 0 }: { filter?: number }) {
  const { t, language } = useMobileCopy()
  const zh = language === 'zh-CN'
  return (
    <>
      <div className="flex items-center justify-between text-sm">
        <RoundIcon name="hero-arrow-left1" />
        <div className="ml-12 flex items-center rounded-full bg-white p-1 text-[#86878b]">
          <span className="px-3">{t('settings')}</span>
          <span className="rounded-full bg-[#ededf0] px-3 py-1 font-medium text-[#15161a]">{t('model')}</span>
        </div>
        <div className="flex h-[46px] w-[100px] items-center justify-evenly rounded-full bg-white">
          <Icon name="models-settings2" />
          <Icon name="models-plus" />
        </div>
      </div>
      <div className="mt-2 flex h-11 items-center gap-2 rounded-full bg-white px-4 text-[#56585f] shadow-[0_8px_24px_#0001]">
        <Icon name="models-search" />
        {t('find')}
      </div>
      <div className="mt-5 text-sm text-[#56585f]">{t('mine')} · 3</div>
      <div className="relative isolate mt-1 flex rounded-full bg-white p-1 text-center text-sm text-[#86878b]">
        <span
          className="absolute inset-y-1 left-1 -z-10 w-[calc((100%-0.5rem)/3)] rounded-full bg-[#ededf0] motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out"
          style={{ transform: `translateX(${filter * 100}%)` }}
        />
        {[0, 1, 2].map((i) => (
          <span key={i} className={cn('flex-1 py-1', i === filter && 'font-medium text-black')}>
            {t(`filters.${i}`)}
          </span>
        ))}
      </div>
      {[
        [
          ['deep-seek', 'DeepSeek V4 Flash'],
          ['sparkles', zh ? 'Qwen3.8 Flash' : 'Gemini 3.5 Flash']
        ],
        [['image', zh ? 'Qwen Image 3.0' : 'GPT-Image-2']]
      ].map((items, i) =>
        filter !== 0 && filter !== i + 1 ? null : (
          <div
            key={`${filter}-${items[0][0]}`}
            className="motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-300">
            <p className="mt-5 mb-5 flex justify-between text-sm text-[#56585f]">
              {t(`groups.${i}`)}
              <span>{items.length}</span>
            </p>
            {items.map(([name, model]) => (
              <div key={name} className="mb-4 flex items-center gap-3 text-[17px] font-medium">
                <Icon name={`models-${name}`} className="size-[26px] rounded-md border border-black/10 bg-white p-1" />
                {model}
              </div>
            ))}
          </div>
        )
      )}
    </>
  )
}

function Agent({ enabledTools = 5 }: { enabledTools?: number }) {
  const { t } = useMobileCopy()
  return (
    <>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center font-semibold">
        <RoundIcon name="hero-arrow-left1" />
        {t('agent')}
      </div>
      <div className="mt-[31px] flex items-center justify-between rounded-xl bg-white px-3.5 py-[11px]">
        <span className="font-medium">{t('approval')}</span>
        <span className="inline-flex items-center gap-1.5">
          {t('auto')}
          <ChevronDown className="size-4 shrink-0" />
        </span>
      </div>
      <p className="mt-2 ml-1 text-xs text-[#56585f]">{t('autoDesc')}</p>
      <p className="mt-7 mb-2 ml-1 text-sm text-[#56585f]">{t('system')}</p>
      {['globe', 'image1', 'calendar-clock', 'list-checks', 'map-pin'].map((name, i) => (
        <div key={name} className="mb-2.5 flex h-[46px] items-center gap-3 rounded-xl bg-white pr-1 pl-3.5">
          <Icon name={`models-${name}`} />
          {t(`switches.${i}`)}
          <span
            className={cn(
              'ml-auto flex h-[27px] w-[61px] rounded-full p-[2px] motion-safe:transition-colors motion-safe:duration-300',
              i < enabledTools ? 'bg-[#22c348]' : 'bg-[#dedee2]'
            )}>
            <span
              className={cn(
                'w-[30px] rounded-full bg-white motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out',
                i < enabledTools && 'translate-x-[27px]'
              )}
            />
          </span>
        </div>
      ))}
    </>
  )
}

export const artwork = ['art-bg', 'art-1', 'art-2']

function Board({ activeVersion }: { activeVersion?: 1 | 2 }) {
  const { t } = useMobileCopy()
  function version(i: number) {
    return (
      <div className="flex flex-col items-center gap-2 text-[12px] text-[#56585f]">
        <img
          src={`/images/mobile/${artwork[i]}.png`}
          alt=""
          className={cn(
            'h-[134px] w-[106px] rounded-[10px] object-cover motion-safe:transition-shadow motion-safe:duration-300',
            i === activeVersion && 'ring-[3px] ring-offset-2 ring-offset-[#f7f7f8]',
            i === 1 ? 'ring-[#bc722c]' : 'ring-[#658cb4]'
          )}
          loading="lazy"
        />
        {t(`versions.${i}`)}
      </div>
    )
  }
  return (
    <>
      <div className="flex items-center justify-between text-center">
        <RoundIcon name="art-arrow-left" />
        <div className="font-medium">
          {t('board')}
          <p className="text-xs font-normal text-[#56585f]">{t('nodes')}</p>
        </div>
        <RoundIcon name="art-ellipsis" />
      </div>
      <div className="mt-20">{version(0)}</div>
      <div className="mx-auto mt-1 h-6 w-px bg-[#b6b6bc]" />
      <div className="mx-auto mb-1 h-[34px] w-[148px] rounded-t-[22px] border border-b-0 border-[#b6b6bc]" />
      <div className="grid grid-cols-2 px-8">
        {version(1)}
        {version(2)}
      </div>
      <Composer art />
    </>
  )
}

function Share() {
  const { t } = useMobileCopy()
  return (
    <>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center text-sm font-semibold">
        <RoundIcon name="share-x" />
        {t('shareTitle')}
      </div>
      <div className="mx-6 mt-14 text-[14px]">
        <p className={cn(bubble, 'w-[274px] px-4 py-3 leading-[22px]')}>{t('tripQuery')}</p>
        <p className="mt-5 font-medium">{t('assistant')}</p>
        <p className="my-3 text-lg font-semibold">{t('tripTitle')}</p>
        <p className="font-medium">{t('before')}</p>
        <ul className="my-3 list-inside list-disc leading-7">
          {[0, 1, 2].map((i) => (
            <li key={i}>{t(`checklist.${i}`)}</li>
          ))}
        </ul>
        <p className="font-medium">{t('pack')}</p>
        <table className="mt-3 w-full text-[13px]">
          {/* A compact document preview inside the phone. */}
          <tbody>
            {[0, 1, 2, 3].map((i) => (
              <tr key={i} className="first:bg-[#ebebed] first:font-medium">
                {[0, 1].map((j) => (
                  <td key={j} className="border border-black/5 px-2.5 py-1.5">
                    {t(`table.${i}.${j}`)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="absolute inset-x-6 bottom-[55px] border-t border-black/10 pt-5 text-sm">
        <div className="mb-6 flex justify-between px-2">
          <span className="inline-flex items-center gap-1.5">
            <ChevronDown className="size-4 shrink-0" />
            {t('picture')}
          </span>
          PNG
        </div>
        <div className="flex h-[52px] items-center justify-center gap-3 rounded-[10px] bg-[#15161a] text-base text-white">
          <Icon name="share-share" className="w-5" />
          {t('shareOne')}
        </div>
      </div>
    </>
  )
}

const screens = {
  chat: Chat,
  drawing: Drawing,
  plugins: Plugins,
  models: Models,
  agent: Agent,
  board: Board,
  share: Share
}

export function Phone({
  screen,
  className,
  activeVersion,
  filter,
  enabledTools
}: {
  screen: keyof typeof screens
  className?: string
  activeVersion?: 1 | 2
  filter?: number
  enabledTools?: number
}) {
  const frame = useRef<HTMLDivElement>(null)
  const display = useRef<HTMLDivElement>(null)
  // Keep the same 390-point screen coordinates at every illustration size.
  useLayoutEffect(() => {
    const container = frame.current
    if (!container) return
    const observer = new ResizeObserver(([entry]) => {
      if (display.current) display.current.style.transform = `scale(${entry.contentRect.width / 416})`
    })
    observer.observe(container)
    return () => observer.disconnect()
  }, [])
  const Screen = screens[screen]
  return (
    <div ref={frame} aria-hidden="true" className={cn('relative aspect-[416/874] shrink-0 select-none', className)}>
      <div
        ref={display}
        className="absolute top-0 left-0 h-[874px] w-[416px] origin-top-left scale-none rounded-[67px] border-[3px] border-[#929194] bg-[#111113] p-2.5 text-left text-[16px] text-[#15161a] shadow-[0_18px_46px_#1c172b2b] [&:lang(zh)]:[font-family:var(--site-font-zh),system-ui,sans-serif]">
        <div className="relative size-full overflow-hidden rounded-[55px] bg-[#f7f7f8] px-4 pt-[60px]">
          <div className="absolute inset-x-0 top-3 flex h-9 items-center justify-between">
            <span className="w-[133px] pt-1 text-center font-medium tabular-nums">09:41</span>
            <span className="h-9 w-[122px] rounded-full bg-black" />
            <PhoneStatusIcons />
          </div>
          <Screen activeVersion={activeVersion} filter={filter} enabledTools={enabledTools} />
        </div>
      </div>
    </div>
  )
}
