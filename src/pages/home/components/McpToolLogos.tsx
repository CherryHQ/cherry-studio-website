import bailian from '@/assets/images/brand/mcp/bailian.svg'
import brave from '@/assets/images/brand/mcp/brave.svg'
import composio from '@/assets/images/brand/mcp/composio.svg'
import didi from '@/assets/images/brand/mcp/didi.svg'
import dify from '@/assets/images/brand/mcp/dify.svg'
import flomo from '@/assets/images/brand/mcp/flomo.webp'
import glama from '@/assets/images/brand/mcp/glama.svg'
import higress from '@/assets/images/brand/mcp/higress.svg'
import modelscope from '@/assets/images/brand/mcp/modelscope.svg'
import nowledge from '@/assets/images/brand/mcp/nowledge.webp'
import python from '@/assets/images/brand/mcp/python.svg'
import qveris from '@/assets/images/brand/mcp/qveris.webp'
import smithery from '@/assets/images/brand/mcp/smithery.svg'
import { cn } from '@/lib/utils'
import { useHomeDesign } from './useHomeDesign'

export default function McpToolLogos() {
  const { art } = useHomeDesign()
  const logos = [
    art.toolsFolder1,
    python,
    flomo,
    dify,
    modelscope,
    higress,
    bailian,
    glama,
    brave,
    art.toolsGlobe1,
    art.toolsGithub1,
    didi,
    nowledge,
    qveris,
    composio,
    smithery
  ]

  return (
    <div
      aria-hidden="true"
      className="my-7 grid grid-cols-8 gap-2 [mask-image:linear-gradient(90deg,black_30%,transparent_104%)] sm:my-10 sm:gap-4">
      {logos.map((src) => (
        <span
          key={src}
          className="grid aspect-square w-full max-w-10 place-items-center overflow-hidden rounded-[24%] bg-foreground/6 ring-1 ring-inset ring-foreground/8">
          <img
            src={src}
            alt=""
            loading="lazy"
            className={cn('size-full object-contain', [python, brave, qveris, didi].includes(src) && 'p-[14%]')}
          />
        </span>
      ))}
    </div>
  )
}
