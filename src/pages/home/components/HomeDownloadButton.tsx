import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

import download from '@/assets/images/home/workspace/download.svg'
import { cn } from '@/lib/utils'

interface HomeDownloadButtonProps {
  to: string
  children: ReactNode
  className?: string
}

export default function HomeDownloadButton({ to, children, className }: HomeDownloadButtonProps) {
  return (
    <Link
      to={to}
      className={cn(
        'home-primary-action inline-flex h-12 items-center justify-center gap-1.5 rounded-full bg-white px-2.5 text-sm font-medium whitespace-nowrap text-[#17181a] hover:bg-zinc-100 min-[360px]:px-4 sm:h-[54px] sm:gap-2.5 sm:px-5 sm:text-base',
        className
      )}>
      <img src={download} alt="" className="size-5 brightness-0 sm:size-[26px]" />
      {children}
    </Link>
  )
}
