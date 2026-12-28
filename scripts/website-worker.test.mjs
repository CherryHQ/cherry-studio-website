import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import worker from './website-worker.mjs'
const originalFetch = globalThis.fetch
afterEach(() => { globalThis.fetch = originalFetch })
test('only explicit public routes are proxied without user credentials', async () => {
  let target, init
  globalThis.fetch = async (url, options) => { target = url; init = options; return Response.json({ items: [] }) }
  const response = await worker.fetch(new Request('https://cherryai.com/api/website/themes?limit=6', { headers: { Authorization: 'should-not-forward', Cookie: 'private', 'X-Forwarded-For': 'forged', 'CF-Connecting-IP': '192.0.2.10' } }), {})
  assert.equal(response.status, 200)
  assert.equal(target, 'https://ops.cherry-ai.com/api/website/themes?limit=6')
  assert.equal(init.headers.get('Authorization'), null)
  assert.equal(init.headers.get('Cookie'), null)
  assert.equal(init.headers.get('X-Forwarded-For'), '192.0.2.10')
  assert.equal(response.headers.get('Cache-Control'), 'no-store')
  assert.equal((await worker.fetch(new Request('https://cherryai.com/api/admin/files'), {})).status, 404)
  assert.equal((await worker.fetch(new Request('https://cherryai.com/api/website/themes', { method: 'POST' }), {})).status, 405)
})
test('static requests retain the asset binding', async () => {
  const response = await worker.fetch(new Request('https://cherryai.com/docs/en/'), { ASSETS: { fetch: async () => new Response('docs') } })
  assert.equal(await response.text(), 'docs')
})
test('multipart submission keeps idempotency and rejects oversized bodies', async () => {
  let init
  globalThis.fetch = async (_url, options) => { init = options; return Response.json({ id: 'submission', status: 'pending' }, { status: 201 }) }
  const body = new FormData(); body.append('content', '{}')
  const response = await worker.fetch(new Request('https://cherryai.com/api/website/theme-submissions', { method: 'POST', headers: { 'Idempotency-Key': 'key', Origin: 'https://cherryai.com' }, body }), {})
  assert.equal(response.status, 201)
  assert.equal(init.headers.get('Idempotency-Key'), 'key')
  assert.match(init.headers.get('Content-Type'), /multipart\/form-data/)
  assert.equal((await worker.fetch(new Request('https://cherryai.com/api/website/theme-submissions', { method: 'POST', body: new Uint8Array(6 * 1024 * 1024 + 1) }), {})).status, 413)
})
test('upstream failures are explicit errors, never SPA HTML', async () => {
  globalThis.fetch = async () => { throw new Error('offline') }
  const response = await worker.fetch(new Request('https://cherryai.com/api/configs?product=website'), {})
  assert.equal(response.status, 503)
  assert.equal((await response.json()).error.code, 'website_unavailable')
})
test('event signups go to Ops like the other public routes', async () => {
  let target, init
  globalThis.fetch = async (url, options) => { target = url; init = options; return Response.json({ error: 'closed', message: '报名已截止' }, { status: 403 }) }
  const body = JSON.stringify({ name: '林小樱' })
  const response = await worker.fetch(new Request('https://cherryai.com/api/events/2026-12-27-shanghai/register', { method: 'POST', headers: { 'Content-Type': 'application/json', Cookie: 'private', 'CF-Connecting-IP': '192.0.2.10' }, body }), {})
  assert.equal(target, 'https://ops.cherry-ai.com/api/events/2026-12-27-shanghai/register')
  assert.equal(new TextDecoder().decode(init.body), body)
  assert.equal(init.headers.get('X-Forwarded-For'), '192.0.2.10')
  assert.equal(init.headers.get('Cookie'), null)
  assert.equal(response.status, 403)
  assert.deepEqual(await response.json(), { error: 'closed', message: '报名已截止' })
  assert.equal((await worker.fetch(new Request('https://cherryai.com/api/events/2026-12-27-shanghai/register'), {})).status, 405)
  assert.equal((await worker.fetch(new Request('https://cherryai.com/api/events/2026-12-27-shanghai/survey', { method: 'POST', body }), {})).status, 403)
  assert.equal(target, 'https://ops.cherry-ai.com/api/events/2026-12-27-shanghai/survey')
  assert.equal((await worker.fetch(new Request('https://cherryai.com/api/events/x/admin', { method: 'POST', body }), {})).status, 404)
  assert.equal((await worker.fetch(new Request('https://cherryai.com/api/events/2026-12-27-shanghai/register', { method: 'POST', body: new Uint8Array(64 * 1024 + 1) }), {})).status, 413)
})
test('printed 12.27 event links redirect while the event pages fall through to static assets', async () => {
  const location = async (path) => (await worker.fetch(new Request(`https://cherryai.com.cn${path}`), {})).headers.get('Location')
  assert.equal(await location('/events/1227'), 'https://cherryai.com.cn/events/2026-12-27-shanghai/join')
  assert.equal(await location('/events/2026-12-27-shanghai/'), 'https://cherryai.com.cn/events/2026-12-27-shanghai/join')
  assert.equal(await location('/events/2026-12-27-shanghai/recap/'), 'https://cherryai.com.cn/events/2026-12-27-shanghai/join')
  assert.equal(await location('/events/1227?from=poster'), 'https://cherryai.com.cn/events/2026-12-27-shanghai/join?from=poster')
  assert.equal(await location('/events/1227/photos'), 'https://cherryai.com.cn/events/2026-12-27-shanghai/photos')
  assert.equal(await location('/events/1227/behind'), 'https://cherryai.com.cn/events/2026-12-27-shanghai/behind')
  assert.equal(await location('/events/1227/talks'), 'https://cherryai.com.cn/events/2026-12-27-shanghai/talks')
  assert.equal(await location('/events/1227/go'), 'https://cherryai.com.cn/events/2026-12-27-shanghai/go')
  assert.equal(await location('/events/1227/status'), 'https://cherryai.com.cn/events/2026-12-27-shanghai/status')
  assert.equal(await location('/events/1227/deck'), 'https://cherryai.com.cn/events/2026-12-27-shanghai/deck')
  assert.equal(await location('/1227'), 'https://cherryai.com.cn/events/2026-12-27-shanghai/go')
  assert.equal(await location('/1227/'), 'https://cherryai.com.cn/events/2026-12-27-shanghai/go')
  const assets = { fetch: async (request) => new Response(new URL(request.url).pathname) }
  const page = await worker.fetch(new Request('https://cherryai.com.cn/events/2026-12-27-shanghai/join'), { ASSETS: assets })
  assert.equal(await page.text(), '/events/2026-12-27-shanghai/join')
})

test('tutorial submissions use the exact POST route and the 16 KiB Ops limit', async () => {
  const path = '/api/website/tutorial-requests'
  const url = 'https://cherryai.com' + path
  const headers = {
    'Content-Type': 'application/json', Origin: 'https://cherryai.com',
    Cookie: 'private', Authorization: 'private', 'CF-Connecting-IP': '192.0.2.10'
  }
  const body = JSON.stringify({ topic: '知识库', description: '使用 PDF', altcha: 'proof' })
  let calls = 0
  globalThis.fetch = async (target, init) => {
    calls++
    assert.equal(target, 'https://ops.cherry-ai.com' + path)
    assert.equal(init.method, 'POST')
    assert.equal(init.headers.get('Content-Type'), 'application/json')
    assert.equal(init.headers.get('X-Forwarded-For'), '192.0.2.10')
    assert.equal(init.headers.get('Origin'), headers.Origin)
    assert.equal(init.headers.has('Cookie'), false)
    assert.equal(init.headers.has('Authorization'), false)
    assert.equal(new TextDecoder().decode(init.body).trim(), body)
    return Response.json({ ok: true })
  }
  const send = data => worker.fetch(new Request(url, { method: 'POST', headers, body: data }), {})
  const response = await send(body + ' '.repeat(16384 - Buffer.byteLength(body)))
  assert.deepEqual(await response.json(), { ok: true })
  assert.equal(response.headers.get('Cache-Control'), 'no-store')
  assert.equal((await worker.fetch(new Request(url), {})).status, 405)
  assert.equal((await worker.fetch(new Request(url + '/123'), {})).status, 404)
  assert.equal((await send(new Uint8Array(16385))).status, 413)
  assert.equal(calls, 1)
})


test('only the exact challenge GET is forwarded without credentials or caching', async () => {
  const url = 'https://cherryai.com/api/captcha/challenge'
  let calls = 0
  globalThis.fetch = async (target, init) => {
    calls++
    assert.equal(target, 'https://ops.cherry-ai.com/api/captcha/challenge')
    assert.equal(init.method, 'GET')
    assert.equal(init.cache, 'no-store')
    assert.equal(init.headers.has('Cookie'), false)
    assert.equal(init.headers.has('Authorization'), false)
    return new Response(null, { status: 429, headers: { 'Retry-After': '60' } })
  }
  const response = await worker.fetch(new Request(url, { headers: { Authorization: 'private', Cookie: 'private' } }), {})
  assert.equal(response.status, 429)
  assert.equal(response.headers.get('Retry-After'), '60')
  assert.equal(response.headers.get('Cache-Control'), 'no-store')
  for (const method of ['HEAD', 'POST']) {
    assert.equal((await worker.fetch(new Request(url, { method }), {})).status, 405)
  }
  assert.equal((await worker.fetch(new Request(url + '/other'), {})).status, 404)
  assert.equal((await worker.fetch(new Request('https://cherryai.com/api/captcha/verify'), {})).status, 404)
  assert.equal(calls, 1)
})

const challenge = { parameters: { nonce: 'test' }, signature: 'signature' }
function mockTutorialPost(post) {
  globalThis.fetch = (url, init) => url === '/api/captcha/challenge' ? Response.json(challenge) : post(url, init)
}

test('tutorial validation precedes solving, failures block POST and retries obtain fresh challenges', async () => {
  const { submitTutorialRequest } = await import('../src/pages/resources/videos/tutorialRequest.ts')
  const draft = { product: 'desktop', topic: 'example', description: '', email: '' }
  let calls = 0
  let sending = 0
  let posts = 0
  const submit = solve => submitTutorialRequest(draft, solve, () => sending++)
  globalThis.fetch = async (url, init) => {
    if (url === '/api/captcha/challenge') {
      calls++
      assert.equal(init.cache, 'no-store')
      assert.equal(init.credentials, 'omit')
      if (calls === 1) return new Response(null, { status: 429 })
      if (calls === 2) return new Response(null, { status: 503 })
      return Response.json({ ...challenge, parameters: { nonce: String(calls) } })
    }
    posts++
    assert.equal(sending, posts)
    assert.equal(JSON.parse(init.body).altcha, String(calls))
    if (posts === 1) return Response.json({ error: { code: 'captcha_invalid' } }, { status: 400 })
    if (posts === 2) return Response.json({ error: { code: 'captcha_unavailable' } }, { status: 503 })
    return Response.json({ ok: true })
  }
  const solve = async challenge => challenge.parameters.nonce
  assert.equal(await submitTutorialRequest({ ...draft, topic: '' }, solve, () => sending++), 'topic')
  assert.equal(calls, 0)
  assert.equal(await submit(solve), 'rateLimited')
  assert.equal(await submit(solve), 'captcha')
  assert.equal(await submit(async () => { throw new Error('worker failed') }), 'captcha')
  assert.equal(await submit(async () => ' '), 'captcha')
  assert.equal(posts, 0)
  assert.equal(sending, 0)
  assert.equal(await submit(solve), 'captcha')
  assert.equal(await submit(solve), 'captcha')
  assert.equal(await submit(solve), 'saved')
  assert.equal(calls, 7)
  assert.equal(posts, 3)
})

test('tutorial requests send the Ops fields and count Unicode code points rather than UTF-16 units', async () => {
  const { submitTutorialRequest } = await import('../src/pages/resources/videos/tutorialRequest.ts')
  const submit = draft => submitTutorialRequest(draft, async () => 'proof', () => {})
  const draft = { product: 'mobile', topic: ' 🍒 ', description: ' one\r\ntwo ', email: ' viewer@example.org ' }
  const submissions = []
  mockTutorialPost(async (url, init) => {
    assert.equal(url, '/api/website/tutorial-requests')
    assert.equal(init.method, 'POST')
    assert.equal(init.credentials, 'omit')
    assert.equal(init.redirect, 'error')
    assert.equal(init.headers['Content-Type'], 'application/json')
    submissions.push(JSON.parse(init.body))
    return Response.json({ ok: true })
  })
  assert.equal(await submit(draft), 'saved')
  assert.deepEqual(submissions[0], { product: 'mobile', topic: '🍒', description: 'one\ntwo', email: 'viewer@example.org', altcha: 'proof' })
  const max = { product: 'desktop', topic: '🍒'.repeat(120), description: '🍒'.repeat(500), email: '' }
  assert.equal(await submit(max), 'saved')
  assert.deepEqual(submissions[1], { ...max, altcha: 'proof' })
  for (const [field, value] of [
    ['topic', '   '], ['topic', 'one\ntwo'], ['topic', max.topic + 'x'],
    ['description', max.description + 'x'], ['email', 'bad'], ['email', '字'.repeat(82) + '@example.org']
  ]) {
    assert.equal(await submit({ ...draft, [field]: value }), field)
  }
  assert.equal(submissions.length, 2)
})

test('tutorial drafts are saved only on an explicit acknowledgment and errors use known fields', async () => {
  const { submitTutorialRequest } = await import('../src/pages/resources/videos/tutorialRequest.ts')
  const submit = draft => submitTutorialRequest(draft, async () => 'proof', () => {})
  const draft = { product: 'enterprise', topic: '部署', description: '', email: '' }
  for (const field of ['topic', 'product', 'description', 'email', 'unknown']) {
    const error = { code: 'invalid_request', details: { field } }
    mockTutorialPost(async () => Response.json({ error }, { status: 400 }))
    assert.equal(await submit(draft), field === 'unknown' ? 'failed' : field)
  }
  mockTutorialPost(async () => new Response(null, { status: 429 }))
  assert.equal(await submit(draft), 'rateLimited')
  for (const response of [
    new Response('<html>'), Response.json({}), Response.json({ ok: 'true' }),
    Response.json({ ok: true }, { status: 201 }), Response.json({ ok: true }, { status: 503 })
  ]) {
    mockTutorialPost(async () => response)
    assert.equal(await submit(draft), 'failed')
  }
  mockTutorialPost(async () => { throw new Error('offline') })
  assert.equal(await submit(draft), 'failed')
})
