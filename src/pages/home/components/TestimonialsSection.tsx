import { ArrowUpRight } from 'lucide-react'
import { type FC, type ReactNode, useState } from 'react'
import { useTranslation } from 'react-i18next'

import Marquee from '@/components/website/Marquee'
import { communitySources, platformNames } from '@/content/testimonialSources'
import { type TestimonialPlatform, testimonials } from '@/content/testimonials'
import { SectionHeading } from './SectionHeading'
import { useFeatureReveals } from './useFeatureReveals'

type SourcePlatform = TestimonialPlatform

const platformIcons: Record<SourcePlatform, ReactNode> = {
  producthunt: (
    <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2zm-1.5 5v10h2v-3h2a3 3 0 000-6h-4zm2 2h2a1 1 0 110 2h-2V9z" />
    </svg>
  ),
  medium: (
    <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M13.54 12a6.8 6.8 0 01-6.77 6.82A6.8 6.8 0 010 12a6.8 6.8 0 016.77-6.82A6.8 6.8 0 0113.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z" />
    </svg>
  ),
  alternativeto: (
    <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 2a10 10 0 110 20 10 10 0 010-20zm-1.9 4.6L6 17.4h2.2l.9-2.5h4.1l.9 2.5H16L11.9 6.6h-1.8zm.9 2.9l1.4 3.9H9.6l1.4-3.9z" />
    </svg>
  )
}

function Avatar({ name, src }: { name: string; src?: string }) {
  const [failedSrc, setFailedSrc] = useState<string>()
  if (src && src !== failedSrc) {
    return (
      <img
        src={src}
        alt=""
        loading="lazy"
        onError={() => setFailedSrc(src)}
        className="size-11 shrink-0 rounded-full object-cover ring-1 ring-white/10"
      />
    )
  }
  return (
    <span
      aria-hidden="true"
      className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#302427] text-sm font-medium text-[#f5bcc2] light:bg-[#f7e6e5] light:text-[#8a3b4c] ring-1 ring-inset ring-white/[0.07]">
      {name.slice(0, 1).toUpperCase()}
    </span>
  )
}

const TestimonialsSection: FC = () => {
  const section = useFeatureReveals()
  const { t, i18n } = useTranslation()
  const isEn = i18n.language.startsWith('en')

  const card = (item: (typeof testimonials)[number], hidden: boolean) => (
    <li key={item.id} className="w-[min(392px,86vw)] shrink-0 pr-4">
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer nofollow"
        tabIndex={hidden ? -1 : undefined}
        aria-label={
          hidden ? undefined : `${item.name} · ${t('testimonials.view_on', { platform: platformNames[item.platform] })}`
        }
        className="border border-white/5 bg-[#101114] light:bg-card light:border-border group/card flex h-[210px] flex-col rounded-2xl p-5 transition-[border-color] duration-300 ease-settle hover:border-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
        <blockquote className="line-clamp-4 text-sm leading-[1.6] text-pretty text-foreground/90 zh:leading-[1.75]">
          “{isEn ? item.content.en : item.content.zh}”
        </blockquote>
        <div className="mt-auto flex items-center gap-3 border-t border-border pt-3">
          <Avatar name={item.handle?.replace('@', '') ?? item.name} src={item.avatar} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground/90">{item.name}</p>
            {item.handle && <p className="truncate text-xs leading-5 text-muted-foreground">{item.handle}</p>}
          </div>
          <span className="inline-flex items-center gap-1 text-muted-foreground transition-colors group-hover/card:text-foreground">
            {platformIcons[item.platform]}
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </span>
        </div>
      </a>
    </li>
  )

  return (
    <section ref={section} className="overflow-hidden py-12 lg:py-20" aria-labelledby="home-testimonials">
      <div className="home-container text-center">
        <SectionHeading id="home-testimonials" title={t('testimonials.title')} intro={t('testimonials.subtitle')} />
        <ul className="mt-6 flex flex-wrap justify-center gap-3" aria-label={t('testimonials.source_hint')}>
          {communitySources(isEn).map(({ label, icon, url }) => (
            <li key={label}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="inline-flex h-[38px] items-center gap-0.5 rounded-full border border-white/10 px-2.5 text-[13.5px] font-light text-[#a1a1a1] hover:text-white light:bg-card light:border-border light:text-muted-foreground light:hover:text-foreground light:focus-visible:outline-primary focus-visible:outline-2 focus-visible:outline-white">
                <span className="grid size-8 place-items-center">
                  <img src={icon} alt="" className="light:brightness-0 light:opacity-65" />
                </span>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-9 grid gap-4">
        {[0, 1].map((row) => (
          <Marquee key={row} seconds={46} reverse={row === 1} pauseOnHover>
            {(hidden) => (
              <ul aria-hidden={hidden || undefined} className="flex shrink-0">
                {testimonials.filter((_, index) => index % 2 === row).map((item) => card(item, hidden))}
              </ul>
            )}
          </Marquee>
        ))}
      </div>
    </section>
  )
}

export default TestimonialsSection
