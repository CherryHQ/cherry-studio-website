import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import githubIcon from '@/assets/images/icons/github.svg'
import savedContributors from '@/content/contributors.json'
import { cn } from '@/lib/utils'

interface Contributor {
  login: string
  avatar_url?: string
  html_url: string
  contributions: number
}

const repository = 'https://github.com/CherryHQ/cherry-studio/graphs/contributors'
// Show the last verified list immediately, including when the public API is rate-limited.
const initialContributors: Contributor[] = savedContributors.map(({ login, contributions }) => {
  const isBot = login.endsWith('[bot]')
  const html_url = isBot ? `https://github.com/apps/${login.slice(0, -5)}` : `https://github.com/${login}`
  return { login, contributions, html_url, avatar_url: isBot ? undefined : `${html_url}.png?size=120` }
})

const cardStyle =
  'flex h-full min-h-[150px] flex-col items-center justify-center gap-2.5 rounded-2xl border-[1.5px] border-white/[0.06] bg-white/[0.03] light:bg-card light:border-border p-4 text-center sm:min-h-[190px]'

function ContributorAvatar({ login, src }: { login: string; src?: string }) {
  const [failedSrc, setFailedSrc] = useState<string>()
  return src && src !== failedSrc ? (
    <img
      src={src}
      alt=""
      loading="lazy"
      className="size-[60px] rounded-full object-cover"
      onError={() => setFailedSrc(src)}
    />
  ) : (
    <span
      aria-hidden="true"
      className="grid size-[60px] place-items-center rounded-full bg-secondary font-medium text-muted-foreground">
      {login.slice(0, 2).toUpperCase()}
    </span>
  )
}

export default function ContributorsSection() {
  const { t } = useTranslation()
  const [contributors, setContributors] = useState(initialContributors)

  useEffect(() => {
    const controller = new AbortController()
    fetch(`https://api.github.com/repos/CherryHQ/cherry-studio/contributors?per_page=${initialContributors.length}`, {
      signal: controller.signal
    })
      .then((response) => (response.ok ? response.json() : []))
      .then((data: Contributor[]) => {
        if (Array.isArray(data) && data.length > 0 && !controller.signal.aborted) {
          setContributors(data.slice(0, initialContributors.length))
        }
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])

  return (
    <section aria-labelledby="home-contributors" className="home-section relative bg-background">
      <div className="home-container text-center">
        <h2 id="home-contributors" className="home-heading">
          {t('home_page.copy.contributors.project_contributors')}
        </h2>
        <p className="home-subtitle mt-4">{t('home_page.copy.contributors.project_contributors_subtitle')}</p>
      </div>
      <div className="home-container home-section-content">
        <ul className="grid grid-cols-2 gap-3 min-[601px]:grid-cols-3 min-[1001px]:grid-cols-7 min-[1001px]:gap-[18px]">
          {contributors.map((contributor) => (
            <li key={contributor.login} className="min-w-0">
              <a
                href={contributor.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  cardStyle,
                  'hover:border-white/20 light:hover:border-hairline-strong focus-visible:outline-2 focus-visible:outline-white light:focus-visible:outline-primary'
                )}>
                <ContributorAvatar login={contributor.login} src={contributor.avatar_url} />
                <div className="grid w-full gap-1">
                  <span
                    title={contributor.login}
                    className="truncate text-lg leading-tight font-medium text-foreground">
                    {contributor.login}
                  </span>
                  <span className="text-sm leading-tight tabular-nums text-muted-foreground">
                    {t('home_page.design.commits', { count: contributor.contributions })}
                  </span>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="bg-background pt-10 text-center lg:pt-[54px]">
        <a
          href={repository}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-sm align-middle text-[15px] font-light leading-[1.65] text-white/80 light:text-muted-foreground hover:text-white light:hover:text-foreground focus-visible:outline-2 focus-visible:outline-white light:focus-visible:outline-primary">
          <img src={githubIcon} alt="" className="size-4 shrink-0 brightness-0 invert light:invert-0" />
          {t('home_page.copy.contributors.view_all_on_github')}
        </a>
      </div>
    </section>
  )
}
