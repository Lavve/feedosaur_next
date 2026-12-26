// Sets the next version in package.json: the year, the month and a number that
// starts again every month, such as 2026.12.1.

import { readFileSync, writeFileSync } from 'node:fs'

const file = new URL('../package.json', import.meta.url)
const text = readFileSync(file, 'utf8')
const { version } = JSON.parse(text)

const now = new Date()
const month = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}`
const number = version.startsWith(`${month}.`)
  ? Number(version.split('.')[2]) + 1
  : 1
const next = `${month}.${number}`

writeFileSync(file, text.replace(`"version": "${version}"`, `"version": "${next}"`))
console.log(`${version} → ${next}`)
