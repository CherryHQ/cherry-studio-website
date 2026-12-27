import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const template = readFileSync(new URL('../index.html', import.meta.url), 'utf8')

function publicPng(url) {
  const file = new URL('../public' + new URL(url).pathname, import.meta.url)
  const data = readFileSync(file)
  assert.equal(data.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
  return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) }
}

test('Social metadata points to a public PNG with the advertised dimensions', () => {
  const card = template.match(/property="og:image" content="([^"]+)"/)[1]
  const { width, height } = publicPng(card)
  for (const attribute of ['name="twitter:image"', 'itemprop="image"', 'name="qq:image"']) {
    assert.ok(template.includes(`${attribute} content="${card}"`))
  }
  assert.ok(template.includes('property="og:image:type" content="image/png"'))
  assert.ok(template.includes(`property="og:image:width" content="${width}"`))
  assert.ok(template.includes(`property="og:image:height" content="${height}"`))
})

test('The organization logo is served at the public favicon path', () => {
  const logo = template.match(/"logo":\s*"([^"]+)"/)[1]
  publicPng(logo)
  assert.ok(template.includes(`rel="icon" href="${new URL(logo).pathname}"`))
})
