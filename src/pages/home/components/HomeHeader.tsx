import { useTranslation } from 'react-i18next'
import { Link, useLocation } from 'react-router-dom'

import homeLogo from '@/assets/images/home/cherry-studio.png'
import homeGitHub from '@/assets/images/home/github-header.svg'
import homeDivider from '@/assets/images/home/nav-divider.svg'
import ThemeSelector from '@/components/website/ThemeSelector'
import LanguageSelector from '@/pages/home/components/HomeLanguageSelector'
import { getEnterprisePortalUrl, trackEnterpriseNavigation } from '@/utils/analytics'
import { isMobileDevice } from '@/utils/systemDetection'
import { isEnglishSite } from '@/utils/urls'
import { getHeaderLinks } from '../../../../shared/header-navigation'
import { HomeNavigation } from './HomeNavigation'

export default function HomeHeader() {
  const { t, i18n } = useTranslation()
  const { pathname } = useLocation()
  const isMobile = isMobileDevice()
  const englishSite = isEnglishSite(i18n.resolvedLanguage || i18n.language)
  const headerLinks = getHeaderLinks({
    labels: {
      desktop: t('home_page.copy.nav.desktop'),
      mobile: t('home_page.copy.nav.mobile'),
      docs: t('home_page.design.nav_docs'),
      theme: t('nav.theme'),
      resources: t('nav.resources'),
      articles: t('nav.articles'),
      careers: t('nav.careers'),
      enterprise: t('nav.enterprise'),
      pricing: t('home_page.design.nav_service'),
      pricing_badge: t('nav.pricing_badge')
    },
    language: i18n.language,
    englishSite,
    pathname,
    enterpriseHref: getEnterprisePortalUrl(i18n.language),
    onEnterpriseClick: () => trackEnterpriseNavigation('header', i18n.language)
  })

  const links = headerLinks.flatMap((item) => {
    if (item.children) return []
    if (item.href === '/subscription') return [{ ...item, badge: undefined }]
    if (item.href === '/careers') return []
    if (item.href.startsWith('/docs/')) {
      return [{ href: '/careers', label: t('home_page.design.nav_career') }, item]
    }
    return [item]
  })

  return (
    <>
      <a
        href="#home-content"
        className="sr-only z-[60] rounded-md bg-foreground px-4 py-2 font-semibold text-background focus:not-sr-only focus:fixed focus:top-4 focus:left-4">
        {t('home_page.skip')}
      </a>
      <HomeNavigation
        logo={homeLogo}
        githubIcon={homeGitHub}
        homeDivider={homeDivider}
        links={links}
        menuLabel={t('nav.menu')}
        downloadAction={{ href: isMobile ? '/mobile' : '/download', label: t('download') }}
        languageControl={<LanguageSelector placement="header" />}
        closeLabel={t('nav.close_menu')}
        mobileControls={
          <>
            <LanguageSelector />
            <ThemeSelector />
          </>
        }
        renderLink={({ href, ...props }) =>
          href.startsWith('/docs/') ? <a href={href} {...props} /> : <Link to={href} {...props} />
        }
      />
    </>
  )
}
