import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fetchFeed } from '@/lib/feeds/fetchFeed'
import { parseFeed } from '@/lib/feeds/parseFeed'
import { createArticles } from '@/lib/feeds/pipeline'
import { parseManifest } from '@/utils/pluginManifest'
import { openPluginBox } from '@/worker/pluginBox'

const SHOWN_ARTICLES = 10

/** For those who make plugins. Runs one on a feed without saving anything. */
export const tryPlugin = async (folder: string, url: string) => {
  try {
    const read = (file: string) => readFile(path.join(folder, file), 'utf8')
    const manifest = parseManifest(await read('plugin.json'))
    if (typeof manifest === 'string') {
      throw new Error(`plugin.json is not correct [${manifest}]`)
    }
    const run = await openPluginBox(await read('plugin.js'))
    const settings = Object.fromEntries(
      Object.entries(manifest.settings).map(([key, setting]) => [
        key,
        setting.default,
      ])
    )
    const result = await fetchFeed(url, { etag: null, lastModified: null })
    if (result.status === 'unchanged') {
      return true
    }
    const articles = createArticles(parseFeed(result.body), result.finalUrl)
    console.log(`${manifest.name} ${manifest.version}`)
    for (const { title, url: link, contentHtml } of articles.slice(
      0,
      SHOWN_ARTICLES
    )) {
      const text = run({ title, url: link, html: contentHtml }, settings)
      console.log(`\n  ${title}\n    ${text ?? '(nothing)'}`)
    }
    return true
  } catch (error) {
    console.error(
      `Failed: ${error instanceof Error ? error.message : String(error)}`
    )
    return false
  }
}
