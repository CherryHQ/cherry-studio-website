import type { ReactNode } from 'react'

interface SiteFooterBarProps {
  language: string
  labels: { terms: string; privacy: string }
  children: ReactNode
  hrefFor: (href: string) => string
}

export function SiteFooterBar({ language, labels, children, hrefFor }: SiteFooterBarProps) {
  const chinese = language.startsWith('zh')

  return (
    <div className="px-5 text-sm leading-6 text-zinc-600 antialiased [font-family:Poppins,var(--site-font-zh),system-ui,sans-serif] sm:px-8 dark:text-[#a3a4ae] [&_a:hover]:text-black dark:[&_a:hover]:text-white">
      <div className="mx-auto flex max-w-[1080px] flex-col items-center justify-between gap-5 border-t border-black/10 py-7 sm:py-10 xl:flex-row dark:border-white/10">
        <div className="flex flex-col items-center gap-x-4 gap-y-1 sm:flex-row">
          <span>© Cherry Studio</span>
          {chinese && (
            <>
              <a href="https://beian.miit.gov.cn/">沪ICP备2021031071号-4</a>
              <a href="https://www.beian.gov.cn/portal/registerSystemInfo?recordcode=31011402021679">
                沪公网安备31011402021679号
              </a>
            </>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-3">
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2">
            <a href={hrefFor('/legal/cherrystudio/terms')}>{labels.terms}</a>
            <a href={hrefFor('/legal/cherrystudio/privacy')}>{labels.privacy}</a>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
