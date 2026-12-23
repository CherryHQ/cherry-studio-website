import { useState } from 'react'

import savedContributors from '@/content/contributors.json'
import { responsiveImage } from '@/lib/images'
import { cn } from '@/lib/utils'

const localAvatars = new Map(savedContributors.map(({ login, avatar }) => [login.toLowerCase(), avatar]))

export default function ContributorAvatar({
  login,
  src,
  className
}: {
  login: string
  src?: string
  className: string
}) {
  const [failed, setFailed] = useState<string[]>([])
  const local = localAvatars.get(login.toLowerCase())
  const avatar = [src, local].find((url) => url && !failed.includes(url))
  if (!avatar) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          'grid place-items-center rounded-full bg-secondary font-medium text-muted-foreground',
          className
        )}>
        {login.slice(0, 2).toUpperCase()}
      </span>
    )
  }
  return (
    <img
      loading="lazy"
      {...responsiveImage(avatar, { onError: () => setFailed((urls) => [...urls, avatar]) })}
      alt=""
      className={cn('rounded-full object-cover', className)}
    />
  )
}
