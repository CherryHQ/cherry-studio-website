import * as Popover from '@radix-ui/react-popover'
import { ChevronDown, Download, Laptop, Monitor, Smartphone } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { fetchNotice, type NoticeResponse } from '@/assets/js/notice'
import { detectMobilePlatform, detectPlatform, isMobileDevice } from '@/utils/systemDetection'
import HeroParticles from './HeroParticles'
import HeroShowcase from './HeroShowcase'

const platforms = [
  { label: 'macOS', detail: 'Apple Silicon · Intel', href: '/download?platform=macos', icon: Laptop },
  { label: 'Windows', detail: 'x64 · ARM64', href: '/download?platform=windows', icon: Monitor },
  { label: 'Linux', detail: 'AppImage · deb', href: '/download?platform=linux', icon: Monitor },
  { label: 'iOS', detail: 'App Store', href: '/download?platform=mobile', icon: Smartphone },
  { label: 'Android', detail: 'APK · Play', href: '/mobile', icon: Smartphone }
]
const osNames = { macos: 'macOS', windows: 'Windows', linux: 'Linux', android: 'Android', ios: 'iOS' }

export default function HeroSection() {
  const { t, i18n } = useTranslation()
  const [notice, setNotice] = useState<NoticeResponse['data'] | null>(null)
  const isMobile = isMobileDevice()
  const desktopPlatform = detectPlatform()
  const platform = desktopPlatform ?? detectMobilePlatform()

  useEffect(() => {
    let active = true
    void fetchNotice().then((result) => {
      if (active) setNotice(result)
    })
    return () => {
      active = false
    }
  }, [i18n.language])

  return (
    <section
      id="hero"
      className="home-hero relative isolate overflow-hidden pt-[160px] text-center text-white light:text-foreground">
      <HeroParticles />
      <div className="home-container relative z-[2] flex min-w-0 flex-col items-center">
        <h1 className="home-hero-title pb-[0.08em] [font-family:var(--home-display)] text-[clamp(44px,6.4vw,76px)] font-semibold leading-[1.08] tracking-[-0.035em]">
          <span>{t('home_page.design.hero_title')}</span>{' '}
          <span className="home-hero-accent inline-block">{t('home_page.design.hero_accent')}</span>
          <span className="sr-only"> — Cherry Studio</span>
        </h1>
        {notice?.status && notice.notice && (
          <p className="mt-2" style={{ color: notice.text_color, fontSize: notice.text_size }}>
            {notice.notice}
          </p>
        )}
        <p className="home-hero-reveal mt-[22px] max-w-[600px] [--home-reveal-delay:0.4s] text-balance text-[clamp(16px,1.5vw,19px)] font-normal leading-[1.65] text-muted-foreground">
          {t('home_page.design.hero_intro')}
        </p>
        <div className="home-hero-reveal relative z-10 mt-10 flex [--home-reveal-delay:0.55s] max-w-full flex-col items-center gap-[18px]">
          <Link
            to={isMobile ? '/mobile' : desktopPlatform ? `/download?platform=${desktopPlatform}` : '/download'}
            className="home-primary-action inline-flex h-14 max-w-full items-center justify-center gap-2.5 rounded-full bg-hero-action px-[34px] text-[17px] font-medium whitespace-nowrap text-white max-[360px]:px-5">
            <Download className="size-5 shrink-0" aria-hidden="true" />
            {platform
              ? t('home_page.design.hero_download_os', { platform: osNames[platform] })
              : t('home_page.design.download_desktop')}
          </Link>
          <Popover.Root>
            <Popover.Trigger className="group inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-3.5 text-sm text-muted-foreground transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff9ca4] data-[state=open]:bg-white/[0.06] data-[state=open]:text-white light:hover:bg-accent light:hover:text-foreground light:data-[state=open]:bg-accent light:data-[state=open]:text-foreground">
              <Smartphone aria-hidden="true" className="size-3.5" />
              {t('home_page.design.more_platforms')}
              <ChevronDown
                aria-hidden="true"
                className="size-3 transition-transform group-data-[state=open]:rotate-180 motion-reduce:transition-none"
              />
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                sideOffset={8}
                collisionPadding={16}
                className="z-[70] min-w-60 rounded-[14px] border border-[#2e2e2e] bg-[#1c1c1c]/95 light:bg-popover light:text-popover-foreground light:border-border p-1.5 text-left font-sans text-sm text-[#c9c9c9] shadow-2xl backdrop-blur-xl focus:outline-none">
                {platforms.map(({ label, detail, href, icon: Icon }) => (
                  <Popover.Close key={label} asChild>
                    <Link
                      to={href}
                      className="flex items-center gap-3 rounded-[9px] px-3 py-2.5 hover:bg-white/[0.06] hover:text-white focus-visible:bg-white/[0.06] focus-visible:text-white light:hover:bg-accent light:hover:text-foreground light:focus-visible:bg-accent light:focus-visible:text-foreground">
                      <Icon aria-hidden="true" className="size-4" />
                      {label}
                      <span className="ml-auto text-xs text-neutral-400 light:text-muted-foreground">{detail}</span>
                    </Link>
                  </Popover.Close>
                ))}
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        </div>
        <HeroShowcase />
      </div>
    </section>
  )
}
