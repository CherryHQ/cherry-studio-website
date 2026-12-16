import { useSearchParams } from 'react-router-dom'

import { cn } from '@/lib/utils'
import ParticleFlow from '@/pages/home-agents/ParticleFlow'

// Secondary pages start underneath the fixed site header.
export default function PageParticles({ reading = false }: { reading?: boolean }) {
  const [params] = useSearchParams()
  return (
    <ParticleFlow
      dark={params.get('theme') === 'dark'}
      className={cn(
        'top-[65px] h-[clamp(240px,22vw,360px)] md:top-[73px] xl:top-[81px]',
        reading ? 'opacity-25 lg:opacity-35 xl:opacity-45' : 'max-md:opacity-65'
      )}
    />
  )
}
