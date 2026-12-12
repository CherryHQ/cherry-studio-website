import { useInView } from 'framer-motion'
import { ArrowUpRight, MessageCircle, QrCode, X } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import gitcodeIcon from '@/assets/images/icons/gitcode.svg'
import githubIcon from '@/assets/images/icons/github.svg'
import pIcon from '@/assets/images/icons/p.svg'
import tgIcon from '@/assets/images/icons/tg.svg'
import xIcon from '@/assets/images/icons/x.svg'
import { fetchChannelData, getRandomWechatQRCode } from '@/assets/js/data'
import { isEnglishSite } from '@/utils/urls'

const CherryMetalMark = lazy(() => import('@/components/website/CherryMetalMark'))

const DISCORD_URL = 'https://discord.gg/wez8HtpxqQ'
const xLink = { href: 'https://x.com/CherryStudioHQ', icon: xIcon, label: 'X' }
const socialLinks = [
  { href: 'https://github.com/CherryHQ/cherry-studio', icon: githubIcon, label: 'GitHub' },
  { href: 'https://gitcode.com/CherryHQ/cherry-studio', icon: gitcodeIcon, label: 'GitCode' },
  { href: 'https://t.me/CherryStudioAI', icon: tgIcon, label: 'Telegram' },
  { href: 'https://www.producthunt.com/products/cherry-studio', icon: pIcon, label: 'Product Hunt' },
  xLink
]
const linkStyle =
  'inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-black/[0.12] px-4 text-sm font-medium text-white ring-1 ring-white/20 backdrop-blur-md transition-colors ring-inset hover:bg-white/[0.12] hover:ring-white/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white light:text-[#582e3d] light:bg-white/55 light:ring-[#aa727f]/35 light:hover:bg-white/85 light:focus-visible:outline-primary'

export default function CommunitySection() {
  const { t, i18n } = useTranslation()
  const isEn = isEnglishSite(i18n.resolvedLanguage || i18n.language)
  const [channels, setChannels] = useState({ qq: '', wechat: '' })
  const markRef = useRef<HTMLDivElement>(null)
  const showMark = useInView(markRef, { once: true, margin: '200px 0px' })
  const qrDialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (isEn) return

    let active = true
    void fetchChannelData().then((result) => {
      if (active && result) {
        setChannels({ qq: result.data.qq_group_link, wechat: getRandomWechatQRCode(result) })
      }
    })
    return () => {
      active = false
    }
  }, [isEn])

  return (
    <section id="Community" aria-labelledby="home-community-heading" className="home-section relative isolate">
      <div className="home-container">
        <div
          ref={markRef}
          aria-hidden="true"
          className="pointer-events-none relative z-10 mx-auto -mb-11 size-[152px] sm:-mb-14 sm:size-[190px]">
          {showMark && (
            <Suspense fallback={null}>
              <CherryMetalMark size="100%" />
            </Suspense>
          )}
        </div>
        <div className="home-community-card relative isolate flex min-h-[290px] flex-col items-center justify-center overflow-hidden rounded-[28px] bg-[radial-gradient(ellipse_at_50%_-40%,#9c555f_0%,transparent_74%),linear-gradient(115deg,#402329_0%,#64363e_55%,#40272f_100%)] ring-1 ring-inset ring-white/[0.13] px-6 pt-14 pb-12 text-center sm:px-12 sm:pt-[68px]">
          <div className="mx-auto max-w-3xl text-white light:text-foreground">
            <h2 id="home-community-heading" className="home-heading text-balance">
              {t('home_page.copy.community.title')}
            </h2>
            <p className="mt-3 text-pretty text-[17px] font-light leading-[1.65] text-white/90 light:text-[#694c57]">
              {t('home_page.copy.community.subtitle')}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            {socialLinks.map(({ label, href, icon }) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer" className={linkStyle}>
                <img
                  src={icon}
                  alt=""
                  className="size-4 shrink-0 brightness-0 invert light:invert-0 light:opacity-75"
                />
                {label}
              </a>
            ))}
            {isEn && (
              <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className={linkStyle}>
                <MessageCircle aria-hidden="true" className="size-4 shrink-0" />
                Discord <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </a>
            )}
            {!isEn && channels.qq && (
              <a href={channels.qq} target="_blank" rel="noopener noreferrer" className={linkStyle}>
                <MessageCircle aria-hidden="true" className="size-4 shrink-0" />
                {t('community.qq_group')}
              </a>
            )}
            {!isEn && channels.wechat && (
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={() => qrDialog.current?.showModal()}
                className={linkStyle}>
                <QrCode aria-hidden="true" className="size-4 shrink-0" />
                {t('community.wechat_scan_prompt')}
              </button>
            )}
          </div>
        </div>
      </div>

      {!isEn && channels.wechat && (
        <dialog
          ref={qrDialog}
          aria-labelledby="home-community-qr"
          className="fixed inset-0 m-auto w-[calc(100%-3rem)] max-w-xs rounded-lg border border-border bg-card p-0 text-foreground backdrop:bg-black/60"
          onClick={(event) => {
            if (event.target === event.currentTarget) qrDialog.current?.close()
          }}>
          <div className="p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 id="home-community-qr" className="text-base font-semibold">
                {t('community.wechat_scan_prompt')}
              </h3>
              <button
                type="button"
                aria-label={t('community.close_qr')}
                onClick={() => qrDialog.current?.close()}
                className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-md hover:bg-accent focus-visible:outline-2 focus-visible:outline-primary">
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>
            <img
              src={channels.wechat}
              alt={t('community.wechat_qr_alt')}
              className="mx-auto block aspect-square w-full rounded-md bg-white object-contain"
            />
          </div>
        </dialog>
      )}
    </section>
  )
}
