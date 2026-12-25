import { Matrix, move, ripple, useClock } from './matrix'
import { gift } from './pictures'

/** The gift box with rings spreading behind it; grey and still once taken. */
export function Gift({ taken }: { taken?: boolean }) {
  const t = useClock(500)
  const box = move(gift(), 20, 2)
  // Rings show once they are past the box.
  const rings = [0, 1].flatMap((i) => {
    const p = ((t + i * 1300) % 2600) / 2600
    return taken || p < 0.58 ? [] : ripple(40, 22, p, 46, 82, 42)
  })
  return (
    <Matrix
      cols={82}
      rows={42}
      dots={[...rings, ...(taken ? box.map((d) => ({ ...d, c: undefined, a: 0.28 })) : box)]}
    />
  )
}
