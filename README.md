# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react/README.md) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type aware lint rules:

- Configure the top-level `parserOptions` property like this:

```js
export default tseslint.config({
  languageOptions: {
    // other options...
    parserOptions: {
      project: ['./tsconfig.node.json', './tsconfig.app.json'],
      tsconfigRootDir: import.meta.dirname,
    },
  },
})
```

- Replace `tseslint.configs.recommended` to `tseslint.configs.recommendedTypeChecked` or `tseslint.configs.strictTypeChecked`
- Optionally add `...tseslint.configs.stylisticTypeChecked`
- Install [eslint-plugin-react](https://github.com/jsx-eslint/eslint-plugin-react) and update the config:

```js
// eslint.config.js
import react from 'eslint-plugin-react'

export default tseslint.config({
  // Set the react version
  settings: { react: { version: '18.3' } },
  plugins: {
    // Add the react plugin
    react,
  },
  rules: {
    // other rules...
    // Enable its recommended rules
    ...react.configs.recommended.rules,
    ...react.configs['jsx-runtime'].rules,
  },
})
```

## Documentation site

The Fumadocs documentation is published under `/docs` and built with the website. See [docs-site/README.md](docs-site/README.md) for local development, editing local content in `docs-site/content/`, languages, and deployment.

Cloudflare branch previews support `?locale=zh` and `?locale=en` on marketing pages (for example, `/subscription?locale=zh`). The choice persists within the preview tab, and the language selector stays on that preview. Production domains keep their fixed language.

## Articles

The article series lives at `/resources/articles/`, with individual articles at `/resources/articles/<slug>`.
Chinese and English Markdown sources are in `src/content/compare/`. Update both languages when editing an article.
The Vite app and `scripts/finalize-static-site.mjs` share those sources for client rendering and static HTML,
including canonical URLs, language alternates, structured data and the sitemap.

Published `/compare/<slug>` links redirect to the new paths through `nginx.conf` in the container and
`public/_redirects` on Cloudflare. The build also emits static redirect pages for other hosts.

## Video tutorials

Run `pnpm videos:sync` to refresh both Bilibili series on `/resources/videos/`. Review the generated
`src/pages/resources/videos/catalog.json` and `public/images/videos/` together. Add titles by BVID under
`videos.titles` in both `src/i18n/lang/zh.json` and `src/i18n/lang/en.json`. Until translated, new videos
fall back to their original title.
Sync downloads Bilibili covers only for missing files, preserving custom artwork. To replace a cover,
save an 800 × 450 WebP as `public/images/videos/<BVID>.webp`.
The website build uses these local files without contacting Bilibili.

### Tutorial requests

Use `submitTutorialRequest` from `src/pages/resources/videos/tutorialRequest.ts`. It posts JSON to
`/api/website/tutorial-requests` on the current origin. Deploy the Ops handler before enabling the form.

```json
{
  "product": "desktop",
  "topic": "How do I use a local knowledge base?",
  "details": "I have already imported a PDF.",
  "email": "reader@example.org"
}
```

Only `topic` is required (1–120 characters after trimming). Product defaults to `desktop` and also accepts
`enterprise`, `mobile` and `other`. Details allow up to 500 characters. A blank email opts out of notifications.
Keep all fields in the request body. Both production proxies limit bodies to 64 KiB.

Clear the draft only on `saved` (HTTP 200 with `{"ok":true}`). Show field errors for `invalid_product`,
`invalid_topic`, `invalid_details` and `invalid_email`. Preserve the draft for retry on `rate_limited` or `failed`.
The endpoint returns no records or tracking IDs. Submission does not send an email or trigger a video sync.

## Browser caching

Cloudflare Pages uses `public/_headers` (copied into `dist/_headers`); the container uses `nginx.conf`. HTML, documentation RSC payloads, search indexes, and fixed-name files must revalidate on every request. Only fingerprinted files in `/assets/`, `/docs/_next/static/`, and `/docs/content-assets/` receive a one-year immutable cache. Keep fixed-name public resources outside those directories. The build fingerprints the blocking theme initializer as well.

Pages already defaults to `public, max-age=0, must-revalidate` for other files. Do not override this with a site-wide browser TTL or a Cache Everything rule in the CDN dashboard. Deploy the complete artifact, including `_headers`. A new visit fetches or validates the entry page, which references the current asset URLs; existing open tabs are not automatically reloaded. These rules do not force a network request when merely switching to an existing tab or restoring a page from browser history.

## HTTPS and browser security headers

At the Cloudflare edge, enable [Always Use HTTPS](https://developers.cloudflare.com/ssl/edge-certificates/additional-options/always-use-https/) for the English site, or use a redirect rule limited to `cherryai.com` and `www.cherryai.com` if other subdomains must still support HTTP. Verify that both hosts redirect before serving the download page and preserve the path and query string. Enable HSTS at the edge only after HTTPS coverage is verified; start with a short lifetime and do not include subdomains or preload until they have been audited. Keep the China site's HTTP-to-HTTPS redirect at its TLS edge. The Nginx container emits relative redirects so it does not downgrade HTTPS behind a TLS-terminating proxy.

The static hosts enforce framing, object and base-URL restrictions. Before enforcing a stricter script or resource policy, test it in report-only mode against marketing pages, docs, downloads and analytics on both locales.

## Container deployment

GitHub Actions validates the site and Docker image, publishes main by commit SHA, and updates the China production GitOps image by digest. Required configuration, the companion GitOps changes, activation order and rollback are documented in [deploy/README.md](deploy/README.md).
