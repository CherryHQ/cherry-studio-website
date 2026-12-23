import { useEffect, useState } from 'react'

import savedContributors from '@/content/contributors.json'

interface Contributor {
  login: string
  contributions: number
  avatar_url?: string
}

const endpoint = `https://api.github.com/repos/CherryHQ/cherry-studio/contributors?per_page=${savedContributors.length}`

function isContributor(value: unknown): value is Contributor {
  if (!value || typeof value !== 'object') return false
  const { login, contributions } = value as Partial<Contributor>
  return (
    typeof login === 'string' &&
    /^[\w-]+(\[bot\])?$/.test(login) &&
    typeof contributions === 'number' &&
    Number.isSafeInteger(contributions) &&
    contributions >= 0
  )
}

function profileUrl(login: string) {
  return login.endsWith('[bot]') ? `https://github.com/apps/${login.slice(0, -5)}` : `https://github.com/${login}`
}

export function useContributors() {
  const [contributors, setContributors] = useState<Contributor[]>(savedContributors)

  useEffect(() => {
    const controller = new AbortController()
    async function refresh() {
      try {
        const response = await fetch(endpoint, { signal: controller.signal })
        if (!response.ok) return
        const data: unknown = await response.json()
        if (controller.signal.aborted || !Array.isArray(data) || !data.length || !data.every(isContributor)) return
        setContributors(data.slice(0, savedContributors.length))
      } catch {
        // Keep the bundled list when GitHub is unavailable or the request is cancelled.
      }
    }
    void refresh()
    return () => controller.abort()
  }, [])

  return contributors.map(({ login, contributions, avatar_url }) => ({
    login,
    contributions,
    url: profileUrl(login),
    avatar:
      typeof avatar_url === 'string' && avatar_url.startsWith('https://avatars.githubusercontent.com/')
        ? avatar_url
        : undefined
  }))
}
