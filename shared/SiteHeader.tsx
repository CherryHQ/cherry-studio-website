'use client'

import * as Dropdown from '@radix-ui/react-dropdown-menu'
import { Menu, Sun } from 'lucide-react'
import { type ComponentPropsWithoutRef, type ComponentType, type ReactNode, useEffect, useRef, useState } from 'react'

import githubImage from '../src/assets/images/explore/github.svg'
import moonImage from '../src/assets/images/explore/moon.svg'
import logoImage from '../src/assets/images/home/workspace/logo.png'
import arrowImage from '../src/assets/images/home-agents/1-iconArrowUpRight.svg'
import moreImage from '../src/assets/images/home-agents/1-iconChevronDown.svg'
import languageImage from '../src/assets/images/home-agents/1-iconChevronDown1.svg'
import globeImage from '../src/assets/images/home-agents/1-iconGlobe.svg'
import downloadImage from '../src/assets/images/home-agents/3-iconDownload.svg'
import { cn } from '../src/lib/utils'
import { getHeaderLinks, type HeaderCopy, type HeaderLink } from './header-navigation'

export type { HeaderLink } from './header-navigation'

// Vite resolves images to URLs, Next.js returns static image metadata.
const imageUrl = (image: string | { src: string }) => (typeof image === 'string' ? image : image.src)
const logo = imageUrl(logoImage)

const GITHUB_STARS_CACHE_KEY = 'cherry-studio:github-stars'
const GITHUB_STARS_CACHE_TTL = 24 * 60 * 60 * 1000
// Keeps the static docs header complete before hydration or when the GitHub API is unavailable.
const GITHUB_STARS_FALLBACK = 54_500

interface GitHubStarsCache {
  count: number
  updatedAt: number
}

function isGitHubStarsCache(value: unknown): value is GitHubStarsCache {
  const cache = value as Partial<GitHubStarsCache> | null
  return typeof cache?.count === 'number' && Number.isFinite(cache.count) && typeof cache?.updatedAt === 'number'
}

function readGitHubStarsCache(): GitHubStarsCache | null {
  if (typeof window === 'undefined') return null
  for (const name of ['localStorage', 'sessionStorage'] as const) {
    try {
      const cached = JSON.parse(window[name].getItem(GITHUB_STARS_CACHE_KEY) ?? 'null')
      if (isGitHubStarsCache(cached)) return cached
    } catch {}
  }
  return null
}

function writeGitHubStarsCache(cache: GitHubStarsCache) {
  const serialized = JSON.stringify(cache)
  for (const name of ['localStorage', 'sessionStorage'] as const) {
    try {
      window[name].setItem(GITHUB_STARS_CACHE_KEY, serialized)
    } catch {}
  }
}

function formatStarCount(count: number) {
  return count >= 1000 ? `${(count / 1000).toFixed(1)}k` : String(count)
}

export function useGitHubStars(fallback = GITHUB_STARS_FALLBACK) {
  // Keep the first client render identical to the static HTML; apply cached stars in the effect.
  const [starCount, setStarCount] = useState(fallback)
  useEffect(() => {
    const cached = readGitHubStarsCache()
    if (cached) setStarCount(cached.count)
    if (cached && Date.now() - cached.updatedAt < GITHUB_STARS_CACHE_TTL) return
    const controller = new AbortController()
    fetch('https://api.github.com/repos/CherryHQ/cherry-studio', { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (typeof data?.stargazers_count !== 'number') return
        setStarCount(data.stargazers_count)
        writeGitHubStarsCache({ count: data.stargazers_count, updatedAt: Date.now() })
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])

  return formatStarCount(starCount)
}

export interface DesktopNavigationProps {
  links: HeaderLink[]
  downloadAction: { href: string; label: string }
  stars: string
}

export const repo = 'https://github.com/CherryHQ/cherry-studio'

export function Brand({ className }: { className: string }) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center gap-[.45em] whitespace-nowrap font-medium leading-[1.8] tracking-[-.039em]',
        className
      )}>
      <img className="size-[1.64em] rounded-[26%]" src={logo} alt="" />
      Cherry Studio
    </div>
  )
}

export function PopMenu({
  title,
  children,
  aria,
  current,
  className
}: {
  title: ReactNode
  children: ReactNode
  aria?: string
  current?: boolean
  className?: string
}) {
  const pointerSelection = useRef(false)

  return (
    <Dropdown.Root modal={false}>
      <Dropdown.Trigger
        aria-label={aria}
        aria-current={current || undefined}
        className={cn(
          'flex cursor-pointer items-center gap-[.42em] rounded-full py-2 hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current/60',
          className
        )}>
        {title}
      </Dropdown.Trigger>
      <Dropdown.Content
        sideOffset={10}
        collisionPadding={16}
        onPointerUpCapture={(event) => {
          pointerSelection.current = event.button === 0 && !!(event.target as Element).closest('[role="menuitem"]')
        }}
        onKeyDownCapture={() => {
          pointerSelection.current = false
        }}
        onCloseAutoFocus={(event) => {
          // Radix can transfer :focus-visible from a clicked item back to its trigger.
          // Keep its normal focus restoration for keyboard selection and Escape.
          if (pointerSelection.current) event.preventDefault()
          pointerSelection.current = false
        }}
        className="z-50 grid max-h-[75vh] min-w-40 overflow-auto rounded-2xl border border-[var(--edge)] bg-[var(--paper)] p-2 text-[15px] shadow-xl [&>*]:cursor-pointer [&>*]:rounded-xl [&>*]:px-4 [&>*]:py-2.5 [&>*]:outline-none [&>*:focus]:bg-[var(--tint)] [&>[aria-current]]:bg-[var(--nav-hover)]">
        {children}
      </Dropdown.Content>
    </Dropdown.Root>
  )
}

export type SiteLinkProps = ComponentPropsWithoutRef<'a'> & { href: string }

interface SiteHeaderProps {
  LinkComponent?: ComponentType<SiteLinkProps>
  pathname: string
  copy: HeaderCopy
  language: string
  dark: boolean
  toggle: (param: 'theme' | 'lang') => void
  mainId: string
  fixed?: boolean
  homeAnchor?: string
  explicitLanguage?: boolean
  onSearch?: () => void
  enterpriseHref?: string
  onEnterpriseClick?: () => string | undefined
  downloadHref?: string
  sections?: HeaderLink[]
}

export function SiteHeader(props: SiteHeaderProps) {
  const Link = props.LinkComponent ?? 'a'
  const { copy, language, dark, toggle, fixed, mainId, homeAnchor, sections, onSearch } = props
  const { agents_home: c, articles } = copy
  const { home, links: primary, more: secondary, search, searchActive, local } = getHeaderLinks(props)
  const download = local(props.downloadHref ?? '/download')
  const icon = dark ? 'invert' : ''
  const header = useRef<HTMLElement>(null)
  const [hidden, setHidden] = useState(false)
  const stars = useGitHubStars()

  useEffect(() => {
    const bar = header.current
    if (!bar) return
    let anchor = window.scrollY
    const handleScroll = () => {
      // Ignore overscroll bounce and small direction changes from a trackpad.
      const end = document.documentElement.scrollHeight - window.innerHeight
      const y = Math.max(0, Math.min(window.scrollY, end))
      const delta = y - anchor
      if (y <= bar.offsetHeight || bar.querySelector('[aria-expanded="true"], :focus-visible')) {
        setHidden(false)
      } else if (Math.abs(delta) >= 12) {
        setHidden(delta > 0)
      } else {
        return
      }
      anchor = y
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const links = primary.map(({ href, label, external, active, onClick }) => (
    <Link
      key={href}
      href={href}
      aria-current={active ? 'page' : undefined}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      onClick={
        onClick
          ? (event) => {
              const tracked = onClick()
              if (tracked) event.currentTarget.href = tracked
            }
          : undefined
      }
      className={cn(external && 'flex items-center gap-1')}>
      {label}
      {external && <img alt="" className={cn(icon, 'size-[1em]')} src={imageUrl(arrowImage)} />}
    </Link>
  ))
  links.push(
    onSearch ? (
      <button
        key="search"
        type="button"
        aria-current={searchActive ? 'page' : undefined}
        onClick={onSearch}
        className="cursor-pointer">
        {copy.nav.articles}
      </button>
    ) : (
      <Link key="search" href={search} aria-current={searchActive ? 'page' : undefined}>
        {copy.nav.articles}
      </Link>
    )
  )
  const renderMoreLink = ({ href, label, active }: HeaderLink) => (
    <Dropdown.Item key={href} asChild>
      <Link href={href} aria-current={active ? 'page' : undefined}>
        {label}
      </Link>
    </Dropdown.Item>
  )
  return (
    <header
      ref={header}
      lang={language}
      data-zh={language.startsWith('zh')}
      onFocusCapture={() => setHidden(false)}
      className={cn(
        'site-header group/navbar top-0 z-50 bg-[var(--paper)] pb-px text-[var(--ink)] [font-family:Poppins,var(--site-font-zh),system-ui,sans-serif] motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out',
        dark
          ? '[--paper:#0b0c0e] [--ink:#f6f7f8] [--edge:#303239] [--tint:#1c1e23] [--nav-hover:#24262d]'
          : '[--paper:#fff] [--ink:#15161a] [--edge:#e8e9ec] [--tint:#f5f6f8] [--nav-hover:#f1f2f6]',
        fixed ? 'fixed inset-x-0' : 'sticky',
        hidden && '-translate-y-full'
      )}>
      <a
        href={`#${mainId}`}
        className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-[var(--paper)] focus:p-3">
        {copy.home_page.skip}
      </a>
      <div className="mx-auto grid h-16 w-[90%] max-w-[1632px] grid-cols-[1fr_auto] items-center gap-x-2 whitespace-nowrap md:h-[72px] md:w-[85%] min-[1200px]:grid-cols-[auto_auto_1fr] min-[1200px]:gap-x-[clamp(30px,2.1vw,40px)] min-[1200px]:group-data-[zh=true]/navbar:gap-x-[clamp(44px,3.6vw,64px)] xl:h-20">
        <Link className="justify-self-start" href={homeAnchor ?? home}>
          <Brand className="text-[15px] sm:text-[clamp(18px,1.4vw,24px)]" />
        </Link>
        <nav
          aria-label={c.menu}
          className={cn(
            'hidden items-center gap-x-2 text-[clamp(14px,1.06vw,17px)] leading-6 min-[1200px]:flex',
            language.startsWith('zh')
              ? '[--nav-pad:clamp(7px,1.25vw_-_8px,14px)]'
              : '[--nav-pad:clamp(6px,1.25vw_-_11px,12px)]',
            '-mx-[var(--nav-pad)] [&>:is(a,button)]:inline-flex [&>:is(a,button)]:h-9 [&>:is(a,button)]:items-center [&>:is(a,button)]:rounded-full [&>:is(a,button)]:px-[var(--nav-pad)] pointer-coarse:[&>:is(a,button)]:min-h-11',
            '[&>[aria-current]]:bg-[var(--nav-hover)]',
            '[&>:is(a,button)]:hover:bg-[var(--nav-hover)] *:focus-visible:bg-[var(--nav-hover)] *:data-[state=open]:bg-[var(--nav-hover)] motion-safe:*:transition-colors'
          )}>
          {links}
          <PopMenu
            current={secondary.some((link) => link.active)}
            className="gap-1 hover:opacity-100 data-[state=open]:[&>img]:rotate-180"
            title={
              <>
                {articles.more}
                <img
                  alt=""
                  src={imageUrl(moreImage)}
                  className={cn(icon, 'size-[1em] motion-safe:transition-transform')}
                />
              </>
            }>
            {secondary.map(renderMoreLink)}
          </PopMenu>
        </nav>
        <div className="flex min-w-max items-center justify-self-end text-[clamp(14px,1vw,16px)] leading-6 sm:gap-2 xl:gap-2.5">
          <a
            href={repo}
            target="_blank"
            rel="noopener noreferrer"
            className="mr-2 hidden min-h-11 items-center gap-1.5 font-normal tabular-nums hover:opacity-70 md:flex">
            <img src={imageUrl(githubImage)} alt="GitHub" className={cn(icon, 'size-[1.25em]')} />
            <span className="flex items-center gap-1 min-[1200px]:max-[1360px]:group-data-[zh=false]/navbar:hidden">
              {stars.toUpperCase()}
              <img alt="" src={imageUrl(arrowImage)} className={cn(icon, 'size-[.95em]')} />
            </span>
          </a>
          <PopMenu
            aria={c.lang}
            className="min-h-11 min-w-11 justify-center max-[360px]:text-xs max-[360px]:gap-0.5"
            title={
              <>
                <img alt="" src={imageUrl(globeImage)} className={cn(icon, 'size-[1.125em] max-sm:hidden')} />
                {articles.language}
                <img alt="" src={imageUrl(languageImage)} className={cn(icon, 'size-[.875em]')} />
              </>
            }>
            {['中文', 'English'].map((label, i) => (
              <Dropdown.Item
                key={label}
                onSelect={() => {
                  if (language.startsWith('zh') !== (i === 0)) toggle('lang')
                }}>
                {label}
              </Dropdown.Item>
            ))}
          </PopMenu>
          <button
            type="button"
            aria-pressed={dark}
            aria-label={c.theme}
            onClick={() => toggle('theme')}
            className="grid size-11 cursor-pointer place-items-center hover:opacity-70">
            {dark ? (
              <Sun className="size-[1.125em]" />
            ) : (
              <img alt="" src={imageUrl(moonImage)} className="size-[1.125em]" />
            )}
          </button>
          <Link
            href={download}
            className="hidden h-10 items-center gap-2 rounded-full bg-[var(--ink)] px-4 font-medium text-[var(--paper)] hover:opacity-80 pointer-coarse:min-h-11 sm:flex xl:h-11 xl:px-5">
            <img alt="" className={cn(icon, 'size-[1.125em]')} src={imageUrl(downloadImage)} />
            {c.download}
          </Link>
          <PopMenu
            aria={c.menu}
            className="-mr-2 size-11 justify-center min-[1200px]:hidden"
            title={<Menu size={21} />}>
            {links.map((link) => (
              <Dropdown.Item key={link.key} asChild>
                {link}
              </Dropdown.Item>
            ))}
            {secondary.map(renderMoreLink)}
            <Dropdown.Item asChild>
              <a href={repo}>GitHub</a>
            </Dropdown.Item>
            <Dropdown.Item asChild>
              <Link href={download}>{c.download}</Link>
            </Dropdown.Item>
            {sections && (
              <>
                <Dropdown.Separator className="my-1 h-px bg-[var(--edge)] py-0!" />
                {sections.map(({ href, label }) => (
                  <Dropdown.Item key={href} asChild>
                    <a href={href}>{label}</a>
                  </Dropdown.Item>
                ))}
              </>
            )}
          </PopMenu>
        </div>
      </div>
    </header>
  )
}
