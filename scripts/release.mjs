// Checks everything, sets the next version and pushes it. GitHub then makes the
// tag, the release and the image. With --dry-run nothing is changed or pushed.

import { execFileSync, spawn } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline/promises'

const BRANCH = 'main'
const UPSTREAM = `origin/${BRANCH}`
const PACKAGE_FILE = new URL('../package.json', import.meta.url)

const isDryRun = process.argv.includes('--dry-run')
const isTerminal = Boolean(process.stdout.isTTY)

const paint = code => text =>
  isTerminal ? `\x1b[${code}m${text}\x1b[0m` : text
const bold = paint(1)
const dim = paint(2)
const red = paint(31)
const green = paint(32)
const yellow = paint(33)

const stop = message => {
  console.error(`\n${red('✖')} ${message}\n`)
  process.exit(1)
}

const git = (...args) =>
  execFileSync('git', args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim()

const hasTag = tag => git('tag', '--list', tag) !== ''

/** The output is only shown if the command fails. */
const run = (label, command, help) =>
  new Promise(resolve => {
    const start = Date.now()
    let output = ''
    if (isTerminal) {
      process.stdout.write(`  … ${label}`)
    }
    const child = spawn(command, {
      shell: true,
      stdio: ['inherit', 'pipe', 'pipe'],
      env: { ...process.env, ...(isTerminal && { FORCE_COLOR: '1' }) },
    })
    for (const stream of [child.stdout, child.stderr]) {
      stream.on('data', chunk => {
        output += chunk
      })
    }
    child.on('close', code => {
      if (isTerminal) {
        process.stdout.write('\r\x1b[2K')
      }
      if (code !== 0) {
        console.log(`  ${red('✖')} ${label}\n\n${output.trim()}`)
        stop(help)
      }
      const seconds = ((Date.now() - start) / 1000).toFixed(1)
      console.log(`  ${green('✓')} ${label} ${dim(`${seconds}s`)}`)
      resolve()
    })
  })

const checkGit = () => {
  const branch = git('rev-parse', '--abbrev-ref', 'HEAD')
  if (branch !== BRANCH) {
    stop(`Releases are made from ${BRANCH}, and this is ${branch}.`)
  }
  try {
    git('fetch', '--quiet', '--tags', 'origin', BRANCH)
  } catch (error) {
    stop(`GitHub could not be reached.\n\n${error.stderr}`)
  }
  if (Number(git('rev-list', '--count', `HEAD..${UPSTREAM}`)) > 0) {
    stop('There are newer commits on GitHub. Pull them first.')
  }
  if (git('status', '--porcelain')) {
    if (!isDryRun) {
      stop('Some changes are not committed. Commit or stash them first.')
    }
    console.log(`  ${yellow('!')} Some changes are not committed`)
  }
  console.log(`  ${green('✓')} Git`)
}

/** Counted from what is on GitHub, so that it never goes up twice. */
const getNextVersion = pushed => {
  const now = new Date()
  const month = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}`
  return pushed.startsWith(`${month}.`)
    ? `${month}.${Number(pushed.split('.')[2]) + 1}`
    : `${month}.1`
}

const getMessages = () => {
  let last = ''
  try {
    last = git('describe', '--tags', '--abbrev=0', '--match', 'v*')
  } catch {
    // Nothing has been released yet
  }
  const range = last ? `${last}..HEAD` : 'HEAD'
  return git('log', '--reverse', '--format=%B', range)
    .split(/\r?\n/)
    .filter(Boolean)
}

/** The same choice as in .github/release-notes.sh. */
const showNotes = messages => {
  const sections = [
    ['New', /^feat(?:\([^)]*\))?!?: *(.*)/],
    ['Fixed', /^fix(?:\([^)]*\))?!?: *(.*)/],
  ]
  let isEmpty = true
  for (const [title, pattern] of sections) {
    const lines = messages
      .flatMap(line => line.match(pattern)?.[1] ?? [])
      .map(line => `${line[0]?.toUpperCase()}${line.slice(1)}`)
    if (lines.length > 0) {
      isEmpty = false
      console.log(`  ${bold(title)}`)
      for (const line of new Set(lines)) {
        console.log(`  - ${line}`)
      }
      console.log()
    }
  }
  if (isEmpty) {
    console.log(
      `  ${yellow('!')} No commit starts with feat or fix, so the notes are empty\n`
    )
  }
}

const ask = async question => {
  const terminal = createInterface({
    input: process.stdin,
    output: process.stdout,
  })
  const answer = await terminal.question(question)
  terminal.close()
  return /^(y(es)?)?$/i.test(answer.trim())
}

console.log(
  `\n${bold('Feedosaur release')}${isDryRun ? yellow(' (dry run)') : ''}\n`
)

checkGit()
const pushed = JSON.parse(git('show', `${UPSTREAM}:package.json`)).version
const messages = getMessages()
if (messages.length === 0) {
  stop(`Nothing has changed since ${pushed}.`)
}

await run(
  'Biome',
  'pnpm -s biome:check',
  'Run pnpm biome:check:write, commit, and try again.'
)
await run('Types', 'pnpm -s typecheck', 'Fix the types, commit, and try again.')
await run('Tests', 'pnpm -s test', 'Fix the tests, commit, and try again.')
await run('Build', 'pnpm -s build', 'Fix the build, commit, and try again.')

const text = readFileSync(PACKAGE_FILE, 'utf8')
const { version } = JSON.parse(text)
const next = getNextVersion(pushed)

console.log(`\n  ${dim(pushed)} → ${bold(next)}\n`)
showNotes(messages)
if (!hasTag(`v${pushed}`)) {
  console.log(
    `  ${yellow('!')} ${pushed} is not finished on GitHub. Look under Actions first\n`
  )
}

if (isDryRun) {
  console.log(`${green('✓')} Everything works. Nothing was changed\n`)
  process.exit()
}
if (!(await ask(`Release ${next}? (Y/n) `))) {
  stop('Nothing was changed.')
}
console.log()

// Already right if an earlier try could not push
if (version !== next) {
  writeFileSync(
    PACKAGE_FILE,
    text.replace(`"version": "${version}"`, `"version": "${next}"`)
  )
  await run(
    'Commit',
    `git commit --message "chore: release ${next}" -- package.json`,
    'The version is changed in package.json, but it could not be committed.'
  )
}
await run(
  'Push',
  `git push origin ${BRANCH}`,
  'The commit is made but not pushed. Run pnpm release again.'
)
console.log(
  `\n${green('✓')} ${bold(next)} is on its way. GitHub makes the release\n`
)
