import { useLayoutEffect, useRef } from 'react'

import folder from '@/assets/images/home/workspace/tools-folder1.webp'
import github from '@/assets/images/home/workspace/tools-github1.webp'
import globe from '@/assets/images/home/workspace/tools-globe1.webp'
import logo from '@/assets/images/logo.webp'
import { cn } from '@/lib/utils'
import { art, type Copy } from './assets'

type ArtProps = { c: Copy; dark: boolean }

function Icon({ name, size = 22, dark = false }: { name: string; size?: number; dark?: boolean }) {
  return <img alt="" src={art(`7-${dark ? 'dark' : 'icon'}${name}.svg`)} width={size} />
}

function Agent({ c, dark }: ArtProps) {
  return (
    <div className="size-full bg-[#f1f3fa] group-data-[dark=true]/site:bg-[#10131d]">
      <div className="absolute inset-0 group-data-[dark=true]/site:[&>img]:opacity-[.28]">
        <img
          alt=""
          className="absolute -top-[250px] -left-[260px] w-[960px] max-w-none"
          src={art('7-lightAfcbff.svg')}
        />
        <img
          alt=""
          className="absolute -top-[310px] left-[290px] w-[975px] max-w-none"
          src={art('7-lightD2A5F9.svg')}
        />
        <img alt="" className="absolute top-[120px] left-[148px] w-[966px] max-w-none" src={art('7-lightFfe89F.svg')} />
        <img
          alt=""
          className="absolute top-[145px] -left-[410px] w-[856px] max-w-none"
          src={art('7-lightBff1Cf.svg')}
        />
      </div>
      <div className="absolute inset-x-[72px] top-[67px] flex flex-col gap-[27px] rounded-[25px] border border-[var(--edge)] bg-[var(--panel)] px-[30px] pb-10 shadow-[0_0_40px_#0002]">
        <div className="flex h-12 items-center gap-3 pt-[19px] text-[19px] font-medium">
          <Icon name="PanelsTopLeft" dark={dark} />
          <img src={logo} alt="" className="size-[29px] rounded-lg" />
          {c.assistant}
          <span className="ml-auto text-base font-normal text-[var(--sub)]">DeepSeek</span>
          <Icon name="ChevronDown" dark={dark} size={16} />
        </div>
        <div className="flex flex-col gap-[17px] rounded-[20px] border border-[var(--edge)] bg-[var(--surface)] p-[25px] text-[17px] shadow-md group-data-[dark=true]/site:text-[#f1f2f5]">
          <div className="flex items-center gap-3 border-[var(--edge)] border-b pb-[17px] text-[18px] font-medium leading-[30px]">
            <Icon name="Bot" size={24} />
            {c.request}
          </div>
          {c.steps.map(([step, count]) => (
            <div key={step} className="flex h-[29px] items-center gap-3">
              <Icon name="CircleCheck" />
              {step}
              <span className="ml-auto text-[15px]">{count}</span>
            </div>
          ))}
          <div className="flex h-[71px] items-center gap-4 rounded-xl bg-[var(--tint)] group-data-[dark=true]/site:bg-[#2a2d34] px-[18px] text-[18px] font-medium">
            <Icon name="Presentation" size={28} />
            {c.report}
            <div className="ml-auto">
              <Icon name="Download" />
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-[var(--edge)] bg-[var(--surface)] p-5 text-[17px] text-[var(--sub)] group-data-[dark=true]/site:text-[#a1a6b0]">
          {c.follow}
          <div className="mt-[19px] flex items-center gap-4">
            <Icon name="Plus" dark={dark} />
            <Icon name="Paperclip" dark={dark} />
            <div className="ml-auto">
              <Icon name="Mic" dark={dark} />
            </div>
            <div className="grid size-[34px] place-items-center rounded-full bg-[var(--ink)]">
              <Icon name="ArrowUp" dark={dark} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const providers = ['icon', 'icon1', 'icon2', 'icon3', 'cherry', 'icon4', 'group1', 'icon5', 'icon6']

function Models({ c }: { c: Copy }) {
  return (
    <div className="grid size-full place-items-center bg-[#090a0d]">
      <div className="grid grid-cols-5 gap-[19px] [mask-image:radial-gradient(ellipse_closest-side,black_25%,transparent_100%)]">
        {Array.from({ length: 25 }, (_, i) => {
          const x = (i % 5) - 1,
            y = Math.floor(i / 5) - 1
          const name = x >= 0 && x < 3 && y >= 0 && y < 3 ? providers[y * 3 + x] : null
          return (
            <div
              key={`${x}:${y}`}
              className={cn(
                'grid size-[102px] place-items-center rounded-[26px] border border-white/10 bg-white/[.035]',
                name === 'cherry' && 'border-[#a14b49] bg-[#22171a] shadow-[0_0_110px_24px_#ff493934]'
              )}>
              {name === 'cherry' ? (
                <img src={logo} alt="" className="size-[54px] rounded-[13px]" />
              ) : (
                name && <img alt="" src={art(`7-${name}.svg`)} className="max-h-[52px] max-w-[52px] opacity-60" />
              )}
            </div>
          )
        })}
      </div>
      <div className="absolute bottom-[42px] flex items-center gap-4 font-medium text-[19px] text-[#f7f8fc]">
        {c.providers}
        <span className="text-[#767688]">·</span>
        {c.models}
      </div>
    </div>
  )
}

function Library({ c, dark }: ArtProps) {
  return (
    <div className="size-full bg-[#f3f5f9] group-data-[dark=true]/site:bg-[#13161d]">
      <div className="absolute top-[53px] left-[58px] flex h-[457px] w-[493px] flex-col gap-[18px] rounded-[20px] border border-[var(--edge)] bg-[var(--surface)] p-[30px] text-[17px] shadow-lg">
        <div className="flex h-10 items-center gap-3 text-[21px] font-medium">
          <Icon name="BookOpen" dark={dark} size={27} />
          {c.library}
        </div>
        {c.files.map((file, i) => (
          <div
            key={file}
            className={cn(
              'flex h-[52px] items-center gap-3 rounded-[10px] px-[15px] text-[var(--sub)]',
              !i && 'bg-[var(--blue-tint)] text-[var(--blue)] group-data-[dark=true]/site:bg-[#233151]'
            )}>
            <Icon name={i ? 'FileText1' : 'FileText'} dark={dark && !i} />
            {file}
          </div>
        ))}
      </div>
      <div className="absolute top-[206px] left-[213px] flex group-data-[dark=true]/site:text-[#f1f2f5] w-[525px] flex-col gap-[18px] rounded-[18px] border border-[var(--edge)] bg-[var(--surface)] p-[26px] text-[17px] leading-[28px] shadow-[0_18px_54px_#0002]">
        <div className="flex items-center gap-3 border-[var(--edge)] border-b pb-4 font-medium text-[var(--blue)]">
          <Icon name="BookOpen1" dark={dark} />
          {c.guidelines}
        </div>
        <strong className="font-semibold text-[21px] leading-8">{c.question}</strong>
        <p>{c.answer}</p>
        <div className="flex h-[60px] items-center gap-3 whitespace-pre rounded-xl bg-[var(--blue-tint)] px-4 text-[15px] text-[var(--blue)]">
          <Icon name="FileText2" dark={dark} />
          {c.source}
          <Icon name="ArrowUpRight" dark={dark} size={16} />
        </div>
      </div>
    </div>
  )
}

function Tools({ c }: { c: Copy }) {
  return (
    <div className="grid size-full place-items-center bg-linear-to-br from-[#080917] to-[#0c1221] text-[#f6f6f7]">
      <img alt="" className="absolute -top-[90px] -left-[125px] w-[1160px] max-w-none" src={art('7-light26468B.svg')} />
      {[1, 2, 3, 4].map((n) => (
        <img
          key={n}
          alt=""
          className="absolute max-w-none -rotate-[27deg]"
          src={art(`7-orbit${n}.svg`)}
          width={638 + n * 112}
        />
      ))}
      <img alt="" src={art('7-particleFieldStars.svg')} className="absolute size-full" />
      <div className="relative flex w-[565px] flex-col gap-5 rounded-[20px] border border-white/12 bg-linear-to-b from-[#1e1f25b3] to-[#121317b3] p-7 shadow-2xl backdrop-blur-md">
        <div className="flex h-[52px] items-center gap-4 rounded-xl border border-white/6 bg-[#101115] px-4 text-[18px] text-[#83858f]">
          <Icon name="Search" />
          {c.search}
        </div>
        {c.tools.map(([name, description, status], i) => (
          <div className="flex h-[64px] items-center gap-5 text-[15.5px]" key={name}>
            <img alt="" src={[folder, globe, github][i]} className="size-[58px]" />
            <div>
              <div className="font-medium text-[18px]">{name}</div>
              <p className="text-[#a3a4ae]">{description}</p>
            </div>
            <span className={cn('ml-auto font-medium', i < 2 && 'text-[#70d3ae]')}>{status}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

const illustrations = [Agent, Models, Library, Tools]

export function ProductArt({ index, c, dark }: ArtProps & { index: number }) {
  const Illustration = illustrations[index]
  const canvas = useRef<HTMLDivElement>(null)
  // Keep the native UI proportions of the 785 × 598 Figma illustrations.
  useLayoutEffect(() => {
    const element = canvas.current
    if (!element?.parentElement) return
    const observer = new ResizeObserver(([entry]) => {
      element.style.transform = `scale(${entry.contentRect.width / 785})`
    })
    observer.observe(element.parentElement)
    return () => observer.disconnect()
  }, [])
  return (
    <div aria-hidden="true" className="relative aspect-[785/598] w-full overflow-hidden rounded-[5.6%/7.36%]">
      <div
        ref={canvas}
        className="absolute top-0 left-0 h-[598px] w-[785px] origin-top-left overflow-hidden tracking-[-0.015em]">
        <Illustration c={c} dark={dark} />
      </div>
    </div>
  )
}
