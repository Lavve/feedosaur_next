import { describe, expect, it } from 'vitest'
import { PLUGIN_TEXT_MAX_LENGTH } from '@/constants/plugins'
import { openPluginBox } from '@/worker/pluginBox'

const ARTICLE = { title: 'A', url: null, html: '<a href="/">1</a>' }

const run = async (body: string) => {
  const box = await openPluginBox(
    `export const articleMeta = (article, settings) => { ${body} }`
  )
  return box(ARTICLE, { limit: 3 })
}

it('gives the plugin the article and the settings', async () => {
  expect(await run('return article.title + " " + settings.limit')).toBe('A 3')
})

it('shows nothing when the plugin has nothing to say', async () => {
  expect(await run('return null')).toBeNull()
  expect(await run('return "  "')).toBeNull()
})

it('cuts texts that are too long', async () => {
  expect(await run('return "x".repeat(500)')).toHaveLength(
    PLUGIN_TEXT_MAX_LENGTH
  )
})

describe('what a plugin cannot do', () => {
  it.each(['process', 'require', 'fetch', 'WebAssembly', 'setTimeout'])(
    'reach %s, not even through a new function',
    async name => {
      expect(await run(`return typeof ${name}`)).toBe('undefined')
      expect(await run(`return Function("return typeof ${name}")()`)).toBe(
        'undefined'
      )
    }
  )

  it('read files', async () => {
    await expect(
      openPluginBox('import fs from "node:fs"; export const articleMeta = fs')
    ).rejects.toThrow()
  })

  it.each([
    ['go on forever', 'while (true) {}'],
    [
      'use all memory',
      'const a = []; while (true) a.push("x".repeat(1e6) + a.length)',
    ],
    ['call itself without end', 'const f = () => f() + 1; return f()'],
    ['return anything but a text', 'return { toString: () => "x" }'],
  ])('%s', async (_name, body) => {
    await expect(run(body)).rejects.toThrow()
  })
})

it('is stopped if it never gets started', async () => {
  await expect(
    openPluginBox('while (true) {}; export const articleMeta = 1')
  ).rejects.toThrow()
})

it.each(['export const = 1', 'export const other = 1', 'let a = 1'])(
  'refuses code without the function: %s',
  async code => {
    await expect(openPluginBox(code)).rejects.toThrow()
  }
)
