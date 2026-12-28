#!/usr/bin/env bash
set -euo pipefail

cleanup() {
  if [ "$?" -ne 0 ]; then docker logs website-test; fi
  docker rm -f website-test >/dev/null
}
docker run --platform linux/amd64 --name website-test -d -p 127.0.0.1:8080:80 "$TEST_IMAGE" >/dev/null
trap cleanup EXIT

base=http://127.0.0.1:8080
# The published port can reset connections until Nginx finishes starting.
curl --fail --silent --show-error --retry 10 --retry-all-errors --retry-delay 1 \
  --max-time 2 --retry-max-time 15 "$base/" -o /tmp/website-home.html
grep -q '<html lang="zh-CN"' /tmp/website-home.html
# A precompressed response has a known size and must decode to the same JS.
bundle=$(grep -Eo '/assets/main-[A-Za-z0-9_-]+\.js' /tmp/website-home.html)
curl -fsS "$base$bundle" -o /tmp/website-main.js
curl -fsS -H 'Accept-Encoding: gzip' -D /tmp/website-main-headers "$base$bundle" |
  gzip -dc | cmp - /tmp/website-main.js
grep -qi '^Content-Encoding: gzip' /tmp/website-main-headers
grep -qi '^Content-Length:' /tmp/website-main-headers
grep -qi '^Vary: Accept-Encoding' /tmp/website-main-headers
curl --fail --silent --show-error "$base/.well-known/org.flathub.VerifiedApps.txt" |
  cmp - public/.well-known/org.flathub.VerifiedApps.txt
curl --fail --silent --show-error "$base/download" -o /tmp/website-download.html
grep -q '<html' /tmp/website-download.html
for locale in zh-cn en; do
  curl --fail --silent --show-error "$base/docs/$locale/" -o "/tmp/website-docs-$locale.html"
  grep -q 'docs-google-analytics' "/tmp/website-docs-$locale.html"
done
for path in /assets/does-not-exist.js /docs/does-not-exist/; do
  test "$(curl --silent --show-error -o /dev/null -w '%{http_code}' "$base$path")" = 404
done
for docs_entry in /docs /docs/; do
  curl --silent --show-error --head -H 'Host: cherryai.com.cn' "$base$docs_entry" |
    tr -d '\r' | grep -qi '^Location: /docs/zh-cn/$'
done
# Event pages are their own static HTML entries, served without a trailing-slash redirect.
for event_page in 'join:报名 · Cherry Studio' 'me:我报名了 · Cherry Studio' 'nfc:12.27 现场 · Cherry Studio' 'deck:现场 Deck · Cherry Studio'; do
  curl --fail --silent --show-error "$base/events/2026-12-27-shanghai/${event_page%%:*}" -o /tmp/website-event.html
  grep -q "<title>${event_page#*:}" /tmp/website-event.html
done
curl --fail --silent --show-error "$base/events/2026-12-27-shanghai/photos" -o /tmp/website-event.html
grep -q '<title>现场照片 · Cherry Studio' /tmp/website-event.html
curl --fail --silent --show-error --head "$base/events/2026-12-27-shanghai/photos/DSC90002.webp" |
  tr -d '\r' | grep -qi '^Content-Type: image/webp$'
curl --silent --show-error --head "$base/events/1227/photos" |
  tr -d '\r' | grep -qi '^Location: /events/2026-12-27-shanghai/photos$'
curl --fail --silent --show-error "$base/events/2026-12-27-shanghai/behind" -o /tmp/website-event.html
grep -q '<title>一场开发者开放日' /tmp/website-event.html
curl --fail --silent --show-error --head "$base/events/2026-12-27-shanghai/behind/clip-snow.mp4" |
  tr -d '\r' | grep -qi '^Content-Type: video/mp4$'
curl --silent --show-error --head "$base/events/1227/behind" |
  tr -d '\r' | grep -qi '^Location: /events/2026-12-27-shanghai/behind$'
curl --fail --silent --show-error "$base/events/2026-12-27-shanghai/talks" -o /tmp/website-event.html
grep -q '<title>端侧 AI 开发者开放日 · 分享文稿' /tmp/website-event.html
curl --silent --show-error --head "$base/events/1227/talks" |
  tr -d '\r' | grep -qi '^Location: /events/2026-12-27-shanghai/talks$'
curl --silent --show-error --head "$base/events/1227" |
  tr -d '\r' | grep -qi '^Location: /events/2026-12-27-shanghai/join$'
curl --silent --show-error --head "$base/events/1227/status" |
  tr -d '\r' | grep -qi '^Location: /events/2026-12-27-shanghai/status$'
curl --silent --show-error --head "$base/events/1227/deck" |
  tr -d '\r' | grep -qi '^Location: /events/2026-12-27-shanghai/deck$'
curl --silent --show-error --head "$base/events/2026-12-27-shanghai/recap/?from=poster" |
  tr -d '\r' | grep -qi '^Location: /events/2026-12-27-shanghai/join?from=poster$'
curl --fail --silent --show-error --head "$base/" -o /tmp/website-headers
grep -qi 'Cache-Control: public, max-age=0, must-revalidate' /tmp/website-headers
grep -qi "^Content-Security-Policy: frame-ancestors 'self'; object-src 'none'; base-uri 'self'" /tmp/website-headers
grep -qi '^X-Frame-Options: SAMEORIGIN' /tmp/website-headers
echo 'Container serves the website, both docs locales, redirects, real 404s and revalidation headers'
