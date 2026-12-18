import { createHash } from 'node:crypto'
import { readdirSync } from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { normalizePath, type Plugin } from 'vite'

// Allow enough resolution for high-DPI screens at each asset’s largest display size.
const displayWidths = new Map([
  ['logo.webp', 192],
  ['home-agents/cherry-glass.webp', 960],
  ['home-agents/cherry-glass.webp?small&url', 480],
  ...['briefing', 'folder', 'github', 'web'].map((name) => [`home-agents/paper/${name}.webp`, 192] as const)
])

function encode(file: string, width: number, quality: number) {
  return sharp(file)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality, smartSubsample: true })
    .toBuffer({ resolveWithObject: true })
}

export function websiteImages(): Plugin {
  const assets = new Map<string, Buffer>()
  const srcSets: Record<string, string> = {}

  async function previews(directory: string, pattern: RegExp, widths: number[]) {
    const folder = `/images/${directory}`
    const names = readdirSync(`public${folder}`).filter((name) => pattern.test(name)).sort()
    for (const name of names) {
      const url = `${folder}/${name}`
      const file = `public${url}`
      const candidates = []
      for (const width of widths) {
        const { data, info } = await encode(file, width, 90)
        const hash = createHash('sha256').update(data).digest('hex').slice(0, 8)
        const fileName = `assets/${path.parse(name).name}-${info.width}-${hash}.webp`
        assets.set(fileName, data)
        candidates.push(`/${fileName} ${info.width}w`)
      }
      // The existing full-size Explore covers are already optimized.
      if (directory === 'explore') candidates.push(`${url} 960w`)
      srcSets[url] = candidates.join(', ')
    }
  }

  return {
    name: 'website-images',
    apply: 'build',
    enforce: 'pre',
    async config() {
      await previews('explore', /\.webp$/, [480, 720])
      await previews('templates', /\.webp$/, [224, 384, 640])
      await previews('mobile', /^art-.*\.webp$/, [321])
      await previews('community', /\.png$/, [120])
      return { define: { __IMAGE_SRCSETS__: JSON.stringify(srcSets) } }
    },
    buildStart() {
      for (const [fileName, source] of assets) this.emitFile({ type: 'asset', fileName, source })
      // The static article index must select the same candidates as React before JS loads.
      this.emitFile({ type: 'asset', fileName: 'image-srcsets.json', source: JSON.stringify(srcSets) })
    },
    async load(id) {
      if (!id.includes('.webp')) return
      const key = normalizePath(path.relative('src/assets/images', id)).replace(/\?url$/, '')
      const width = displayWidths.get(key)
      if (!width) return
      const file = id.split('?')[0]
      const { data } = await encode(file, width, 94)
      const ref = this.emitFile({ type: 'asset', name: path.basename(file), source: data })
      return `export default import.meta.ROLLUP_FILE_URL_${ref}`
    }
  }
}
