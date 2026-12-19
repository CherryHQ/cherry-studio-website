import { ArrowUpRight, Play } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import style from '@/content/compare/article-style.json'
import { formatArticleDate } from '@/content/compare/explore'
import { usePageMeta } from '@/hooks/usePageMeta'
import { cn } from '@/lib/utils'
import { useProductSettings } from '@/pages/home-agents/ProductLayout'
import { cardTitle, productTheme, small } from '@/pages/home-agents/productStyles'
import catalog from './catalog.json'

function timestamp(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

export default function VideosPage() {
  const { language, dark, zh } = useProductSettings()
  const { t } = useTranslation()
  usePageMeta('videos')

  return (
    <div lang={language} data-zh={zh} data-dark={dark} className={productTheme(dark)}>
      <main className="mx-auto w-(--site-frame-width) pt-[65px] pb-16 md:pt-[73px] xl:pt-[81px]">
        <h1 className="sr-only">{t('nav.videos')}</h1>
        {catalog.map(({ key, url, videos }, seriesIndex) => (
          <section
            key={key}
            id={key}
            aria-labelledby={`${key}-title`}
            className="mt-[clamp(36px,4vw,72px)] scroll-mt-24 first-of-type:mt-6 md:first-of-type:mt-10">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-x-3">
              <h2 id={`${key}-title`} className="flex items-center gap-2 text-xl font-semibold md:text-2xl">
                {t(`videos.${key}`)}
                <span className={cn(small, 'font-normal tabular-nums')}>
                  {t('videos.count', { count: videos.length })}
                </span>
              </h2>
              <a
                className={cn(small, 'inline-flex min-h-11 items-center gap-1 hover:text-[var(--ink)]')}
                href={url}
                target="_blank"
                rel="noopener noreferrer">
                {t('videos.collection')}
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
            <ol className={cn(style.indexList, 'xl:grid-cols-4')}>
              {videos.map(({ bvid, title, date, duration }, index) => {
                const name = title.replace(/^第[0-9一二三四五六七八九十百]+集[-\s]*/, '')
                return (
                  <li key={bvid}>
                    <a
                      href={`https://www.bilibili.com/video/${bvid}/`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={style.indexCard}>
                      <div className={cn(style.indexCover, 'relative border border-[var(--edge)]')}>
                        <img
                          className={style.indexImage}
                          width="800"
                          height="450"
                          loading={seriesIndex === 0 && index < 4 ? 'eager' : 'lazy'}
                          src={`/images/videos/${bvid}.webp`}
                          alt=""
                        />
                        <span className="absolute right-2 bottom-2 flex items-center gap-1 rounded-md bg-black/75 px-2 py-1 text-xs text-white tabular-nums transition-colors group-hover:bg-[#c83040] group-focus-visible:bg-[#c83040]">
                          <Play size={12} fill="currentColor" aria-hidden="true" />
                          {timestamp(duration)}
                        </span>
                      </div>
                      <div className={style.indexMeta}>
                        <span className="font-medium text-[var(--accent-ink)]">
                          {t('videos.episode', { number: index + 1 })}
                        </span>
                        <time className={style.indexDate} dateTime={date}>
                          {formatArticleDate(zh ? 'zh' : 'en', date)}
                        </time>
                      </div>
                      <h3 className={cn(cardTitle, style.indexCardTitle, '[text-autospace:normal]')}>
                        {t(`videos.titles.${bvid}`, { defaultValue: name })}
                      </h3>
                      <span className="sr-only">{t('videos.play')}</span>
                    </a>
                  </li>
                )
              })}
            </ol>
          </section>
        ))}
      </main>
    </div>
  )
}
