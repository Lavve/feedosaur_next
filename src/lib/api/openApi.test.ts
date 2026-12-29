import { globSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { OPEN_API } from '@/lib/api/openApi'

const FOLDER = 'src/app/api/v1'
const NOT_DESCRIBED = ['/openapi.json', '/[...path]']

const getRoutes = () =>
  globSync(`${FOLDER}/**/route.ts`).flatMap(file => {
    const address = file
      .replaceAll('\\', '/')
      .slice(FOLDER.length, -'/route.ts'.length)
    if (NOT_DESCRIBED.includes(address)) {
      return []
    }
    const path = address.replace(/\[(\w+)\]/g, '{$1}')
    const code = readFileSync(file, 'utf8')
    return [
      ...code.matchAll(/^export const (GET|POST|PATCH|PUT|DELETE)\b/gm),
    ].map(([, method]) => `${method} ${path}`)
  })

it('describes every route of the API, and no other', () => {
  const described = Object.entries(OPEN_API.paths).flatMap(([path, methods]) =>
    Object.keys(methods).map(method => `${method.toUpperCase()} ${path}`)
  )

  expect(described.sort()).toEqual(getRoutes().sort())
})
