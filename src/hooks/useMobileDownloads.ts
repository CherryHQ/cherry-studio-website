import { useEffect, useSyncExternalStore } from 'react'

import { type MobileDownload, mobileDownloads, mobileReleaseSource } from '@/config/mobileDownloads'
import { isMobileRelease, type MobileRelease, selectLatestMobileRelease } from '@/utils/mobileRelease'

export type { MobileRelease }

export interface MobileDownloadState {
  downloads: MobileDownload[]
  release: MobileRelease | null
  loading: boolean
  error: string | null
}

const cacheDuration = 5 * 60 * 1000
const retryDelay = 30 * 1000
const releaseCacheKey = `cherry-mobile-release:v2:${mobileReleaseSource.name}`

function applyApkUrl(baseDownloads: MobileDownload[], apkUrl: string): MobileDownload[] {
  if (baseDownloads.find(({ channel }) => channel === 'apk')?.url === apkUrl) {
    return baseDownloads
  }
  return baseDownloads.map((download) => (download.channel === 'apk' ? { ...download, url: apkUrl } : download))
}

function isSameRelease(a: MobileRelease | null, b: MobileRelease): boolean {
  return (
    a !== null &&
    a.version === b.version &&
    a.cleanVersion === b.cleanVersion &&
    a.publishedAt === b.publishedAt &&
    a.publishedAtMs === b.publishedAtMs &&
    a.changelog === b.changelog &&
    a.prerelease === b.prerelease &&
    a.apkUrl === b.apkUrl
  )
}

function readCachedMobileRelease(): { release: MobileRelease; updatedAt: number } | null {
  if (typeof window === 'undefined') return null

  try {
    const cached = window.sessionStorage.getItem(releaseCacheKey)
    if (!cached) return null

    const parsed = JSON.parse(cached) as { release?: unknown; updatedAt?: unknown }
    if (
      !isMobileRelease(parsed.release, mobileReleaseSource.downloadOrigin) ||
      typeof parsed.updatedAt !== 'number' ||
      !Number.isFinite(parsed.updatedAt) ||
      parsed.updatedAt <= 0 ||
      parsed.updatedAt > Date.now()
    ) {
      window.sessionStorage.removeItem(releaseCacheKey)
      return null
    }

    return {
      release: {
        ...parsed.release,
        publishedAt: new Date(parsed.release.publishedAtMs).toLocaleDateString()
      },
      updatedAt: parsed.updatedAt
    }
  } catch {
    return null
  }
}

function writeCachedMobileRelease(release: MobileRelease, updatedAt: number): void {
  if (typeof window === 'undefined') return

  try {
    window.sessionStorage.setItem(
      releaseCacheKey,
      JSON.stringify({
        release,
        updatedAt
      })
    )
  } catch {
    // Keep the in-memory store available when session storage is unavailable or full.
  }
}

const cachedRelease = readCachedMobileRelease()

let state: MobileDownloadState = cachedRelease
  ? {
      downloads: applyApkUrl(mobileDownloads, cachedRelease.release.apkUrl),
      release: cachedRelease.release,
      loading: false,
      error: null
    }
  : {
      downloads: mobileDownloads,
      release: null,
      loading: true,
      error: null
    }

const serverState: MobileDownloadState = {
  downloads: mobileDownloads,
  release: null,
  loading: true,
  error: null
}

const disabledState: MobileDownloadState = {
  downloads: mobileDownloads,
  release: null,
  loading: false,
  error: null
}

let request: Promise<void> | null = null
let refreshAfter = cachedRelease ? cachedRelease.updatedAt + cacheDuration : 0
const listeners = new Set<() => void>()

const getStateSnapshot = () => state
const getServerStateSnapshot = () => serverState
const getDisabledStateSnapshot = () => disabledState
const getDownloadsSnapshot = () => state.downloads
const getServerDownloadsSnapshot = () => mobileDownloads

function setState(nextState: MobileDownloadState): void {
  state = nextState
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function noopSubscribe(): () => void {
  return () => {}
}

async function refreshDownloads(): Promise<void> {
  if (request) return request
  if (Date.now() < refreshAfter) return

  request = (async () => {
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 8000)

    try {
      const response = await fetch(mobileReleaseSource.apiUrl, {
        signal: controller.signal,
        credentials: 'omit',
        cache: 'no-store'
      })
      if (!response.ok) throw new Error(`${mobileReleaseSource.name} returned ${response.status}`)

      const data: unknown = await response.json()
      if (!Array.isArray(data)) throw new Error(`${mobileReleaseSource.name} returned an invalid release list`)

      // Prefer stable releases (falling back to beta releases), exclude legacy tags, and skip releases whose APK is not uploaded yet.
      const latest = selectLatestMobileRelease(data, mobileReleaseSource)
      if (!latest) throw new Error(`${mobileReleaseSource.name} returned no Android release`)

      const updatedAt = Date.now()
      refreshAfter = updatedAt + cacheDuration
      writeCachedMobileRelease(latest, updatedAt)

      const currentApkUrl = state.downloads.find(({ channel }) => channel === 'apk')?.url
      const nextDownloads =
        currentApkUrl === latest.apkUrl ? state.downloads : applyApkUrl(mobileDownloads, latest.apkUrl)

      if (
        state.loading ||
        state.error !== null ||
        !isSameRelease(state.release, latest) ||
        nextDownloads !== state.downloads
      ) {
        setState({
          downloads: nextDownloads,
          release: latest,
          loading: false,
          error: null
        })
      }
    } catch (err) {
      // Keep the last successful URL (or the configured fallback) and release metadata on errors and timeouts.
      refreshAfter = Date.now() + retryDelay
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch mobile release'
      if (state.loading || state.error !== errorMessage) {
        setState({
          downloads: state.downloads,
          release: state.release,
          loading: false,
          error: errorMessage
        })
      }
    } finally {
      window.clearTimeout(timeout)
      request = null
    }
  })()

  return request
}

export function useMobileDownloads(): MobileDownload[] {
  const downloads = useSyncExternalStore(subscribe, getDownloadsSnapshot, getServerDownloadsSnapshot)

  useEffect(() => {
    const refresh = () => void refreshDownloads()
    refresh()
    window.addEventListener('focus', refresh)
    return () => window.removeEventListener('focus', refresh)
  }, [])

  return downloads
}

export function useMobileRelease({ enabled = true }: { enabled?: boolean } = {}): MobileDownloadState {
  const currentState = useSyncExternalStore(
    enabled ? subscribe : noopSubscribe,
    enabled ? getStateSnapshot : getDisabledStateSnapshot,
    enabled ? getServerStateSnapshot : getDisabledStateSnapshot
  )

  useEffect(() => {
    if (!enabled) return
    const refresh = () => void refreshDownloads()
    refresh()
    window.addEventListener('focus', refresh)
    return () => window.removeEventListener('focus', refresh)
  }, [enabled])

  return currentState
}
