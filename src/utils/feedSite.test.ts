import { describe, expect, it } from 'vitest'
import { getFeedSite, parseSite } from '@/utils/feedSite'

describe('getFeedSite', () => {
  it('uses what the feed says', () => {
    expect(
      getFeedSite('https://example.org/blog', 'https://example.com/rss')
    ).toBe('https://example.org/blog')
  })

  it.each([null, 'https://example.com/rss', 'https://www.example.com/rss/'])(
    'uses the start of the site when the feed says %j',
    site => {
      expect(getFeedSite(site, 'https://rex:eggs@example.com/rss')).toBe(
        'https://example.com/'
      )
    }
  )
})

describe('parseSite', () => {
  it('accepts an address without https://', () => {
    expect(parseSite('example.com/a')).toBe('https://example.com/a')
  })

  it.each(['not a site', 'javascript:alert(1)', 'ftp://example.com'])(
    'refuses %j',
    text => {
      expect(parseSite(text)).toBeNull()
    }
  )
})
