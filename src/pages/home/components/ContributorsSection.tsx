import { useTranslation } from 'react-i18next'

import fade from '@/assets/images/home/workspace/contributor-fade.webp'
import ContributorAvatar from '@/components/website/ContributorAvatar'
import { useContributors } from '@/hooks/useContributors'
import { cn } from '@/lib/utils'
import { SectionHeading } from './SectionHeading'

const repository = 'https://github.com/CherryHQ/cherry-studio/graphs/contributors'

const cardStyle =
  'flex h-full min-h-[130px] flex-col items-center justify-center gap-2.5 rounded-2xl border-[1.5px] border-white/[0.06] bg-white/[0.03] light:bg-card light:border-border p-3 text-center sm:min-h-[168px]'

export default function ContributorsSection() {
  const { t } = useTranslation()
  const contributors = useContributors()

  return (
    <section aria-labelledby="home-contributors" className="relative py-12 lg:py-20">
      <div className="home-container text-center">
        <SectionHeading
          id="home-contributors"
          title={t('contributors.project_contributors')}
          intro={t('contributors.project_contributors_subtitle')}
        />
      </div>
      <div className="relative mt-10">
        <ul className="mx-auto grid max-w-[1284px] grid-cols-2 gap-3 px-5 sm:px-8 min-[601px]:grid-cols-3 min-[1001px]:grid-cols-7 min-[1001px]:gap-4">
          {contributors.map((contributor) => (
            <li key={contributor.login} className="min-w-0">
              <a
                href={contributor.url}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  cardStyle,
                  'hover:border-white/20 light:hover:border-hairline-strong focus-visible:outline-2 focus-visible:outline-white light:focus-visible:outline-primary'
                )}>
                <ContributorAvatar login={contributor.login} src={contributor.avatar} className="size-14" />
                <div className="grid w-full gap-1">
                  <span
                    title={contributor.login}
                    className="truncate text-sm leading-tight font-medium text-foreground">
                    {contributor.login}
                  </span>
                  <span className="text-[13px] leading-tight tabular-nums text-muted-foreground">
                    {t('home_page.design.commits', { count: contributor.contributions })}
                  </span>
                </div>
              </a>
            </li>
          ))}
        </ul>
        <img
          alt=""
          src={fade}
          loading="lazy"
          className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[185px] w-full object-cover min-[1001px]:block light:opacity-0"
        />
      </div>
      <div className="bg-background pt-8 text-center">
        <a
          href={repository}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-sm align-middle text-[15px] font-medium leading-[1.65] text-white/80 light:text-muted-foreground hover:text-white light:hover:text-foreground focus-visible:outline-2 focus-visible:outline-white light:focus-visible:outline-primary">
          {t('contributors.view_all_on_github')}
        </a>
      </div>
    </section>
  )
}
