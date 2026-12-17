import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import FooterBar from '@/components/website/FooterBar'
import { getEnterprisePortalUrl, trackEnterpriseNavigation } from '@/utils/analytics'
import { isMobileDevice } from '@/utils/systemDetection'
import { getDocsUrl } from '@/utils/urls'
import HomeDownloadButton from './HomeDownloadButton'
import { useHomeDesign } from './useHomeDesign'

const repo = 'https://github.com/CherryHQ/cherry-studio'

export default function HomeFooter({ orchard }: { orchard?: string }) {
  const { t, i18n } = useTranslation()
  const {
    art,
    zh,
    copy: { footer: f, faq }
  } = useHomeDesign()
  const docs = getDocsUrl(i18n.language)
  const enterprise = getEnterprisePortalUrl(i18n.language)
  const mobile = isMobileDevice()
  const groups: { title: string; links: [string, string][] }[] = [
    {
      title: f.product,
      links: [
        [t('nav.desktop'), '/'],
        [t('nav.mobile'), '/mobile'],
        [f.subscription, '/subscription'],
        [t('nav.enterprise'), enterprise]
      ]
    },
    {
      title: f.resources,
      links: [
        [f.docs, docs],
        [t('nav.theme'), '/theme'],
        [f.articles, '/resources/articles/'],
        [zh ? faq.title : 'FAQ', '#faq']
      ]
    },
    {
      title: f.community,
      links: [
        ['GitHub', repo],
        zh ? ['GitCode', 'https://gitcode.com/CherryHQ/cherry-studio'] : ['Discord', 'https://discord.gg/wez8HtpxqQ'],
        [f.report, `${repo}/issues/new/choose`],
        [f.contribute, `${repo}#contributing`]
      ]
    },
    {
      title: f.contact,
      links: [
        [f.careers, '/careers'],
        ['support@cherry-ai.com', 'mailto:support@cherry-ai.com']
      ]
    }
  ]
  return (
    <footer className="overflow-hidden pt-4">
      {orchard && (
        <div className="relative isolate flex min-h-[clamp(360px,34.4vw,660px)] flex-col items-center justify-center gap-6 overflow-hidden px-5 text-center">
          <img src={orchard} alt="" loading="lazy" className="absolute inset-0 -z-20 size-full object-cover" />
          <div className="absolute inset-0 -z-10 bg-linear-to-b from-[#08090a] via-[#08090a]/45 to-[#08090a]" />
          <img alt="" src={art.logo} className="size-14 rounded-[26%] lg:size-[72px]" />
          <h2 className="font-[family-name:var(--orchard-serif)] text-[clamp(1.8rem,3.125vw,3.75rem)] font-semibold">
            {f.title}
          </h2>
          <HomeDownloadButton className="px-7" to={mobile ? '/mobile' : '/download'}>
            {mobile ? t('nav.download') : f.download}
          </HomeDownloadButton>
          <span className="text-sm text-white/80">macOS　/　Windows　/　Linux</span>
        </div>
      )}
      <div className="px-3 sm:px-8">
        {!orchard && (
          <div className="relative isolate mx-auto flex min-h-[300px] max-w-[1220px] flex-col items-center justify-center gap-5 overflow-hidden rounded-[26px] border border-white/10 px-5 text-center text-[#f6f6f7] sm:min-h-[408px]">
            <img
              alt=""
              src={art.arcs}
              loading="lazy"
              className="absolute inset-0 -z-10 size-full object-cover brightness-85 saturate-80"
            />
            <h2 className="text-balance text-[clamp(1.625rem,1.25rem+1.2vw,2.25rem)] font-semibold leading-[1.25] tracking-[-.02em]">
              {f.title}
            </h2>
            <HomeDownloadButton to={mobile ? '/mobile' : '/download'}>
              {mobile ? t('nav.download') : f.download}
            </HomeDownloadButton>
            <span className="text-[13px] leading-5 [word-spacing:8px] text-[#e2dce0]">macOS / Windows / Linux</span>
          </div>
        )}
        <div className="mx-auto mt-12 max-w-[1080px] lg:mt-16">
          <div className="grid grid-cols-2 gap-x-3 gap-y-10 pb-12 sm:grid-cols-4 lg:flex lg:justify-between">
            <div className="col-span-full lg:w-[30%]">
              <Link to="/" className="inline-flex items-center gap-2 text-[17px] font-semibold">
                <img className="size-8 rounded-lg" alt="" src={art.logo} />
                Cherry Studio
              </Link>
              <div className="mt-3 max-w-[280px] text-sm leading-6 text-muted-foreground">{f.intro}</div>
            </div>
            {groups.map((group) => (
              <div className="min-w-0" key={group.title}>
                <h3 className="mb-3 text-[15px] font-medium leading-6">{group.title}</h3>
                <ul className="grid gap-2.5">
                  {group.links.map(([label, href]) => (
                    <li key={href}>
                      <a
                        href={href}
                        onClick={
                          href === enterprise ? () => trackEnterpriseNavigation('footer', i18n.language) : undefined
                        }
                        className="block text-sm! leading-6 [overflow-wrap:anywhere] hover:underline">
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
      <FooterBar />
      {!orchard && (
        <div
          aria-hidden="true"
          className="mt-6 flex h-[min(9.375vw,134px)] justify-center overflow-hidden bg-linear-to-b from-[#292a2f] to-[#07080a] bg-clip-text text-[min(12.92vw,184px)] leading-[1.13] font-semibold whitespace-nowrap tracking-[-.05em] text-transparent select-none light:from-[#d4c8c8] light:to-background">
          Cherry Studio
        </div>
      )}
    </footer>
  )
}
