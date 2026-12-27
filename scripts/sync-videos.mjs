// Refresh the checked-in Bilibili catalog explicitly. Builds and visitors never need API access.
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const mid = '3546657515898892'
const covers = new Map()
const catalog = []

async function request(url) {
  const response = await fetch(url, {
    headers: { Referer: 'https://space.bilibili.com/', 'User-Agent': 'Mozilla/5.0' },
    signal: AbortSignal.timeout(20000)
  })
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`)
  return response
}

for (const [key, id] of [['desktop', 7284697], ['enterprise', 7231304]]) {
  const videos = []
  const seen = new Set()
  for (let page = 1; ; page++) {
    const url = new URL('https://api.bilibili.com/x/polymer/web-space/seasons_archives_list')
    url.search = new URLSearchParams({ mid, season_id: id, page_num: page, page_size: 30 })
    const { code, message, data } = await (await request(url)).json()
    if (code !== 0 || data?.meta?.season_id !== id || !data.archives?.length || !Number.isInteger(data.page.total)) {
      throw new Error(`Cannot read season ${id}, page ${page}: ${message}`)
    }
    for (const { bvid, title, duration, pubdate, pic } of data.archives) {
      if (!/^BV[\da-zA-Z]{10}$/.test(bvid) || seen.has(bvid) || !title?.trim() || !(duration > 0)) {
        throw new Error(`Invalid or duplicate video in ${id}: ${bvid}`)
      }
      seen.add(bvid)
      // Published covers may be original illustrations. Only fetch artwork for missing files.
      const path = `public/images/videos/${bvid}.webp`
      if (!existsSync(path)) {
        const image = new URL(pic)
        if (!/^i\d+\.hdslb\.com$/.test(image.hostname)) throw new Error(`Unexpected cover URL: ${pic}`)
        image.protocol = 'https:'
        const source = await (await request(image)).arrayBuffer()
        covers.set(path, await sharp(source).resize(800, 450).webp({ quality: 85 }).toBuffer())
      }
      const date = new Date((pubdate + 8 * 3600) * 1000).toISOString().slice(0, 10) // China Standard Time
      videos.push({ bvid, title, duration, date })
    }
    if (videos.length > data.page.total) throw new Error(`Inconsistent video count for ${id}`)
    if (videos.length === data.page.total) break
  }
  catalog.push({ key, url: `https://space.bilibili.com/${mid}/lists/${id}?type=season`, videos })
  console.log(`${key}: ${videos.length} videos`)
}

// Only update local files after both seasons and all covers have been fetched and decoded.
await mkdir('public/images/videos', { recursive: true })
for (const [path, cover] of covers) await writeFile(path, cover, { flag: 'wx' })
await writeFile('src/pages/resources/videos/catalog.json', JSON.stringify(catalog, null, 2) + '\n')
