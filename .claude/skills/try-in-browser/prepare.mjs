import { execSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

const PROJECT = path.resolve(import.meta.dirname, '../../..')
const MARKER = '.try-in-browser'
const NOT_COPIED = /^(node_modules|\.next|\.git|\.claude|data|dist|\.env.*)$/
const KEPT = ['node_modules', '.next', MARKER]

const [folder, option] = process.argv.slice(2)
if (!folder) {
  throw new Error('Usage: node prepare.mjs <folder outside the project> [--remove]')
}
const target = path.resolve(folder)
const isInside = (inner, outer) => {
  const way = path.relative(outer, inner)
  return !way.startsWith('..') && !path.isAbsolute(way)
}
if (isInside(target, PROJECT) || isInside(PROJECT, target)) {
  throw new Error('The folder must be outside the project, and not around it')
}

// Everything in the folder is deleted, so it has to be one that was made here
const marker = path.join(target, MARKER)
const found = existsSync(target) ? await readdir(target) : []
if (found.length > 0 && !existsSync(marker)) {
  throw new Error(`${target} has other files in it. Choose a new folder`)
}

if (option === '--remove') {
  await rm(target, { recursive: true, force: true, maxRetries: 5 })
  console.log(`Removed ${target}`)
  process.exit()
}

const run = (command, cwd, env) =>
  execSync(command, {
    cwd,
    env: { ...process.env, ...env },
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  })

const readLock = folder =>
  readFile(path.join(folder, 'pnpm-lock.yaml'), 'utf8').catch(() => null)

await mkdir(target, { recursive: true })
const hasSamePackages =
  existsSync(path.join(target, 'node_modules')) &&
  (await readLock(target)) === (await readLock(PROJECT))
await writeFile(marker, '')
for (const name of found) {
  if (!KEPT.includes(name)) {
    await rm(path.join(target, name), { recursive: true, force: true })
  }
}
for (const name of await readdir(PROJECT)) {
  if (!NOT_COPIED.test(name)) {
    await cp(path.join(PROJECT, name), path.join(target, name), {
      recursive: true,
    })
  }
}

try {
  if (!hasSamePackages) {
    const store = run('pnpm store path', PROJECT).trim()
    run(
      `pnpm install --offline --frozen-lockfile --ignore-scripts --store-dir "${store}"`,
      target
    )
  }
  run('pnpm exec next build', target, { DATA_DIR: path.join(target, 'data') })
} catch (error) {
  console.error(error.stdout, error.stderr)
  process.exit(1)
}
console.log(`Built in ${target}`)
