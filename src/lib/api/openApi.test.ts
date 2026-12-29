import { globSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { OPEN_API } from '@/lib/api/openApi'

const FOLDER = 'src/app/api/v1'
const NOT_DESCRIBED = ['/openapi.json', '/[...path]']

const getFields = (schema: unknown) =>
  schema as { properties: object; required: string[] }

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

it('lets no route in without a key', () => {
  const open = globSync(`${FOLDER}/**/route.ts`).filter(file =>
    readFileSync(file, 'utf8')
      .split('\n')
      .some(line => /^export (?!const [A-Z]+ = withApiKey\b)/.test(line))
  )

  expect(open.map(file => file.replaceAll('\\', '/')).sort()).toEqual(
    NOT_DESCRIBED.map(path => `${FOLDER}${path}/route.ts`).sort()
  )
})

it('has examples with the fields that exist', () => {
  const bodies = Object.values(OPEN_API.paths)
    .flatMap(methods => Object.values(methods))
    .flatMap(
      operation => operation.requestBody?.content['application/json'] ?? []
    )

  expect(bodies.length).toBeGreaterThan(10)
  for (const { schema, example } of bodies) {
    const { properties, required = [] } = getFields(schema)
    expect(Object.keys(properties)).toEqual(
      expect.arrayContaining(Object.keys(example))
    )
    expect(Object.keys(example)).toEqual(expect.arrayContaining(required))
  }
})
