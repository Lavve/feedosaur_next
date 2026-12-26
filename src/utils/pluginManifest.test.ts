import { describe, expect, it } from 'vitest'
import { parseManifest } from '@/utils/pluginManifest'
import { parseRepository } from '@/utils/pluginRepository'

const MANIFEST = {
  apiVersion: 1,
  name: 'Links',
  description: 'Counts links.',
  version: '1.0.0',
}
const LIMIT = { type: 'number', label: 'Limit', default: 1, min: 0, max: 9 }

const parse = (changes: object) =>
  parseManifest(JSON.stringify({ ...MANIFEST, ...changes }))

describe('parseManifest', () => {
  it('reads a plugin, and leaves out what it does not know', () => {
    expect(parse({ settings: { limit: LIMIT }, extra: true })).toEqual({
      name: 'Links',
      description: 'Counts links.',
      version: '1.0.0',
      settings: { limit: LIMIT },
    })
  })

  it.each([
    [{ apiVersion: 2 }, 'newerApi'],
    [{ name: ' ' }, 'invalidName'],
    [{ name: 'x'.repeat(61) }, 'invalidName'],
    [{ description: 5 }, 'invalidDescription'],
    [{ version: null }, 'invalidVersion'],
    [{ settings: [] }, 'invalidSettings'],
    [{ settings: { limit: { ...LIMIT, default: 10 } } }, 'invalidSettings'],
    [{ settings: { __proto__x: LIMIT } }, 'invalidSettings'],
  ])('says what is wrong with %j', (changes, problem) => {
    expect(parse(changes)).toBe(problem)
  })

  it('says when it is not JSON', () => {
    expect(parseManifest('{')).toBe('invalidJson')
  })
})

describe('parseRepository', () => {
  it.each([
    'rex/links',
    'github.com/rex/links',
    'https://github.com/rex/links.git',
    'https://www.github.com/rex/links/tree/main?a=1',
  ])('finds the repository in %s', address => {
    expect(parseRepository(address)).toBe('rex/links')
  })

  it.each([
    'https://example.com/rex/links',
    'https://github.com/rex',
    'https://github.com.example.com/rex/links',
    'rex/..',
    '../..',
  ])('refuses %s', address => {
    expect(parseRepository(address)).toBeNull()
  })
})
