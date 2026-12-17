import { useEffect, useRef, useState } from 'react'

import discordColorIcon from '@/assets/images/icons/discord-color.svg'
import gitcodeIcon from '@/assets/images/icons/gitcode.svg'
import gitcodeColorIcon from '@/assets/images/icons/gitcode-color.svg'
import githubIcon from '@/assets/images/icons/github.svg'
import githubColorIcon from '@/assets/images/icons/github-color.svg'
import instagramColorIcon from '@/assets/images/icons/instagram-color.svg'
import linkedinColorIcon from '@/assets/images/icons/linkedin-color.svg'
import pIcon from '@/assets/images/icons/p.svg'
import pColorIcon from '@/assets/images/icons/p-color.svg'
import tgIcon from '@/assets/images/icons/tg.svg'
import tgColorIcon from '@/assets/images/icons/tg-color.svg'
import xIcon from '@/assets/images/icons/x.svg'
import xColorIcon from '@/assets/images/icons/x-color.svg'
import { copyRSSLink } from '@/utils'

interface SocialLink {
  href: string
  icon: string
  alt: string
  colorDarkInvert?: boolean
}

export const discordLink = { href: 'https://discord.gg/wez8HtpxqQ', icon: discordColorIcon, alt: 'Discord' }
export const enSocialLinks: SocialLink[] = [
  discordLink,
  { href: 'https://www.instagram.com/cherrystudio_official/', icon: instagramColorIcon, alt: 'Instagram' },
  { href: 'https://www.linkedin.com/company/cherryhq/', icon: linkedinColorIcon, alt: 'LinkedIn' },
  { href: 'https://x.com/CherryStudioHQ', icon: xColorIcon, alt: 'X', colorDarkInvert: true }
]

export const socialLinks = [
  { href: 'https://x.com/CherryStudioHQ', icon: xIcon, colorIcon: xColorIcon, alt: 'X', colorDarkInvert: true },
  { href: 'https://t.me/CherryStudioAI', icon: tgIcon, colorIcon: tgColorIcon, alt: 'Telegram' },
  {
    href: 'https://github.com/CherryHQ/cherry-studio',
    icon: githubIcon,
    colorIcon: githubColorIcon,
    alt: 'GitHub',
    colorDarkInvert: true
  },
  {
    href: 'https://gitcode.com/CherryHQ/cherry-studio',
    icon: gitcodeIcon,
    colorIcon: gitcodeColorIcon,
    alt: 'GitCode'
  },
  {
    href: 'https://www.producthunt.com/products/cherry-studio',
    icon: pIcon,
    colorIcon: pColorIcon,
    alt: 'Product Hunt'
  }
]

export function getFriendlyLinks(isZhCN: boolean) {
  return [
    { href: 'https://www.newapi.ai/zh', label: 'New API' },
    { href: 'https://poe.com/', label: 'Poe' },
    { href: 'https://suanleme.cn', label: isZhCN ? '算了么' : 'suanleme.cn' },
    { href: 'https://gongke.net/', label: isZhCN ? '攻壳智能体' : 'gongke.net' },
    { href: 'https://lizhi.shop/', label: isZhCN ? '数码荔枝正版软件' : 'DIGITALYCHEE' }
  ]
}

export function useFooterRSS() {
  const [rssCopied, setRssCopied] = useState(false)
  const rssCopiedTimerRef = useRef<number | null>(null)

  const handleCopyRSS = () => {
    copyRSSLink()

    setRssCopied(true)

    if (rssCopiedTimerRef.current) {
      window.clearTimeout(rssCopiedTimerRef.current)
    }

    rssCopiedTimerRef.current = window.setTimeout(() => {
      setRssCopied(false)
      rssCopiedTimerRef.current = null
    }, 1600)
  }

  useEffect(() => {
    return () => {
      if (rssCopiedTimerRef.current) {
        window.clearTimeout(rssCopiedTimerRef.current)
      }
    }
  }, [])

  return { rssCopied, handleCopyRSS }
}
