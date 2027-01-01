import { expect, it } from 'vitest'
import { findSuggestedSites, getLinkedHosts } from '@/utils/linkedSites'

it('finds the sites that an article links to, each of them once', () => {
  const html = `<a href="https://www.example.com/a?b=1&amp;c=2">A</a>
    <a title="B" href="http://example.com">B</a>
    <a href="https://blog.example.org/post">C</a>
    <a href="mailto:rex@example.net">D</a>
    <a href="http://localhost:3000/">E</a>
    <img src="https://images.example.net/a.jpg">`
  expect([...getLinkedHosts(html)]).toEqual(['example.com', 'blog.example.org'])
})

it('suggests what several feeds or many articles link to', () => {
  const feeds = [
    new Map([
      ['two-feeds.com', 1],
      ['many-articles.com', 5],
      ['few-articles.com', 4],
      ['followed.com', 9],
      ['rex.blogs.com', 5],
    ]),
    new Map([['two-feeds.com', 1]]),
  ]
  const followed = ['news.followed.com', 'trixie.blogs.com']
  expect(findSuggestedSites(feeds, followed).map(({ host }) => host)).toEqual([
    'two-feeds.com',
    'many-articles.com',
    'rex.blogs.com',
  ])
})
