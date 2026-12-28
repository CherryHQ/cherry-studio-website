// The international deployment uses Workers Static Assets instead of Nginx.
// Keep the public API allowlist identical to nginx.conf; never proxy admin routes.
const tutorialRequests = '/api/website/tutorial-requests'
const challenge = '/api/captcha/challenge'
const routes = new Map([
  [challenge, ['GET']],
  ['/api/configs', ['GET', 'HEAD']],
  ['/api/website/themes', ['GET', 'HEAD']],
  ['/api/website/theme-submissions', ['POST']],
  [tutorialRequests, ['POST']]
])
const maximumBody = 6 * 1024 * 1024
// Match the route-specific client_max_body_size limits in nginx.conf.
const maximumEventBody = 64 * 1024
const maximumTutorialBody = 16 * 1024

// Printed 12.27 event QR links that have no page yet. Temporary: remove once the event home / recap exist (mirrors nginx.conf).
const eventJoin = '/events/2026-12-27-shanghai/join'
const eventRedirects = new Map([
  ['/events/1227', eventJoin],
  ['/events/2026-12-27-shanghai', eventJoin],
  ['/events/2026-12-27-shanghai/recap', eventJoin],
  // Short link for the photo wall.
  ['/events/1227/photos', '/events/2026-12-27-shanghai/photos'],
  // Short link for the behind-the-scenes article.
  ['/events/1227/behind', '/events/2026-12-27-shanghai/behind'],
  // Short link for the written talks.
  ['/events/1227/talks', '/events/2026-12-27-shanghai/talks'],
  // Short links for the approval SMS.
  ['/1227', '/events/2026-12-27-shanghai/go'],
  ['/events/1227/go', '/events/2026-12-27-shanghai/go'],
  // Short link for the signup lookup, shared in the event groups.
  ['/events/1227/status', '/events/2026-12-27-shanghai/status'],
  // Short link for the deck shown on the day.
  ['/events/1227/deck', '/events/2026-12-27-shanghai/deck']
])
// Event signups and on-site surveys go to Ops like the other public routes: /api/events/<slug>/register|survey.
const eventSignup = /^\/api\/events\/[a-z0-9-]+\/(register|survey)$/

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const redirect = eventRedirects.get(url.pathname.replace(/\/$/, ''))
    if (redirect) return Response.redirect(new URL(redirect + url.search, url).href, 302)
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request)
    const methods = routes.get(url.pathname) ?? (eventSignup.test(url.pathname) ? ['POST'] : undefined)
    if (!methods) return new Response('Not found', { status: 404 })
    if (!methods.includes(request.method)) return new Response('Method not allowed', { status: 405, headers: { Allow: methods.join(', ') } })
    const headers = new Headers({ Accept: 'application/json' })
    for (const name of ['Content-Type', 'Idempotency-Key', 'Origin']) {
      const value = request.headers.get(name)
      if (value) headers.set(name, value)
    }
    // CF-Connecting-IP is set by Cloudflare, never trust the caller's XFF chain.
    const ip = request.headers.get('CF-Connecting-IP')
    if (ip) headers.set('X-Forwarded-For', ip)
    const limit = url.pathname === tutorialRequests
      ? maximumTutorialBody
      : eventSignup.test(url.pathname) ? maximumEventBody : maximumBody
    let body
    if (request.method === 'POST' && request.body) {
      if (Number(request.headers.get('Content-Length')) > limit) return new Response('Request too large', { status: 413 })
      const chunks = []
      const reader = request.body.getReader()
      let size = 0
      while (true) {
        const { value, done } = await reader.read()
        if (done) break
        size += value.byteLength
        if (size > limit) { await reader.cancel(); return new Response('Request too large', { status: 413 }) }
        chunks.push(value)
      }
      body = new Uint8Array(size)
      let offset = 0
      for (const chunk of chunks) { body.set(chunk, offset); offset += chunk.byteLength }
    }
    try {
      const response = await fetch(`https://ops.cherry-ai.com${url.pathname}${url.search}`, {
        ...(url.pathname === challenge ? { cache: 'no-store' } : {}),
        method: request.method, headers, body, redirect: 'manual', signal: AbortSignal.timeout(request.method === 'POST' ? 120_000 : 15_000)
      })
      const result = new Headers()
      for (const name of ['Content-Type', 'Retry-After']) {
        const value = response.headers.get(name)
        if (value) result.set(name, value)
      }
      result.set('Cache-Control', 'no-store')
      result.set('X-Content-Type-Options', 'nosniff')
      return new Response(response.body, { status: response.status, headers: result })
    } catch {
      return Response.json({ error: { code: 'website_unavailable', message: 'Website data is temporarily unavailable' } }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
    }
  }
}
