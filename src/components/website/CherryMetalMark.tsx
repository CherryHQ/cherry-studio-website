import { LiquidMetal } from '@paper-design/shaders-react'
import { useReducedMotion } from 'framer-motion'

import mark from '@/assets/images/cherry-mark.svg'

export default function CherryMetalMark({ size = 190, playing = true }: { size?: number | string; playing?: boolean }) {
  const reduced = useReducedMotion()
  return (
    <LiquidMetal
      image={mark}
      width={size}
      height={size}
      minPixelRatio={1}
      maxPixelCount={600 * 600}
      colorBack="#00000000"
      colorTint="#ffd9cf"
      shape="none"
      fit="contain"
      scale={0.86}
      repetition={2}
      softness={0.1}
      shiftRed={0.3}
      shiftBlue={0.3}
      distortion={0.07}
      contour={0.4}
      angle={70}
      speed={reduced || !playing ? 0 : 1}
    />
  )
}
