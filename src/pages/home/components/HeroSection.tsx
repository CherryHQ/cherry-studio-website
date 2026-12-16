import * as Popover from '@radix-ui/react-popover'
import { Laptop, Monitor, Smartphone } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { fetchNotice, type NoticeResponse } from '@/assets/js/notice'
import { heroIntro, heroTitle } from '@/components/website/productTypography'
import { detectPlatform, isMobileDevice } from '@/utils/systemDetection'
import HeroParticles from './HeroParticles'
import HeroShowcase from './HeroShowcase'
import HomeDownloadButton from './HomeDownloadButton'
import { useHomeDesign } from './useHomeDesign'

const platforms = [
  { label: 'macOS', detail: 'Apple Silicon · Intel', href: '/download?platform=macos', icon: Laptop },
  { label: 'Windows', detail: 'x64 · ARM64', href: '/download?platform=windows', icon: Monitor },
  { label: 'Linux', detail: 'AppImage · deb', href: '/download?platform=linux', icon: Monitor },
  { label: 'iOS', detail: 'App Store', href: '/download?platform=mobile', icon: Smartphone },
  { label: 'Android', detail: 'APK · Play', href: '/mobile', icon: Smartphone }
]

export default function HeroSection() {
  const { i18n } = useTranslation()
  const [notice, setNotice] = useState<NoticeResponse['data'] | null>(null)
  const isMobile = isMobileDevice()
  const desktopPlatform = detectPlatform()
  const {
    art,
    copy: { hero }
  } = useHomeDesign()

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
    <section id="hero" className="home-hero relative isolate overflow-hidden pt-[clamp(3rem,5.5vw,5.5rem)] text-center">
      <HeroParticles />
      <div className="relative z-[4] px-4 sm:px-8">
        <h1 className={`home-hero-title flex flex-wrap justify-center gap-x-[.24em] dark:text-white ${heroTitle}`}>
          <span>{hero.title} </span>
          <span>{hero.accent}</span>
          <span className="sr-only"> — Cherry Studio</span>
        </h1>
        {notice?.status && notice.notice && (
          <p className="mt-2" style={{ color: notice.text_color, fontSize: notice.text_size }}>
            {notice.notice}
          </p>
        )}
        <p
          className={`home-hero-reveal [--home-reveal-delay:0.4s] mx-auto mt-4 max-w-[40rem] text-balance ${heroIntro} text-[#b5b5bd] light:text-muted-foreground zh:min-[375px]:whitespace-pre-line md:whitespace-pre-line`}>
          {hero.intro}
        </p>
        <div className="home-hero-reveal [--home-reveal-delay:0.55s] mt-6 flex flex-wrap items-center justify-center gap-2 min-[360px]:gap-3 sm:gap-5">
          <HomeDownloadButton
            className="zh:sm:px-8"
            to={isMobile ? '/mobile' : desktopPlatform ? `/download?platform=${desktopPlatform}` : '/download'}>
            <span className="sm:hidden">{i18n.t('nav.download')}</span>
            <span className="hidden sm:inline">{isMobile ? i18n.t('nav.download') : hero.download}</span>
          </HomeDownloadButton>
          <Popover.Root>
            <Popover.Trigger className="inline-flex h-12 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[.02] px-2.5 text-sm font-medium whitespace-nowrap transition-colors hover:bg-white/10 data-[state=open]:bg-white/10 min-[360px]:px-4 sm:h-[54px] sm:gap-2.5 sm:px-6 sm:text-[15px] light:border-black/15 light:bg-black/[.02] light:hover:bg-accent">
              <img src={art.morePlatforms} alt="" className="size-5 light:invert sm:size-[26px]" />
              {hero.more}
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
        <p className="home-hero-reveal [--home-reveal-delay:0.65s] mt-3 text-[13px] leading-5 text-muted-foreground">
          {hero.support}
        </p>
      </div>
      <HeroShowcase key={i18n.language} />
    </section>
  )
}
