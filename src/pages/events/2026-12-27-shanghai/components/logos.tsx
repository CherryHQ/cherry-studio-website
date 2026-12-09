import amdRaw from '../assets/amd-logo.svg?raw'
import cherryRaw from '../assets/cherry-logo.svg?raw'
import { FONT_MONO } from '../lib/tokens'

/**
 * The official artwork, inlined as SVG markup so it survives PNG export (no external image fetch).
 * CSS classes are resolved to fill attributes so several copies (and the white variant) never clash.
 */
function inline(raw: string, fills: Record<string, string>) {
  let svg = raw.replace(/<\?xml[^>]*>\s*/, '').replace(/<defs>[\s\S]*?<\/defs>/, '')
  svg = svg.replace(/class="(cls-\d)"/g, (_, cls: string) => `fill="${fills[cls] ?? '#000'}"`)
  return svg
    .replace(/\s(width|height)="[^"]*"/g, '')
    .replace(
      '<svg',
      '<svg preserveAspectRatio="xMidYMid meet" style="display:block;height:100%;width:auto;overflow:visible"'
    )
}

const CHERRY_FILLS = { 'cls-1': '#ea5e5d', 'cls-2': '#23af69', 'cls-3': '#ea5756' }
// On black, the wordmark (cls-3: every path right of the mark) turns white; the cherry mark keeps its red / green.
const CHERRY_ON_DARK = { ...CHERRY_FILLS, 'cls-3': '#f2f2f0' }

const cherryLight = inline(cherryRaw, CHERRY_FILLS)
const cherryDark = inline(cherryRaw, CHERRY_ON_DARK)
// The AMD file has no viewBox; add one so it scales instead of cropping. Single colour, set per surface.
const amd = (color: string) =>
  inline(amdRaw.replace('<svg', '<svg viewBox="0 0 800 190.803"').replace(/<path /g, `<path fill="${color}" `), {})

function CherryLogo({ height, dark }: { height: number; dark?: boolean }) {
  return (
    <span
      aria-label="Cherry Studio"
      role="img"
      style={{ display: 'block', height, width: (height * 198.45) / 66.73 }}
      dangerouslySetInnerHTML={{ __html: dark ? cherryDark : cherryLight }}
    />
  )
}

function AmdLogo({ height, dark }: { height: number; dark?: boolean }) {
  return (
    <span
      aria-label="AMD"
      role="img"
      style={{ display: 'block', height, width: (height * 800) / 190.803 }}
      dangerouslySetInnerHTML={{ __html: amd(dark ? '#ffffff' : '#000000') }}
    />
  )
}

/** 「Cherry Studio × AMD」 lockup: optically matched heights, clear space around the AMD mark. */
export function Lockup({ height, dark, color }: { height: number; dark?: boolean; color: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: height * 0.42 }}>
      <CherryLogo height={height} dark={dark} />
      <span style={{ fontFamily: FONT_MONO, fontSize: height * 0.42, color, lineHeight: 1 }}>×</span>
      <span style={{ padding: `0 ${height * 0.06}px` }}>
        <AmdLogo height={height * 0.5} dark={dark} />
      </span>
    </span>
  )
}
