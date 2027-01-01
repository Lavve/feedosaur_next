import { expect, it } from 'vitest'
import { parseReleaseNotes } from '@/utils/releaseNotes'

it('reads the lists, and leaves out everything else', () => {
  expect(
    parseReleaseNotes(
      '## New\r\n\r\n- Eggs - in color\r\n- Nests\r\n\r\n## Fixed\r\n\r\n- Tails\r\n\r\n**Full list**: https://example.com\r\n'
    )
  ).toEqual({ news: ['Eggs - in color', 'Nests'], fixes: ['Tails'] })
  expect(parseReleaseNotes('Hello')).toEqual({ news: [], fixes: [] })
})

it('shows a note once, also when two commits have the same message', () => {
  expect(parseReleaseNotes('## New\n\n- Eggs\n- Nests\n- Eggs\n').news).toEqual(
    ['Eggs', 'Nests']
  )
})
