interface LanguageCopy {
  compare?: { links?: Record<string, unknown> }
}

// Locale-specific articles such as claude-code/claude-desktop-app have no counterpart; fall back to Explore.
export function resolveLanguageSwitchPath(pathname: string, translation: unknown): string {
  const match = /^\/resources\/articles\/([^/]+)\/?$/.exec(pathname)
  if (!match) return pathname
  const links = (translation as LanguageCopy | undefined)?.compare?.links
  if (!links || Object.keys(links).includes(match[1])) return pathname
  return '/resources/articles/'
}
