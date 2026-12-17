import * as Dropdown from '@radix-ui/react-dropdown-menu'
import { Menu, Moon, Sun } from 'lucide-react'
import { useState } from 'react'

import { cn } from '@/lib/utils'
import { PopMenu } from '../../../shared/PopMenu'
import { Brand, repo } from '../../../shared/SiteHeader'
import { art, type Copy } from './assets'

export { Brand, PopMenu, repo }

export function Glyph({ name }: { name: string }) {
  return <img alt="" src={art(`${name}.svg`)} className="size-[1.15em] shrink-0 group-data-[dark=true]/site:invert" />
}

export function Navigation({
  c,
  enterprise,
  resources,
  zh,
  dark,
  toggle,
  showCase,
  classic,
  selectFeature
}: {
  c: Copy
  enterprise: string
  resources: string[]
  zh: boolean
  dark: boolean
  toggle: (param: 'lang' | 'theme') => void
  classic: boolean
  showCase: (i: number) => void
  selectFeature?: (i: number) => void
}) {
  const [showNews, setShowNews] = useState(true)
  const links = [null, null, '/subscription', enterprise, null]
  const menus = [
    c.tour.map(([name], i) => (
      <Dropdown.Item asChild key={name}>
        <a href={selectFeature ? '#workspace' : `#feature-${i}`} onClick={() => selectFeature?.(i)}>
          {name}
        </a>
      </Dropdown.Item>
    )),
    c.cases.map(([name], i) => (
      <Dropdown.Item key={name} onSelect={() => showCase(i)}>
        {name}
      </Dropdown.Item>
    )),
    null,
    null,
    resources.map((url, i) => (
      <Dropdown.Item key={url} asChild>
        <a href={url}>{c.groups[1][i + 1]}</a>
      </Dropdown.Item>
    ))
  ]
  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-30 bg-[color-mix(in_srgb,var(--paper)_85%,transparent)] backdrop-blur-xl',
          !classic && 'border-b border-[var(--edge)]'
        )}>
        <div
          className={cn(
            'mx-auto flex h-[clamp(64px,3.86vw,74px)] w-[92%] max-w-[1728px] items-center justify-between gap-2 lg:w-[90%]',
            !classic && 'h-[clamp(64px,4.58vw,88px)] max-w-[1632px] md:w-[85%] lg:w-[85%]'
          )}>
          <a href="#agents">
            <Brand className="text-[clamp(16px,1.28vw,24.6px)]" />
          </a>
          <nav
            className={cn(
              'mr-auto ml-[3.1vw] hidden items-center gap-[min(2vw,38px)] text-[clamp(14px,.89vw,17px)] tracking-[-.02em] xl:flex',
              !classic && 'mx-auto'
            )}>
            {c.nav.map((name, i) =>
              links[i] ? (
                <a key={name} href={links[i]} className="hover:opacity-70">
                  {name}
                </a>
              ) : (
                <PopMenu
                  key={name}
                  title={
                    <>
                      {name}
                      <Glyph name="1-iconChevronDown" />
                    </>
                  }>
                  {menus[i]}
                </PopMenu>
              )
            )}
          </nav>
          <div className="flex items-center gap-2 text-sm font-medium sm:gap-3 xl:text-[clamp(14px,.93vw,18px)]">
            <a
              className={cn(
                'hidden h-[2.7em] items-center gap-2 rounded-full border border-[var(--edge)] px-[1.25em] text-[.87em] hover:bg-[var(--tint)] md:flex',
                !classic && 'border-0 px-2 hover:bg-transparent hover:opacity-70'
              )}
              href={repo}>
              GitHub <Glyph name="1-iconArrowUpRight" />
            </a>
            <a
              className={cn(
                'hidden h-[2.5em] items-center gap-2 rounded-full bg-[var(--ink)] px-[1.45em] text-[var(--paper)] hover:opacity-80 sm:flex',
                !classic && 'order-last rounded-xl px-[1.15em]'
              )}
              href="/download">
              <Glyph name="1-iconDownload" />
              {c.download}
            </a>
            <PopMenu
              aria={c.lang}
              title={
                <>
                  <span className="hidden sm:block">
                    <Glyph name="1-iconGlobe" />
                  </span>
                  {zh ? '中文' : 'EN'}
                  <Glyph name="1-iconChevronDown1" />
                </>
              }>
              {['中文', 'English'].map((label, i) => (
                <Dropdown.Item
                  key={label}
                  onSelect={() => {
                    if (zh !== (i === 0)) toggle('lang')
                  }}>
                  {label}
                </Dropdown.Item>
              ))}
            </PopMenu>
            <button
              type="button"
              className="grid size-8 cursor-pointer place-items-center rounded-full hover:bg-[var(--tint)]"
              onClick={() => toggle('theme')}
              aria-label={c.theme}
              aria-pressed={dark}>
              {dark ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <PopMenu title={<Menu size={21} />} aria={c.menu} className="xl:hidden">
              <Dropdown.Item asChild>
                <a href="/download">{c.download}</a>
              </Dropdown.Item>
              <Dropdown.Item asChild>
                <a href="/mobile">{c.groups[0][2]}</a>
              </Dropdown.Item>
              {menus[0]}
              <Dropdown.Item asChild>
                <a href="#practice">{c.nav[1]}</a>
              </Dropdown.Item>
              <Dropdown.Item asChild>
                <a href="/subscription">{c.nav[2]}</a>
              </Dropdown.Item>
              <Dropdown.Item asChild>
                <a href={enterprise}>{c.nav[3]}</a>
              </Dropdown.Item>
              {menus[4]}
              <Dropdown.Item asChild>
                <a href={repo}>GitHub</a>
              </Dropdown.Item>
            </PopMenu>
          </div>
        </div>
      </header>
      {classic && showNews && (
        <div className="relative flex min-h-[clamp(42px,2.55vw,49px)] flex-wrap items-center justify-center gap-x-3.5 gap-y-1 border-y border-[var(--edge)] bg-[var(--panel)] px-10 py-2 text-center text-[clamp(12px,.835vw,16px)] tracking-[-.014em]">
          <span className="hidden items-center gap-1 rounded-full bg-[var(--ink)] px-3 py-1 font-medium text-[.75em] text-[var(--paper)] md:flex">
            <Glyph name="2-iconSparkles" />
            {c.news}
          </span>
          {c.announcement}
          <a href="/mobile" className="inline-flex items-center gap-1 font-medium hover:underline">
            {c.mobile}
            <Glyph name="2-iconArrowRight" />
          </a>
          <button
            type="button"
            aria-label={c.close}
            onClick={() => setShowNews(false)}
            className="absolute right-[1%] cursor-pointer p-2 hover:opacity-65">
            <Glyph name="2-iconX" />
          </button>
        </div>
      )}
    </>
  )
}
