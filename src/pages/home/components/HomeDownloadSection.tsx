import { useTranslation } from 'react-i18next'

import { isMobileDevice } from '@/utils/systemDetection'
import HomeDownloadButton from './HomeDownloadButton'
import { useHomeDesign } from './useHomeDesign'

export default function HomeDownloadSection({ orchard }: { orchard?: string }) {
  const { t } = useTranslation()
  const {
    art,
    copy: { footer: f }
  } = useHomeDesign()
  const mobile = isMobileDevice()
  return orchard ? (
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
  ) : (
    <div className="px-3 sm:px-8">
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
    </div>
  )
}
