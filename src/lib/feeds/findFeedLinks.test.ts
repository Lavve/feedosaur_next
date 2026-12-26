import { expect, it } from 'vitest'
import { findFeedLinks } from '@/lib/feeds/findFeedLinks'

const find = (html: string) => findFeedLinks(html, 'https://example.com/blog/')

it('finds what the page says is a feed', () => {
  const { declared } = find(`
    <link rel="alternate" type="application/rss+xml" href="/rss">
    <LINK REL="Alternate" TYPE="application/atom+xml; charset=utf-8" HREF="atom.xml">
    <link rel="alternate" hreflang="sv" href="/sv">
    <link rel="stylesheet" href="/feed.css">`)
  expect(declared).toEqual([
    'https://example.com/rss',
    'https://example.com/blog/atom.xml',
  ])
})

it('finds links that people would follow', () => {
  const { visible } = find(`
    <a href="/subscribe.xml"><img alt="RSS"></a>
    <a href="/feed/">Follow</a>
    <a href="/feedback">Feedback</a>
    <a href="javascript:rss()">RSS</a>`)
  expect(visible).toEqual([
    'https://example.com/subscribe.xml',
    'https://example.com/feed/',
  ])
})
