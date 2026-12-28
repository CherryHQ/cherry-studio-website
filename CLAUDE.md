# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is the official website for Cherry Studio - a React + TypeScript + Vite application with i18n support. The site serves as a marketing and download portal for the Cherry Studio desktop application, featuring homepage, download page, theme showcase, careers, and enterprise edition information.

## Development Commands

```bash
# Start development server with HMR
pnpm dev

# Build for production (TypeScript compilation + Vite build)
pnpm build

# Format code with Biome
pnpm format

# Lint code with Biome
pnpm lint

# Run both format and lint checks with Biome
pnpm check

# Preview production build locally
pnpm preview

# Build and deploy to remote server
pnpm release
```

## Project Architecture

### Routing Structure

The application uses React Router v7 with these routes:

- `/` - Home page ([src/pages/home-agents/index.tsx](src/pages/home-agents/index.tsx))
- `/download` - Download page with auto-detection and version info ([src/pages/download/index.tsx](src/pages/download/index.tsx))
- `/theme` - Theme showcase ([src/pages/theme/index.tsx](src/pages/theme/index.tsx))
- `/enterprise` - Enterprise edition information ([src/pages/enterprise/index.tsx](src/pages/enterprise/index.tsx))
- `/careers` - Careers page ([src/pages/careers/index.tsx](src/pages/careers/index.tsx))

All routes are defined in [src/App.tsx](src/App.tsx) with a shared header and ThemeProvider context.

Event pages are standalone static pages, not app routes: each page is its own Vite HTML entry (`events/<date-city>/<page>/index.html` at the repo root, listed in `eventPages` in [vite.config.ts](vite.config.ts)) built to `dist/events/<date-city>/<page>/index.html`, with a small `main.tsx` entry and all code for one event in `src/pages/events/<date-city>/` (own Tailwind entry `event.css`, excluded from `src/index.css`). They are Chinese-only mobile pages with copy kept in the page files instead of the i18n bundles. The 12.27 deck (`public/events/2026-12-27-shanghai/deck/`) is the exception: prebuilt static output copied as is and listed in `staticEventPages`; its source is not in this repo. Nginx serves `/events/<date-city>/<page>` from the directory index without a redirect; Cloudflare static assets redirect it to the trailing-slash URL. Their APIs are Ops routes (`/api/events/<slug>/...`) proxied same-origin like the other public routes; that proxy and any temporary QR-link redirects are mirrored in `nginx.conf` and `scripts/website-worker.mjs`.

The 12.27 photo wall (`events/2026-12-27-shanghai/photos/index.html`) is one hand-editable HTML file without a React entry, like the status page. Its photos are in `public/events/2026-12-27-shanghai/photos/` and keep their names and full size: `DSC….webp` is the full size, `DSC…-s.webp` the preview and `DSC…-m.webp` the middle size of the three widest ones. To take a photo down, delete its line in the page and its files.

The behind-the-scenes article (`events/2026-12-27-shanghai/behind/index.html`) is also one hand-editable HTML file. Its pictures, clips (H.264, so that every phone plays them) and skill ZIPs are in `public/events/2026-12-27-shanghai/behind/`. The full text of each skill is repeated in the page for copying: change it together with its ZIP and with `event-skills.zip`, which holds all six.

The written talks (`events/2026-12-27-shanghai/talks/index.html`) are one hand-editable HTML file as well, with their pictures in `public/events/2026-12-27-shanghai/talks/`.

### Internationalization (i18n)

The project uses i18next with domain-based language selection:

- Configuration: [src/i18n/index.ts](src/i18n/index.ts)
- Supported languages: `en-US`, `zh-CN`
- Translation files: [src/i18n/lang/en.json](src/i18n/lang/en.json), [src/i18n/lang/zh.json](src/i18n/lang/zh.json)
- Production domains are fixed: `cherryai.com.cn` uses `zh-CN`, `cherryai.com` uses `en-US`
- Local and non-fixed-domain language is controlled with `VITE_SITE_LOCALE=zh|en`
- Automatically updates `<html lang>` attribute on language change

When adding new translatable strings, add them to both language files.

### Version & Download Management

The [useVersionData](src/hooks/useVersionData.ts) hook is central to download functionality:

- Fetches the stable website release from `https://releases.cherryai.com.cn`
- Keeps `/download/v1` on the latest safe V1 website publication by requesting `https://releases.cherryai.com.cn/?major=1`
- Uses the website stable release for `/`, `/download`, and `/download/v2`; `/download/v2` additionally requires major version 2 or newer
- Auto-generates download URLs for all platforms and architectures
- Provides structured download groups for Windows, macOS, and Linux
- Download buttons use the validated mirror URLs returned by the release service; the website region selects GitCode for China and GitHub overseas

Platform detection is handled by [src/utils/systemDetection.ts](src/utils/systemDetection.ts):

- Detects user's OS and architecture
- Returns appropriate download links
- Hides download buttons on mobile devices

### Data Fetching

Community channel data (QQ groups and WeChat QR codes) is fetched from:

- Base URL: `/api/configs?product=website`
- API function: `fetchChannelData()` in [src/assets/js/data.ts](src/assets/js/data.ts)
- Used in JoinCommunity component to display social links

## Code Style & Linting

This project uses **Biome** for formatting and linting (not ESLint/Prettier).

### Biome Configuration ([biome.json](biome.json))

**Formatter settings:**
- 2-space indentation
- 120 character line width
- Single quotes
- Semicolons as needed (omit when possible)
- No trailing commas
- Brackets on same line

**Import organization:**
- Imports are auto-organized into groups: Node builtins → External packages → Blank line → Aliases/relative paths

Run `pnpm check` before committing to format and lint in one step.

## Path Aliases

The `@` alias points to the `src` directory:

- Configured in [vite.config.ts:11](vite.config.ts#L11) and [tsconfig.json](tsconfig.json)
- Use `@/` for all absolute imports within src

Example:

```typescript
import { fetchChannelData } from '@/assets/js/data'
import { PaperNavigation } from '@/pages/home-agents/PaperNavigation'
```

## Development Proxy

Public website API requests are proxied to `OPS_API_TARGET` (default `http://localhost:3388`) in development and preview. Production Nginx (and the Cloudflare worker) forward only the CAPTCHA challenge (`GET /api/captcha/challenge`), public config, theme, theme-submission, tutorial-request (`POST /api/website/tutorial-requests`) event-signup (`/api/events/<slug>/register`) and on-site survey (`/api/events/<slug>/survey`) routes to Ops.

## Styling Approach

**Primary styling method (REQUIRED for all new code):**

- ✅ Use Tailwind CSS v4 classes directly in components
- ✅ Use `cn()` utility from [src/lib/utils.ts](src/lib/utils.ts) for conditional class merging

**Legacy code (do NOT use for new development):**

- ❌ CSS modules in [src/assets/css/module-css/](src/assets/css/module-css/)
- ❌ Styled Components (v6)
- ❌ Separate CSS files

**Other styling tools:**

- Custom icon font (icomoon) for UI icons

**Example:**

```tsx
// Good - Use Tailwind classes
<div className={cn("flex items-center gap-4", isActive && "bg-blue-500")}>

// Bad - Don't use styled-components or CSS modules
import styled from 'styled-components'
import styles from './styles.module.css'
```

## Asset Organization

- Provider logos: [src/assets/images/provider_logo/](src/assets/images/provider_logo/)
- Feature icons: [src/assets/images/icons/](src/assets/images/icons/)
- Background images: [src/assets/images/background/](src/assets/images/background/)
- Static resources: [src/assets/images/resource/](src/assets/images/resource/)

## Deployment

The `pnpm release` command builds and deploys to production via rsync:

- Target server: `tencent.vm`
- Destination: `/opt/1panel/apps/openresty/openresty/www/sites/cherry-ai.com/index`
- Flags: `-rvztl --delete` (recursive, verbose, compressed, preserve timestamps/symlinks, delete extraneous files)

Only run this command if you have proper SSH access to the production server.

## Documentation site (`/docs`)

- `docs-site/` is an isolated Fumadocs + Next.js static-export workspace (React 19); the marketing app remains React 18 + Vite.
- `pnpm dev` compiles local documentation, watches content changes and starts both apps; `pnpm dev:website` starts only Vite. Vite forwards `/docs` to the docs dev server on port 3001.
- Edit `docs-site/content/` here or `website-docs/content/` in `CherryHQ/cherry-studio`. After activation, the desktop coordinator propagates main-branch changes through reviewable synchronization PRs. The shared set includes content, locales.json, page-aliases.json and the optional legacy shadowed-baseline.json. Preserve independent edits and resolve conflicts; never overwrite a peer directory. `pnpm docs:generate` compiles local content; never edit generated output. See docs-site/README.md for the activation boundary.
- Keep both languages in sync: every content change under `docs-site/content/` must be applied to `docs-site/content/i18n/english/` as well, including both `SUMMARY.md` files. The Chinese and international versions may differ in feature availability, so do not translate literally — check the current product (or ask the maintainer) before copying, changing or removing content in either language.
- Both `pnpm build:cn` and `pnpm build:en` produce the complete website plus `dist/docs`. Always deploy the complete artifact, since release uses `rsync --delete`.
- Documentation languages use `/docs/<locale>/` independently of the marketing site's fixed domain language. `locales.json` defines languages and `page-aliases.json` maps renamed source paths.
- Run `pnpm docs:test` for content-conversion regressions. Inspect `docs-site/generated/report.json` for local source defects. Unknown GitBook tags fail generation.
- Details and hosting requirements: `docs-site/README.md`.
