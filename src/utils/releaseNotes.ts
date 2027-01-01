import type { ReleaseNotes } from '@/types/updates'

const MAX_ITEMS = 20

const getItems = (text: string, heading: string) => {
  const [, section = ''] = text.split(`## ${heading}\n`)
  const items = section
    .split('\n## ')[0]
    .split('\n')
    .filter(line => line.startsWith('- '))
    .map(line => line.slice(2).trim())
  return [...new Set(items)].slice(0, MAX_ITEMS)
}

/** Written by .github/release-notes.sh. */
export const parseReleaseNotes = (body: string): ReleaseNotes => {
  const text = body.replaceAll('\r\n', '\n')
  return { news: getItems(text, 'New'), fixes: getItems(text, 'Fixed') }
}
