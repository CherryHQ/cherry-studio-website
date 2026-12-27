import { Apple, type LucideIcon, Monitor, Smartphone, Terminal } from 'lucide-react'
import type { FC } from 'react'
import { useTranslation } from 'react-i18next'

import { cn } from '@/lib/utils'
import type { DetectedArch } from '@/utils/systemDetection'

export type Platform = 'windows' | 'macos' | 'linux'
export type DownloadPlatform = Platform | 'mobile'

interface PlatformTabsProps {
  activePlatform: DownloadPlatform
  detectedPlatform: Platform | null
  detectedArch?: DetectedArch | null
  mobileVersion?: string | null
  mobileAvailable?: boolean
  excludeDesktopAutocapture?: boolean
  onPlatformChange: (platform: DownloadPlatform) => void
}

const platforms: { id: DownloadPlatform; icon: LucideIcon }[] = [
  { id: 'windows', icon: Monitor },
  { id: 'macos', icon: Apple },
  { id: 'linux', icon: Terminal },
  { id: 'mobile', icon: Smartphone }
]

const PlatformTabs: FC<PlatformTabsProps> = ({
  activePlatform,
  detectedPlatform,
  detectedArch = null,
  mobileVersion = null,
  mobileAvailable = true,
  excludeDesktopAutocapture = false,
  onPlatformChange
}) => {
  const { t } = useTranslation()
  const visiblePlatforms = mobileAvailable ? platforms : platforms.filter(({ id }) => id !== 'mobile')

  const archLabel =
    detectedArch === 'arm64'
      ? t('download_page.arch_arm64')
      : detectedArch === 'x64'
        ? t('download_page.arch_x64')
        : detectedArch === 'ia32'
          ? t('download_page.arch_ia32')
          : t('download_page.arch_unknown')

  return (
    <div className="border-border border-b p-2 sm:p-3">
      <div className={cn('grid gap-1', mobileAvailable ? 'grid-cols-4' : 'grid-cols-3')}>
        {visiblePlatforms.map(({ id, icon: PlatformIcon }) => {
          const isActive = activePlatform === id
          const isDetected = detectedPlatform === id

          return (
            <button
              type="button"
              key={id}
              data-ph-no-autocapture={excludeDesktopAutocapture && id !== 'mobile' ? '' : undefined}
              aria-pressed={isActive}
              onClick={() => onPlatformChange(id)}
              className={cn(
                'flex min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-2xl px-2 py-3 text-xs font-semibold transition-colors duration-200 sm:gap-1.5 sm:px-2 sm:text-sm md:gap-2 md:px-4',
                isActive
                  ? 'bg-secondary text-foreground shadow-sm dark:bg-white/15 dark:text-white dark:ring-1 dark:ring-white/10'
                  : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground dark:text-white/65 dark:hover:bg-white/10 dark:hover:text-white'
              )}>
              <PlatformIcon className="h-4 w-4 shrink-0" />
              <span className="shrink-0 whitespace-nowrap">{t(`download_page.platform_${id}`)}</span>
              {isDetected && <span className="hidden whitespace-nowrap opacity-55 sm:inline">· {archLabel}</span>}
              {id === 'mobile' && mobileVersion && (
                <span className="hidden truncate whitespace-nowrap opacity-55 sm:inline">· {mobileVersion}</span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default PlatformTabs
