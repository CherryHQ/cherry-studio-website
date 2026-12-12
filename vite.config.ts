import { existsSync, readFileSync, statSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

import { legalPages } from './scripts/legal-pages'

const publicAPIProxy = {
  '/api/configs': { target: process.env.OPS_API_TARGET || 'http://localhost:3388', changeOrigin: false },
  '/api/website/': { target: process.env.OPS_API_TARGET || 'http://localhost:3388', changeOrigin: false },
  '/api/events/': { target: process.env.OPS_API_TARGET || 'http://localhost:3388', changeOrigin: false }
}

// Standalone event pages: their own HTML entries, emitted as dist/events/<event>/<page>/index.html.
const eventPages = [
  'events/2026-12-27-shanghai/join',
  'events/2026-12-27-shanghai/me',
  'events/2026-12-27-shanghai/nfc'
]

function serveEventPage(request: IncomingMessage, _response: ServerResponse, next: () => void) {
  const [pathname, query] = (request.url || '/').split('?')
  const page = pathname.replace(/^\/|\/$/g, '')
  if (eventPages.includes(page)) request.url = `/${page}/index.html${query ? `?${query}` : ''}`
  next()
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    legalPages(),
    {
      name: 'event-pages',
      // Production nginx serves /events/<event>/<page> from its directory index; do the same in dev and preview.
      configureServer: (server) => void server.middlewares.use(serveEventPage),
      configurePreviewServer: (server) => void server.middlewares.use(serveEventPage)
    },
    {
      name: 'docs-static-preview',
      configurePreviewServer(server) {
        server.middlewares.use((request, response, next) => {
          const pathname = new URL(request.url || '/', 'http://localhost').pathname
          if (!pathname.startsWith('/docs/')) return next()
          let file: string
          try {
            file = path.resolve('dist', `.${decodeURIComponent(pathname)}`)
          } catch {
            response.statusCode = 400
            return response.end('Bad request')
          }
          const docsRoot = path.resolve('dist/docs')
          if ((file === docsRoot || file.startsWith(`${docsRoot}${path.sep}`)) && existsSync(file)) {
            if (statSync(file).isFile() || existsSync(path.join(file, 'index.html'))) return next()
          }
          response.statusCode = 404
          response.setHeader('Content-Type', 'text/html; charset=utf-8')
          response.end(readFileSync(path.join(docsRoot, '404.html')))
        })
      }
    }
  ],
  build: {
    rollupOptions: {
      input: Object.fromEntries([
        ['main', path.resolve(__dirname, 'index.html')],
        ['legal', path.resolve(__dirname, 'legal.html')],
        ...eventPages.map((page) => [page.replaceAll('/', '-'), path.resolve(__dirname, page, 'index.html')])
      ])
    }
  },
  preview: { proxy: publicAPIProxy },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  server: {
    proxy: {
      '/docs': { target: 'http://127.0.0.1:3001', changeOrigin: true, ws: true },
      ...publicAPIProxy
    }
  }
})
