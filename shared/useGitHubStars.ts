'use client'

import { useEffect, useState } from 'react'

const refreshInterval = 5 * 60 * 1000
const repositoryApi = 'https://api.github.com/repos/CherryHQ/cherry-studio'

export function useGitHubStars() {
  const [count, setCount] = useState<number | null>(null)

  useEffect(() => {
    let lastAttempt = -Infinity
    let pending: AbortController | undefined
    let active = true

    async function refresh() {
      if (document.hidden || pending || Date.now() - lastAttempt < refreshInterval) return
      lastAttempt = Date.now()
      const controller = new AbortController()
      pending = controller
      const timeout = window.setTimeout(() => controller.abort(), 10000)
      try {
        const response = await fetch(repositoryApi, { cache: 'no-cache', signal: controller.signal })
        const stars = response.ok ? (await response.json())?.stargazers_count : null
        if (active) setCount(Number.isSafeInteger(stars) && stars >= 0 ? stars : null)
      } catch {
        if (active) setCount(null)
      } finally {
        window.clearTimeout(timeout)
        pending = undefined
      }
    }

    void refresh()
    const timer = window.setInterval(refresh, refreshInterval)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      active = false
      pending?.abort()
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  return count
}
