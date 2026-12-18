import * as Dialog from '@radix-ui/react-dialog'
import { useInView } from 'framer-motion'
import { ArrowUpRight, Pause, Play, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import github from '@/assets/images/home-agents/paper/social-github.svg'
import { fetchChannelData, getRandomWechatQRCode } from '@/assets/js/data'
import ContributorAvatar from '@/components/website/ContributorAvatar'
import { discordLink } from '@/components/website/footerLinks'
import Marquee from '@/components/website/Marquee'
import { communitySources, platformNames } from '@/content/testimonialSources'
import { type Testimonial, testimonials } from '@/content/testimonials'
import { useContributors } from '@/hooks/useContributors'
import { cn } from '@/lib/utils'
import { PaperSocialLinks } from '../../../shared/PaperFooterLinks'
import { repo } from './Navigation'
import { pill, primary, secondary } from './ProductLayout'
import { heading, label, productContent } from './ProductSections'

export function CommunityGroups() {
  const { t, i18n } = useTranslation()
  return (
    <section
      id="Community"
      aria-labelledby="community-heading"
      className="flex scroll-mt-20 flex-col items-center gap-5 py-[clamp(32px,3.13vw,60px)] text-center sm:gap-6">
      <CommunityHeading
        id="community-heading"
        tag="COMMUNITY"
        title={t('community.title')}
        intro={t('community.subtitle')}
      />
      {i18n.language.startsWith('zh') ? <ChineseCommunity /> : <DiscordCommunity />}
    </section>
  )
}

function DiscordCommunity() {
  const { t } = useTranslation()
  return (
    <>
      <div className="mt-1 grid justify-items-center gap-3 sm:mt-2 sm:gap-4">
        <a
          href={discordLink.href}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(pill, primary, 'h-[clamp(48px,3vw,56px)] gap-2.5 px-7 text-[clamp(15px,1vw,18px)]')}>
          <img
            src={discordLink.icon}
            alt=""
            className="size-[1.25em] brightness-0 invert group-data-[dark=true]/site:invert-0"
          />
          {t('community.join_discord')}
        </a>
        <p className="text-balance text-sm leading-6 text-[var(--sub)]">{t('community.discord_prompt')}</p>
      </div>
      <PaperSocialLinks group="en" />
    </>
  )
}

function ChineseCommunity() {
  const { t } = useTranslation()
  const [groups, setGroups] = useState<{ wechat: string; qq: string }>()
  useEffect(() => {
    let active = true
    void fetchChannelData().then((channels) => {
      if (active && channels) setGroups({ wechat: getRandomWechatQRCode(channels), qq: channels.data.qq_group_link })
    })
    return () => {
      active = false
    }
  }, [])

  return (
    <>
      <div className="mt-1 sm:mt-2">
        <PaperSocialLinks group="zh" />
      </div>
      {groups?.wechat && (
        <Dialog.Root>
          <div className="grid justify-items-center gap-2">
            <Dialog.Trigger
              aria-label={t('community.qr_click_to_enlarge')}
              className={cn(
                'relative size-[clamp(200px,16vw,248px)] cursor-zoom-in rounded-[20px] bg-white p-3 sm:p-3.5',
                'before:pointer-events-none before:absolute before:top-0 before:left-0 before:size-[200%] before:origin-top-left before:scale-50 before:rounded-[40px] before:border before:border-black/15'
              )}>
              <img
                src={groups.wechat}
                alt={t('community.wechat_qr_alt')}
                loading="lazy"
                onError={() => setGroups({ ...groups, wechat: '' })}
                className="size-full object-contain"
              />
            </Dialog.Trigger>
            <p className="text-sm leading-6 text-[var(--sub)]">{t('community.wechat_scan_prompt')}</p>
          </div>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm" />
            <Dialog.Content
              aria-describedby={undefined}
              className="fixed top-1/2 left-1/2 z-[61] w-[min(88vw,78dvh,420px)] -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-white p-5">
              <Dialog.Title className="sr-only">{t('community.wechat_scan_prompt')}</Dialog.Title>
              <img
                src={groups.wechat}
                alt={t('community.wechat_qr_alt')}
                className="aspect-square w-full object-contain"
              />
              <Dialog.Close
                aria-label={t('community.close_qr')}
                className="absolute -top-3 -right-3 grid size-11 cursor-pointer place-items-center rounded-full border-[0.5px] border-black/10 bg-white text-zinc-900 hover:bg-zinc-100">
                <X aria-hidden="true" size={18} />
              </Dialog.Close>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      )}
      {groups?.qq ? (
        <a
          href={groups.qq}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(pill, secondary, 'h-11 gap-1.5 px-6 text-sm sm:h-12 sm:px-7 sm:text-[15px]')}>
          {t('community.qq_group')}
          <ArrowUpRight aria-hidden="true" size={17} />
        </a>
      ) : (
        !groups?.wechat && (
          <a href="mailto:support@cherry-ai.com" className={cn(pill, secondary, 'h-12 px-7')}>
            {t('community.contact_us')}
          </a>
        )
      )}
    </>
  )
}

const panel =
  'border border-[#eff0f3] bg-[var(--panel)] group-data-[dark=true]/site:border-[var(--edge)] transition-colors hover:bg-[var(--tint)] focus-visible:outline-2 focus-visible:-outline-offset-2'
const sourceButton =
  'inline-flex h-[clamp(36px,2.2vw,42px)] items-center justify-center rounded-full border border-[var(--edge)] text-[var(--sub)] transition-colors hover:bg-[var(--tint)] hover:text-[var(--ink)]'
const rows = [testimonials.filter((_, i) => i % 2 === 1), testimonials.filter((_, i) => i % 2 === 0)]

function CommunityHeading({ id, tag, title, intro }: { id?: string; tag: string; title: string; intro: string }) {
  return (
    <div className="space-y-[clamp(10px,.78vw,15px)] text-center text-balance">
      <p className={label}>{tag}</p>
      <h2 id={id} className={cn(heading, 'text-[clamp(28px,2.4vw,46px)] leading-[1.26]')}>
        {title}
      </h2>
      <p className="text-[clamp(15px,1vw,19px)] leading-[1.74] text-[var(--sub)]">{intro}</p>
    </div>
  )
}

function ReviewCard({ review, hidden }: { review: Testimonial; hidden: boolean }) {
  const { t, i18n } = useTranslation()
  const { handle, name, avatar, platform, content, url } = review
  const source = platformNames[platform]

  return (
    <li className="flex w-[min(84vw,440px)] shrink-0">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer nofollow"
        tabIndex={hidden ? -1 : undefined}
        className={cn(
          panel,
          'flex w-full flex-col justify-between gap-5 rounded-[clamp(18px,1.25vw,24px)] p-5 sm:min-h-[226px] sm:px-[26px] sm:py-[23px]'
        )}>
        <blockquote className="text-pretty text-[14px] leading-[1.65] text-[var(--ink)]/85 sm:text-base zh:sm:text-[17px]">
          “{content[i18n.language.startsWith('zh') ? 'zh' : 'en']}”
        </blockquote>
        <div className="flex items-center gap-2.5 sm:gap-3">
          {avatar?.startsWith('/') ? (
            <img
              src={avatar}
              alt=""
              loading="lazy"
              className="size-10 shrink-0 rounded-full object-cover sm:size-[46px]"
            />
          ) : (
            <span
              aria-hidden="true"
              className={cn(
                'grid size-10 shrink-0 place-items-center rounded-full text-lg font-medium sm:size-[46px]',
                platform === 'medium'
                  ? 'bg-[#fbeadd] text-[#904b2c]'
                  : review.id % 2 === 0
                    ? 'bg-[#f1e9ff] text-[#693e9b]'
                    : 'bg-[#e0f1ee] text-[#286c62]'
              )}>
              {name[0]}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium sm:text-base">{name}</p>
            <p className="text-xs text-[var(--sub)] sm:text-sm">{handle ?? source}</p>
          </div>
          <span className="inline-flex items-center gap-1 text-[13px] text-[var(--sub)]">
            <span className="sr-only">{t('testimonials.view_on', { platform: source })}</span>
            {handle && (
              <span aria-hidden="true" className="hidden sm:inline">
                {source}
              </span>
            )}
            <ArrowUpRight aria-hidden="true" size={17} />
          </span>
        </div>
      </a>
    </li>
  )
}

export function Testimonials() {
  const { t, i18n } = useTranslation()
  const [paused, setPaused] = useState(false)
  const track = useRef<HTMLDivElement>(null)
  const visible = useInView(track, { margin: '150px 0px' })
  const Control = paused ? Play : Pause

  return (
    <section id="testimonials" className="scroll-mt-20 pt-[clamp(36px,4.69vw,90px)] pb-[clamp(36px,3.6vw,69px)]">
      <div className={productContent}>
        <CommunityHeading tag="TESTIMONIALS" title={t('testimonials.title')} intro={t('testimonials.subtitle')} />
        <div className="mt-[clamp(20px,1.46vw,28px)] flex flex-wrap items-center justify-center gap-2 sm:gap-3.5">
          <nav aria-label={t('testimonials.source_hint')} className="contents">
            {communitySources(i18n.language.startsWith('en')).map(({ label, icon, url }) => (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                aria-label={label}
                className={cn(sourceButton, 'gap-1.5 px-2.5 text-[clamp(13px,.78vw,15px)] sm:px-4')}>
                <img
                  src={label === 'GitHub' ? github : icon}
                  alt=""
                  className={cn(
                    'size-6 brightness-0 opacity-70 group-data-[dark=true]/site:invert',
                    label === 'GitHub' && 'size-[18px]'
                  )}
                />
                <span className="hidden sm:inline">{label}</span>
              </a>
            ))}
          </nav>
          <button
            type="button"
            aria-label={t(paused ? 'testimonials.resume' : 'testimonials.pause')}
            onClick={() => setPaused(!paused)}
            className={cn(sourceButton, 'aspect-square cursor-pointer motion-reduce:hidden')}>
            <Control aria-hidden="true" size={16} />
          </button>
        </div>
      </div>
      <div
        ref={track}
        className="mx-auto mt-[clamp(28px,2.92vw,56px)] grid max-w-[1920px] gap-4 motion-safe:[mask-image:linear-gradient(90deg,transparent,black_5%,black_95%,transparent)] sm:gap-5 sm:motion-safe:[mask-image:linear-gradient(90deg,transparent,black_15%,black_85%,transparent)] has-[:focus-visible]:[mask-image:none]">
        {rows.map((items, i) => (
          <Marquee key={i} seconds={46} reverse={i === 1} delaySeconds={i ? -11 : -8} paused={paused || !visible}>
            {(hidden) => (
              <ul className="flex shrink-0 gap-4 pr-4 sm:gap-5 sm:pr-5">
                {items.map((review) => (
                  <ReviewCard key={review.id} review={review} hidden={hidden} />
                ))}
              </ul>
            )}
          </Marquee>
        ))}
      </div>
    </section>
  )
}

export function Contributors() {
  const contributors = useContributors()
  const { t } = useTranslation()
  return (
    <section
      id="contributors"
      className="scroll-mt-20 pt-[clamp(36px,4.69vw,90px)] pb-[clamp(32px,3.13vw,60px)] text-center">
      <CommunityHeading
        tag="OPEN SOURCE"
        title={t('contributors.project_contributors')}
        intro={t('contributors.project_contributors_subtitle')}
      />
      <ul className="mt-[clamp(28px,2.86vw,55px)] grid grid-cols-2 gap-3 min-[540px]:grid-cols-3 min-[1120px]:grid-cols-7 lg:gap-x-[1.35%] lg:gap-y-5 lg:[mask-image:linear-gradient(black_calc(100%-26px),transparent)] lg:focus-within:[mask-image:none]">
        {contributors.map(({ login, avatar, contributions, url }) => (
          <li
            className="min-w-0 max-[540px]:last:odd:col-span-2 max-[540px]:last:odd:mx-auto max-[540px]:last:odd:w-[calc(50%-6px)]"
            key={login}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                panel,
                'flex h-full min-h-[clamp(135px,8.44vw,162px)] flex-col items-center justify-center rounded-[clamp(16px,1.1vw,21px)] px-1 py-3'
              )}>
              <ContributorAvatar login={login} src={avatar} className="mb-[11px] size-[clamp(46px,3.02vw,58px)]" />
              <span className="max-w-full wrap-anywhere text-[clamp(12px,.84vw,16px)] font-medium leading-[1.56]">
                {login}
              </span>
              <span className="mt-0.5 text-[clamp(12px,.73vw,14px)] leading-[1.57] text-[var(--sub)]">
                {t('home_page.design.commits', { count: contributions })}
              </span>
            </a>
          </li>
        ))}
      </ul>
      <a
        href={`${repo}/graphs/contributors`}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          pill,
          secondary,
          'mt-[clamp(26px,2.19vw,42px)] h-[clamp(46px,2.92vw,56px)] gap-2.5 px-7 text-[clamp(14px,.94vw,18px)]'
        )}>
        <img src={github} alt="" className="size-[1.1em] group-data-[dark=true]/site:invert" />
        {t('contributors.view_all_on_github')}
        <ArrowUpRight aria-hidden="true" className="size-[1.1em]" />
      </a>
    </section>
  )
}
