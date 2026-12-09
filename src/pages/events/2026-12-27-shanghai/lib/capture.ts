import { domToBlob } from 'modern-screenshot'

/** Parse a CSS unicode-range ("U+4e00-4e3f, U+5000") into [from, to] pairs. */
function ranges(value: string): [number, number][] {
  return value
    .split(',')
    .map((r) => r.trim().replace(/^U\+/i, ''))
    .filter(Boolean)
    .map((r) => {
      if (r.includes('?')) return [parseInt(r.replace(/\?/g, '0'), 16), parseInt(r.replace(/\?/g, 'f'), 16)]
      const [a, b] = r.split('-')
      return [parseInt(a, 16), parseInt(b ?? a, 16)]
    })
}

export const toDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(String(r.result))
    r.onerror = () => reject(r.error)
    r.readAsDataURL(blob)
  })

/**
 * Only the @font-face subsets the poster actually uses (by family and unicode-range), inlined as data URLs. The
 * default embeds every subset of every used family — ~4.5 MB of Noto Sans SC, too much for a phone.
 */
async function leanFontCss(node: HTMLElement) {
  const families = new Set<string>()
  for (const el of [node, ...node.querySelectorAll<HTMLElement>('*')])
    for (const f of getComputedStyle(el).fontFamily.split(',')) families.add(f.trim().replace(/^["']|["']$/g, ''))
  const used = new Set([...(node.textContent ?? '')].map((c) => c.codePointAt(0)!))
  const rules: CSSFontFaceRule[] = []
  for (const sheet of document.styleSheets) {
    let list: CSSRuleList
    try {
      list = sheet.cssRules
    } catch {
      continue
    }
    for (const rule of list) {
      if (!(rule instanceof CSSFontFaceRule)) continue
      const family = rule.style
        .getPropertyValue('font-family')
        .trim()
        .replace(/^["']|["']$/g, '')
      if (!families.has(family)) continue
      const range = rule.style.getPropertyValue('unicode-range')
      if (range && !ranges(range).some(([a, b]) => [...used].some((c) => c >= a && c <= b))) continue
      rules.push(rule)
    }
  }
  const css = await Promise.all(
    rules.map(async (rule) => {
      let text = rule.cssText
      const base = rule.parentStyleSheet?.href ?? location.href
      for (const m of [...text.matchAll(/url\((["']?)([^"')]+)\1\)/g)]) {
        if (m[2].startsWith('data:')) continue
        const res = await fetch(new URL(m[2], base))
        text = text.replace(m[0], `url("${await toDataUrl(await res.blob())}")`)
      }
      return text
    })
  )
  return css.join('\n')
}

/** Rasterise the poster node at its true size, with lean font embedding (works in WebKit / WeChat). */
export async function capturePoster(node: HTMLElement, w: number, h: number) {
  await document.fonts.ready
  const cssText = await leanFontCss(node)
  const opts = {
    width: w,
    height: h,
    scale: 1,
    type: 'image/png',
    backgroundColor: null,
    timeout: 30000,
    font: { cssText }
  }
  // WebKit decodes fonts inside an SVG image lazily: a first pass warms them up.
  if (/AppleWebKit/.test(navigator.userAgent) && !/Chrome/.test(navigator.userAgent)) await domToBlob(node, opts)
  const blob = await domToBlob(node, opts)
  if (!blob) throw new Error('未生成图片')
  return blob
}

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

/** File-name-safe text (keeps Chinese). */
export const safeName = (text: string) => text.replace(/[\\/:*?"<>|\s]+/g, '').slice(0, 40) || '待补'
