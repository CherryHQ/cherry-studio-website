import { PosterEditor } from '../components/PosterEditor'
import { FONT_SANS } from '../lib/tokens'

/** `/events/2026-12-27-shanghai/me`: the 「我报名了」 share poster on its own. */
export default function MePage() {
  return (
    <div style={{ fontFamily: FONT_SANS }}>
      <PosterEditor />
    </div>
  )
}
