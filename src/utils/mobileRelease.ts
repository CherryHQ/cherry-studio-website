export interface MobileReleaseSourceConfig {
  name: 'GitCode' | 'GitHub'
  downloadOrigin: string
}

export interface MobileRelease {
  version: string
  cleanVersion: string
  publishedAt: string
  publishedAtMs: number
  changelog: string
  prerelease: boolean
  apkUrl: string
}

const RELEASE_TAG_REGEX = /^v?\d+\.\d+\.\d+(?:-[\w.-]+)?$/
const NORMALIZED_VERSION_REGEX = /^v\d+\.\d+\.\d+(?:-[\w.-]+)?$/
const DOWNLOAD_PATH_PREFIX = '/CherryHQ/cherry-studio-app/releases/download/'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function stripLeadingVersionHeading(body: string, cleanVersion: string): string {
  const escapedVersion = cleanVersion.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const headingPattern = new RegExp(`^\\s*#\\s+[^\\r\\n]*v?${escapedVersion}[^\\r\\n]*(?:(?:\\r?\\n)+|$)`)
  return body.replace(headingPattern, '')
}

function parseValidatedApkUrl(value: string, downloadOrigin: string): URL | null {
  try {
    const url = new URL(value)
    if (
      url.origin === downloadOrigin &&
      url.pathname.startsWith(DOWNLOAD_PATH_PREFIX) &&
      url.pathname.toLowerCase().endsWith('.apk') &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash
    ) {
      return url
    }
    return null
  } catch {
    return null
  }
}

export function isValidMobileApkUrl(value: string, downloadOrigin: string): boolean {
  return parseValidatedApkUrl(value, downloadOrigin) !== null
}

export function parseMobileRelease(value: unknown, source: MobileReleaseSourceConfig): MobileRelease | null {
  if (
    !isRecord(value) ||
    typeof value.tag_name !== 'string' ||
    !RELEASE_TAG_REGEX.test(value.tag_name) ||
    value.draft === true ||
    value.release_status === 'draft' ||
    !Array.isArray(value.assets)
  ) {
    return null
  }

  const releaseDate = source.name === 'GitHub' ? value.published_at : value.created_at
  if (typeof releaseDate !== 'string') return null

  const publishedAtMs = Date.parse(releaseDate)
  if (!Number.isFinite(publishedAtMs)) return null

  for (const asset of value.assets) {
    if (
      !isRecord(asset) ||
      (source.name === 'GitCode' && asset.type !== 'attach') ||
      typeof asset.name !== 'string' ||
      !asset.name.toLowerCase().endsWith('.apk') ||
      typeof asset.browser_download_url !== 'string'
    ) {
      continue
    }

    const url = parseValidatedApkUrl(asset.browser_download_url, source.downloadOrigin)
    const expectedPath = `${DOWNLOAD_PATH_PREFIX}${encodeURIComponent(value.tag_name)}/${encodeURIComponent(asset.name)}`
    if (url && url.pathname === expectedPath) {
      const cleanVersion = value.tag_name.replace(/^v/, '')
      return {
        version: `v${cleanVersion}`,
        cleanVersion,
        publishedAt: new Date(publishedAtMs).toLocaleDateString(),
        publishedAtMs,
        changelog: typeof value.body === 'string' ? stripLeadingVersionHeading(value.body, cleanVersion) : '',
        prerelease: value.prerelease === true || value.release_status === 'pre' || cleanVersion.includes('-'),
        apkUrl: url.href
      }
    }
  }

  return null
}

export function selectLatestMobileRelease(data: unknown, source: MobileReleaseSourceConfig): MobileRelease | null {
  if (!Array.isArray(data)) return null

  const releases = data
    .map((release) => parseMobileRelease(release, source))
    .filter((release): release is MobileRelease => release !== null)
    .sort((a, b) => b.publishedAtMs - a.publishedAtMs)

  return releases.find((release) => !release.prerelease) ?? releases[0] ?? null
}

export function isMobileRelease(value: unknown, downloadOrigin: string): value is MobileRelease {
  if (!isRecord(value)) return false

  return (
    typeof value.version === 'string' &&
    typeof value.cleanVersion === 'string' &&
    typeof value.publishedAt === 'string' &&
    typeof value.publishedAtMs === 'number' &&
    typeof value.changelog === 'string' &&
    typeof value.prerelease === 'boolean' &&
    typeof value.apkUrl === 'string' &&
    NORMALIZED_VERSION_REGEX.test(value.version) &&
    value.cleanVersion === value.version.slice(1) &&
    Number.isFinite(value.publishedAtMs) &&
    isValidMobileApkUrl(value.apkUrl, downloadOrigin)
  )
}
