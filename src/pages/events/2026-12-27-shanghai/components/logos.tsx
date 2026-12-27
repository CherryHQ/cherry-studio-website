import amdBlackRaw from '../assets/amd-logo-official.svg?raw'
import amdWhiteRaw from '../assets/amd-logo-official-white.svg?raw'
import cherryRaw from '../assets/cherry-logo.svg?raw'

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
const CHERRY_RATIO = 198.45 / 66.73

const cherryLight = inline(cherryRaw, CHERRY_FILLS)
const cherryDark = inline(cherryRaw, CHERRY_ON_DARK)
const amdBlack = inline(amdBlackRaw, {})
const amdWhite = inline(amdWhiteRaw, {})

/**
 * AMD brand rules (official SVG, viewBox 196.722 × 46.92), in units of the logo's full height: width = 4.19 × height;
 * 1x clear space = the Arrowmark's white square (0.447 × height), kept free on all sides; at least 72 px wide on screen.
 */
const AMD_RATIO = 196.722 / 46.92
const AMD_CLEAR = 20.965 / 46.92

function CherryLogo({ height, dark }: { height: number; dark?: boolean }) {
  return (
    <span
      aria-label="Cherry Studio"
      role="img"
      style={{ display: 'block', height, width: height * CHERRY_RATIO }}
      dangerouslySetInnerHTML={{ __html: dark ? cherryDark : cherryLight }}
    />
  )
}

/** Official AMD logo: black on light surfaces, the reversed-out white on dark ones. */
function AmdLogo({ height, dark }: { height: number; dark?: boolean }) {
  return (
    <span
      aria-label="AMD"
      role="img"
      style={{ display: 'block', flex: 'none', height, width: height * AMD_RATIO }}
      dangerouslySetInnerHTML={{ __html: dark ? amdWhite : amdBlack }}
    />
  )
}

/**
 * Partner-led co-brand lockup `Cherry Studio | AMD`, all sizes derived from the AMD logo height `height` (≥ 17.2 px):
 * Cherry logo 1.4× tall (optically equal weight), 1.1x gap each side of a 0.04× (≥ 1 px) × 1.6× divider.
 * Keep 1x (0.447 × height) free around the box.
 */
export function Lockup({ height, dark }: { height: number; dark?: boolean }) {
  const gap = 1.1 * AMD_CLEAR * height
  return (
    <span style={{ display: 'inline-flex', flex: 'none', alignItems: 'center', height: 1.6 * height, gap }}>
      <CherryLogo height={1.4 * height} dark={dark} />
      <span
        style={{
          width: Math.max(1, 0.04 * height),
          height: 1.6 * height,
          flex: 'none',
          background: dark ? '#ffffff' : '#000000'
        }}
      />
      <AmdLogo height={height} dark={dark} />
    </span>
  )
}
