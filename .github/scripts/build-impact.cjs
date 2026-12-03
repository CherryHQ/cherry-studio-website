const { execFileSync } = require('node:child_process')
const { appendFileSync, readFileSync } = require('node:fs')
const { matchesGlob } = require('node:path')

const buildChecks = new Set([
  '.github/workflows/website.yml',
  '.github/scripts/build-impact.cjs',
  '.github/scripts/smoke-container.sh'
])
const ignoredPaths = [
  '*.md',
  'docs-site/README.md',
  'deploy/**',
  '.github/**',
  '.vscode/**',
  '.claude/**',
  '.conductor/**',
  '.context/**'
]

function isBuildInput(file) {
  if (typeof file !== 'string' || !file) throw new Error('Invalid changed path')
  // Only known internal paths are skipped; everything else builds by default.
  return buildChecks.has(file) || !ignoredPaths.some((pattern) => matchesGlob(file, pattern))
}

function shouldBuild({ eventName, event, ref, sha, cwd = process.cwd() }) {
  // Every main push can cancel a release, so it must build the full snapshot.
  if (eventName === 'workflow_dispatch' || (eventName === 'push' && ref === 'refs/heads/main')) return true
  const git = (args, input) => execFileSync('git', args, { cwd, input, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 })
  const commit = (value) => {
    if (!/^[a-f0-9]{40}$/.test(value)) throw new Error('Invalid comparison commit')
    return value
  }
  let range
  if (eventName === 'pull_request') {
    range = [`${commit(event.pull_request.base.sha)}...${commit(event.pull_request.head.sha)}`]
  } else if (eventName === 'push') {
    const before = commit(event.before)
    const base = /^0+$/.test(before) ? git(['hash-object', '-w', '-t', 'tree', '--stdin'], '').trim() : before
    range = [base, commit(sha)]
  } else {
    throw new Error(`Unsupported build event: ${eventName}`)
  }
  // No rename detection: both the old and new paths must participate in the filter.
  const files = git(['diff', '--name-only', '--no-renames', '-z', ...range, '--'])
    .split('\0')
    .filter(Boolean)
  return files.some(isBuildInput)
}

module.exports = { isBuildInput, shouldBuild }
if (require.main === module) {
  try {
    const build = shouldBuild({
      eventName: process.env.GITHUB_EVENT_NAME,
      event: JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8')),
      ref: process.env.GITHUB_REF,
      sha: process.env.GITHUB_SHA
    })
    appendFileSync(process.env.GITHUB_OUTPUT, `build=${build}\n`)
    console.log(
      build ? 'Build required: main push, manual run or build inputs changed' : 'Checks only: internal changes'
    )
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
