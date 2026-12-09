// Fonts load only with this event's lazy route chunk, never on the main site.
import '@fontsource-variable/inter-tight'
import '@fontsource-variable/jetbrains-mono'
import '@fontsource-variable/noto-sans-sc'
import '@fontsource-variable/space-grotesk'

import type { CSSProperties } from 'react'

export const INK = '#151515'
export const SUB = '#55554f'
export const FAINT = '#8a8a84'
/** A light only: lit on black, never text on the plate. */
export const YELLOW = '#ffd400'
export const GREEN = '#3ddc6f'
/** Cherry brand coral: the text accent on aluminium. */
export const CORAL = '#EA5E5D'
export const SNOW = '#f2f2f0'
/** Unlit dot on the black screen. */
export const DIM = '#1d1d1d'

// The page uses the phone's own CJK font (no Noto download for the form). The exported poster sets `--ev-han` to
// Noto Sans SC (POSTER_FONT_VARS) so the image looks the same from every phone.
const SYSTEM_HAN = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC"'
const HAN = `var(--ev-han, ${SYSTEM_HAN})`

export const FONT_SANS = `"Inter Tight Variable", ${SYSTEM_HAN}, system-ui, -apple-system, sans-serif`
export const FONT_DISPLAY = `"Space Grotesk Variable", ${HAN}, sans-serif`
export const FONT_HAN = `${HAN}, sans-serif`
export const FONT_MONO = `"JetBrains Mono Variable", ${HAN}, ui-monospace, monospace`
export const POSTER_FONT_VARS = { '--ev-han': '"Noto Sans SC Variable", "PingFang SC"' } as CSSProperties
