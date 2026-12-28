import { existsSync, readFileSync, statSync } from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

import modelIndex from './docs-site/public/models-search/zh-cn.json'
import { legalPages } from './scripts/legal-pages'
import { websiteImages } from './scripts/website-images'
import { summarizeChinaModels } from './src/content/chinaModels'

const chinaModels = summarizeChinaModels(modelIndex)
if (!chinaModels) throw new Error('Missing domestic models in the local model index')

const publicAPIProxy = {
  '^/api/captcha/challenge(?:[?]|$)': {
    target: process.env.OPS_API_TARGET || 'http://localhost:3388',
    changeOrigin: false
  },
  '/api/configs': { target: process.env.OPS_API_TARGET || 'http://localhost:3388', changeOrigin: false },
  '/api/website/': { target: process.env.OPS_API_TARGET || 'http://localhost:3388', changeOrigin: false },
  '/api/events/': { target: process.env.OPS_API_TARGET || 'http://localhost:3388', changeOrigin: false }
}

// Standalone event pages: their own HTML entries, emitted as dist/events/<event>/<page>/index.html.
const eventPages = [
  'events/2026-12-27-shanghai/join',
  'events/2026-12-27-shanghai/me',
  'events/2026-12-27-shanghai/go',
  'events/2026-12-27-shanghai/photos',
  'events/2026-12-27-shanghai/behind',
  'events/2026-12-27-shanghai/talks',
  'events/2026-12-27-shanghai/status',
  'events/2026-12-27-shanghai/nfc'
]
// Prebuilt event pages under public/: copied as they are, not Vite entries.
const staticEventPages = ['events/2026-12-27-shanghai/deck']

function serveEventPage(request: IncomingMessage, _response: ServerResponse, next: () => void) {
  const [pathname, query] = (request.url || '/').split('?')
  const page = pathname.replace(/^\/|\/$/g, '')
  if ([...eventPages, ...staticEventPages].includes(page))
    request.url = `/${page}/index.html${query ? `?${query}` : ''}`
  next()
}

// https://vite.dev/config/
export default defineConfig({
  // Embed the compact summary for first paint and offline use, not the full model index.
  define: { __CHINA_MODEL_SNAPSHOT__: JSON.stringify(chinaModels) },
  plugins: [
    react(),
    tailwindcss(),
    legalPages(),
    websiteImages(),
    {
      name: 'event-pages',
      // Production nginx serves /events/<event>/<page> from its directory index; do the same in dev and preview.
      configureServer: (server) => void server.middlewares.use(serveEventPage),
      configurePreviewServer: (server) => void server.middlewares.use(serveEventPage)
    },
    {
      name: 'docs-static-preview',
      configurePreviewServer(server) {
        // Validate docs against the same build Vite serves, including custom --outDir previews.
        const { root, environments } = server.config
        const outDir = path.resolve(root, environments.client.build.outDir)
        const docsRoot = path.join(outDir, 'docs')
        const notFound = path.join(docsRoot, '404.html')
        server.middlewares.use((request, response, next) => {
          const pathname = new URL(request.url || '/', 'http://localhost').pathname
          if (!pathname.startsWith('/docs/')) return next()
          let file: string
          try {
            file = path.resolve(outDir, `.${decodeURIComponent(pathname)}`)
          } catch {
            response.statusCode = 400
            return response.end('Bad request')
          }
          if ((file === docsRoot || file.startsWith(`${docsRoot}${path.sep}`)) && existsSync(file)) {
            if (statSync(file).isFile() || existsSync(path.join(file, 'index.html'))) return next()
          }
          response.statusCode = 404
          response.setHeader('Content-Type', 'text/html; charset=utf-8')
          response.end(existsSync(notFound) ? readFileSync(notFound) : 'Not found')
        })
      }
    }
  ],
  preview: { proxy: publicAPIProxy },
  build: {
    rollupOptions: {
      input: Object.fromEntries([
        ['main', path.resolve(__dirname, 'index.html')],
        ['legal', path.resolve(__dirname, 'legal.html')],
        ...eventPages.map((page) => [page.replaceAll('/', '-'), path.resolve(__dirname, page, 'index.html')])
      ]),
      output: {
        // Keep stable dependencies cached across homepage and translation updates.
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          analytics: ['posthog-js']
        }
      }
    }
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/docs': { target: 'http://127.0.0.1:3001', changeOrigin: true, ws: true },
      ...publicAPIProxy
    }
  }
})
