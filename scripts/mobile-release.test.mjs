import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  isMobileRelease,
  isValidMobileApkUrl,
  parseMobileRelease,
  selectLatestMobileRelease
} from '../src/utils/mobileRelease.ts'

const gitcodeSource = { name: 'GitCode', downloadOrigin: 'https://gitcode.com' }
const githubSource = { name: 'GitHub', downloadOrigin: 'https://github.com' }

test('parses GitCode releases using created_at and attach assets', () => {
  const older = {
    tag_name: 'v0.6.5',
    release_status: 'none',
    prerelease: false,
    created_at: '2026-12-03T20:13:00+08:00',
    body: '# Cherry Studio 0.6.5',
    assets: [
      {
        name: 'cherry-studio-0.6.5-android.apk',
        type: 'attach',
        browser_download_url:
          'https://gitcode.com/CherryHQ/cherry-studio-app/releases/download/v0.6.5/cherry-studio-0.6.5-android.apk'
      }
    ]
  }
  const latest = {
    tag_name: 'v0.7.0',
    release_status: 'latest',
    prerelease: false,
    created_at: '2026-12-04T22:32:36+08:00',
    body: '# Cherry Studio 0.7.0\n\n## 功能\n- 桌面连接',
    assets: [
      {
        name: 'v0.7.0.zip',
        type: 'source',
        browser_download_url: 'https://raw.gitcode.com/CherryHQ/cherry-studio-app/archive/refs/heads/v0.7.0.zip'
      },
      {
        name: 'cherry-studio-0.7.0-android.apk',
        type: 'source',
        browser_download_url:
          'https://gitcode.com/CherryHQ/cherry-studio-app/releases/download/v0.7.0/cherry-studio-0.7.0-android.apk'
      },
      {
        name: 'cherry-studio-0.7.0-android.apk',
        type: 'attach',
        browser_download_url:
          'https://gitcode.com/CherryHQ/cherry-studio-app/releases/download/v0.7.0/cherry-studio-0.7.0-android.apk'
      }
    ]
  }

  const result = selectLatestMobileRelease([older, latest], gitcodeSource)
  assert.ok(result)
  assert.equal(result.version, 'v0.7.0')
  assert.equal(result.cleanVersion, '0.7.0')
  assert.equal(result.publishedAtMs, Date.parse('2026-12-04T22:32:36+08:00'))
  assert.equal(result.publishedAt, new Date(result.publishedAtMs).toLocaleDateString())
  assert.equal(result.changelog, '## 功能\n- 桌面连接')
  assert.equal(result.prerelease, false)
  assert.equal(
    result.apkUrl,
    'https://gitcode.com/CherryHQ/cherry-studio-app/releases/download/v0.7.0/cherry-studio-0.7.0-android.apk'
  )
})

test('parses GitHub releases using published_at without requiring asset.type', () => {
  const release = parseMobileRelease(
    {
      tag_name: 'v0.7.0',
      draft: false,
      prerelease: false,
      created_at: '2026-12-04T13:34:01Z',
      published_at: '2026-12-04T14:35:03Z',
      body: '# Cherry Studio 0.7.0',
      assets: [
        {
          name: 'SHA256SUMS',
          browser_download_url: 'https://github.com/CherryHQ/cherry-studio-app/releases/download/v0.7.0/SHA256SUMS'
        },
        {
          name: 'cherry-studio-0.7.0-android.apk',
          browser_download_url:
            'https://github.com/CherryHQ/cherry-studio-app/releases/download/v0.7.0/cherry-studio-0.7.0-android.apk'
        }
      ]
    },
    githubSource
  )

  assert.ok(release)
  assert.equal(release.version, 'v0.7.0')
  assert.equal(release.publishedAtMs, Date.parse('2026-12-04T14:35:03Z'))
  assert.equal(release.prerelease, false)
  assert.equal(
    release.apkUrl,
    'https://github.com/CherryHQ/cherry-studio-app/releases/download/v0.7.0/cherry-studio-0.7.0-android.apk'
  )
})

test('skips drafts, non-semver tags, and releases missing an APK attachment', () => {
  const draft = {
    tag_name: 'v0.8.0',
    draft: true,
    published_at: '2026-12-10T10:00:00Z',
    assets: [
      {
        name: 'cherry-studio-0.8.0-android.apk',
        browser_download_url:
          'https://github.com/CherryHQ/cherry-studio-app/releases/download/v0.8.0/cherry-studio-0.8.0-android.apk'
      }
    ]
  }
  const gitcodeDraft = {
    tag_name: 'v0.8.0',
    release_status: 'draft',
    created_at: '2026-12-10T10:00:00Z',
    assets: [
      {
        name: 'cherry-studio-0.8.0-android.apk',
        type: 'attach',
        browser_download_url:
          'https://gitcode.com/CherryHQ/cherry-studio-app/releases/download/v0.8.0/cherry-studio-0.8.0-android.apk'
      }
    ]
  }
  const legacy = {
    tag_name: 'android-2026-09',
    published_at: '2026-12-09T10:00:00Z',
    assets: [
      {
        name: 'cherry.apk',
        browser_download_url:
          'https://github.com/CherryHQ/cherry-studio-app/releases/download/android-2026-09/cherry.apk'
      }
    ]
  }
  const pendingApk = {
    tag_name: 'v0.7.5',
    published_at: '2026-12-08T10:00:00Z',
    assets: [
      {
        name: 'SHA256SUMS',
        browser_download_url: 'https://github.com/CherryHQ/cherry-studio-app/releases/download/v0.7.5/SHA256SUMS'
      }
    ]
  }
  const valid = {
    tag_name: 'v0.7.0',
    published_at: '2026-12-04T14:35:03Z',
    assets: [
      {
        name: 'cherry-studio-0.7.0-android.apk',
        browser_download_url:
          'https://github.com/CherryHQ/cherry-studio-app/releases/download/v0.7.0/cherry-studio-0.7.0-android.apk'
      }
    ]
  }

  assert.equal(selectLatestMobileRelease([draft, legacy, pendingApk, valid], githubSource)?.version, 'v0.7.0')
  assert.equal(parseMobileRelease(gitcodeDraft, gitcodeSource), null)
  assert.equal(selectLatestMobileRelease('invalid', githubSource), null)
})

test('normalizes tags without leading v and detects prereleases', () => {
  const noPrefix = parseMobileRelease(
    {
      tag_name: '0.7.1',
      published_at: '2026-12-05T10:00:00Z',
      assets: [
        {
          name: 'cherry-studio-0.7.1-android.apk',
          browser_download_url:
            'https://github.com/CherryHQ/cherry-studio-app/releases/download/0.7.1/cherry-studio-0.7.1-android.apk'
        }
      ]
    },
    githubSource
  )
  assert.ok(noPrefix)
  assert.equal(noPrefix.version, 'v0.7.1')
  assert.equal(noPrefix.cleanVersion, '0.7.1')
  assert.equal(noPrefix.prerelease, false)
  assert.equal(noPrefix.changelog, '')

  const suffixBeta = parseMobileRelease(
    {
      tag_name: 'v0.8.0-beta.1',
      prerelease: false,
      published_at: '2026-12-06T10:00:00Z',
      assets: [
        {
          name: 'cherry-studio-0.8.0-beta.1-android.apk',
          browser_download_url:
            'https://github.com/CherryHQ/cherry-studio-app/releases/download/v0.8.0-beta.1/cherry-studio-0.8.0-beta.1-android.apk'
        }
      ]
    },
    githubSource
  )
  assert.ok(suffixBeta)
  assert.equal(suffixBeta.prerelease, true)

  const flagBeta = parseMobileRelease(
    {
      tag_name: 'v0.8.0',
      prerelease: true,
      published_at: '2026-12-06T10:00:00Z',
      assets: [
        {
          name: 'cherry-studio-0.8.0-android.apk',
          browser_download_url:
            'https://github.com/CherryHQ/cherry-studio-app/releases/download/v0.8.0/cherry-studio-0.8.0-android.apk'
        }
      ]
    },
    githubSource
  )
  assert.ok(flagBeta)
  assert.equal(flagBeta.prerelease, true)

  const gitcodePre = parseMobileRelease(
    {
      tag_name: 'v0.8.0',
      prerelease: false,
      release_status: 'pre',
      created_at: '2026-12-06T10:00:00Z',
      assets: [
        {
          name: 'cherry-studio-0.8.0-android.apk',
          type: 'attach',
          browser_download_url:
            'https://gitcode.com/CherryHQ/cherry-studio-app/releases/download/v0.8.0/cherry-studio-0.8.0-android.apk'
        }
      ]
    },
    gitcodeSource
  )
  assert.ok(gitcodePre)
  assert.equal(gitcodePre.prerelease, true)
})

test('prefers stable releases over newer prereleases and falls back to prereleases when none are stable', () => {
  const newerBeta = {
    tag_name: 'v0.8.0-beta.1',
    prerelease: false,
    published_at: '2026-12-10T10:00:00Z',
    assets: [
      {
        name: 'cherry-studio-0.8.0-beta.1-android.apk',
        browser_download_url:
          'https://github.com/CherryHQ/cherry-studio-app/releases/download/v0.8.0-beta.1/cherry-studio-0.8.0-beta.1-android.apk'
      }
    ]
  }
  const newerFlaggedPre = {
    tag_name: 'v0.8.0',
    prerelease: true,
    published_at: '2026-12-09T10:00:00Z',
    assets: [
      {
        name: 'cherry-studio-0.8.0-android.apk',
        browser_download_url:
          'https://github.com/CherryHQ/cherry-studio-app/releases/download/v0.8.0/cherry-studio-0.8.0-android.apk'
      }
    ]
  }
  const latestStable = {
    tag_name: 'v0.7.0',
    prerelease: false,
    published_at: '2026-12-04T14:35:03Z',
    assets: [
      {
        name: 'cherry-studio-0.7.0-android.apk',
        browser_download_url:
          'https://github.com/CherryHQ/cherry-studio-app/releases/download/v0.7.0/cherry-studio-0.7.0-android.apk'
      }
    ]
  }

  const selected = selectLatestMobileRelease([newerBeta, newerFlaggedPre, latestStable], githubSource)
  assert.equal(selected?.version, 'v0.7.0')
  assert.equal(selected?.prerelease, false)

  const gitcodeLatestPre = {
    tag_name: 'v0.8.0',
    prerelease: false,
    release_status: 'pre',
    created_at: '2026-12-10T10:00:00+08:00',
    assets: [
      {
        name: 'cherry-studio-0.8.0-android.apk',
        type: 'attach',
        browser_download_url:
          'https://gitcode.com/CherryHQ/cherry-studio-app/releases/download/v0.8.0/cherry-studio-0.8.0-android.apk'
      }
    ]
  }
  const gitcodeStable = {
    tag_name: 'v0.7.0',
    prerelease: false,
    release_status: 'latest',
    created_at: '2026-12-04T22:32:36+08:00',
    assets: [
      {
        name: 'cherry-studio-0.7.0-android.apk',
        type: 'attach',
        browser_download_url:
          'https://gitcode.com/CherryHQ/cherry-studio-app/releases/download/v0.7.0/cherry-studio-0.7.0-android.apk'
      }
    ]
  }
  assert.equal(selectLatestMobileRelease([gitcodeLatestPre, gitcodeStable], gitcodeSource)?.version, 'v0.7.0')

  const onlyPrereleases = selectLatestMobileRelease([newerFlaggedPre, newerBeta], githubSource)
  assert.equal(onlyPrereleases?.version, 'v0.8.0-beta.1')
  assert.equal(onlyPrereleases?.prerelease, true)
})

test('strips leading version headings cleanly without touching other content', () => {
  const withCrlf = parseMobileRelease(
    {
      tag_name: 'v0.6.4',
      published_at: '2026-11-30T11:33:18Z',
      body: '# Cherry Studio v0.6.4\r\n\r\n## Features\r\n- Desktop agents',
      assets: [
        {
          name: 'cherry-studio-0.6.4-android.apk',
          browser_download_url:
            'https://github.com/CherryHQ/cherry-studio-app/releases/download/v0.6.4/cherry-studio-0.6.4-android.apk'
        }
      ]
    },
    githubSource
  )
  assert.equal(withCrlf?.changelog, '## Features\r\n- Desktop agents')

  const withoutH1 = parseMobileRelease(
    {
      tag_name: 'v0.6.4',
      published_at: '2026-11-30T11:33:18Z',
      body: '## Features\n- Desktop agents',
      assets: [
        {
          name: 'cherry-studio-0.6.4-android.apk',
          browser_download_url:
            'https://github.com/CherryHQ/cherry-studio-app/releases/download/v0.6.4/cherry-studio-0.6.4-android.apk'
        }
      ]
    },
    githubSource
  )
  assert.equal(withoutH1?.changelog, '## Features\n- Desktop agents')

  const nonVersionH1 = parseMobileRelease(
    {
      tag_name: 'v0.6.4',
      published_at: '2026-11-30T11:33:18Z',
      body: '# Release Highlights\n\n## Features\n- Desktop agents',
      assets: [
        {
          name: 'cherry-studio-0.6.4-android.apk',
          browser_download_url:
            'https://github.com/CherryHQ/cherry-studio-app/releases/download/v0.6.4/cherry-studio-0.6.4-android.apk'
        }
      ]
    },
    githubSource
  )
  assert.equal(nonVersionH1?.changelog, '# Release Highlights\n\n## Features\n- Desktop agents')
})

test('rejects invalid APK URLs and validates cached MobileRelease objects', () => {
  const validUrl = 'https://github.com/CherryHQ/cherry-studio-app/releases/download/v0.7.0/cherry-studio-0.7.0-android.apk'
  const rejectedUrls = [
    validUrl.replace('https://github.com', 'https://gitcode.com'),
    validUrl.replace('https://github.com', 'http://github.com'),
    validUrl.replace('/CherryHQ/', '/other-owner/'),
    validUrl.replace('.apk', '.exe'),
    `${validUrl}?foo=bar`,
    `${validUrl}#hash`,
    'https://user:pass@github.com/CherryHQ/cherry-studio-app/releases/download/v0.7.0/cherry-studio-0.7.0-android.apk',
    'not-a-url'
  ]

  assert.equal(isValidMobileApkUrl(validUrl, 'https://github.com'), true)
  for (const badUrl of rejectedUrls) {
    assert.equal(isValidMobileApkUrl(badUrl, 'https://github.com'), false, badUrl)
    const parsed = parseMobileRelease(
      {
        tag_name: 'v0.7.0',
        published_at: '2026-12-04T14:35:03Z',
        assets: [{ name: 'cherry-studio-0.7.0-android.apk', browser_download_url: badUrl }]
      },
      githubSource
    )
    assert.equal(parsed, null, badUrl)
  }

  const mismatchPathUrl =
    'https://github.com/CherryHQ/cherry-studio-app/releases/download/v0.6.5/cherry-studio-0.7.0-android.apk'
  assert.equal(
    parseMobileRelease(
      {
        tag_name: 'v0.7.0',
        published_at: '2026-12-04T14:35:03Z',
        assets: [{ name: 'cherry-studio-0.7.0-android.apk', browser_download_url: mismatchPathUrl }]
      },
      githubSource
    ),
    null
  )

  const cached = {
    version: 'v0.7.0',
    cleanVersion: '0.7.0',
    publishedAt: '12/4/2026',
    publishedAtMs: Date.parse('2026-12-04T14:35:03Z'),
    changelog: '# Cherry Studio 0.7.0',
    prerelease: false,
    apkUrl: validUrl
  }

  assert.equal(isMobileRelease(cached, 'https://github.com'), true)
  assert.equal(isMobileRelease(cached, 'https://gitcode.com'), false)
  assert.equal(isMobileRelease({ ...cached, version: '0.7.0' }, 'https://github.com'), false)
  assert.equal(isMobileRelease({ ...cached, cleanVersion: '0.7.1' }, 'https://github.com'), false)
  assert.equal(isMobileRelease({ ...cached, publishedAtMs: Number.NaN }, 'https://github.com'), false)
  assert.equal(isMobileRelease({ ...cached, prerelease: 'no' }, 'https://github.com'), false)
  assert.equal(isMobileRelease(null, 'https://github.com'), false)
})
