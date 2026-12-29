import { expect, it } from 'vitest'
import { createOpml } from '@/lib/feeds/createOpml'
import { parseOpml } from '@/lib/feeds/parseOpml'

it('writes a file that can be imported again', () => {
  const feeds = [
    {
      title: 'Moss & "Ferns"\u0007',
      category: 'Växter / <Skog>',
      feedUrl: 'https://rex:egg@example.com/feed?a=1&b=2',
      siteUrl: 'https://example.com/',
    },
    {
      title: 'Eggs',
      category: null,
      feedUrl: 'https://example.com/eggs',
      siteUrl: 'https://example.com/',
    },
  ]
  expect(parseOpml(createOpml(feeds, 0))).toEqual([
    {
      title: 'Moss & "Ferns"',
      category: 'Växter / <Skog>',
      url: feeds[0].feedUrl,
    },
    { title: 'Eggs', category: null, url: feeds[1].feedUrl },
  ])
})

it('writes a file also when there are no feeds', () => {
  expect(createOpml([], 0)).toContain('<opml version="2.0">')
})
