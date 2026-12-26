import { describe, expect, it } from 'vitest'
import {
  getComparableUrl,
  hideCredentials,
  removeTracking,
  resolveUrl,
} from '@/utils/urls'

describe('resolveUrl', () => {
  it('makes an address complete', () => {
    expect(resolveUrl(' ../b ', 'https://example.com/a/c')).toBe(
      'https://example.com/b'
    )
  })

  it.each([
    'javascript:alert(1)',
    'mailto:rex@example.com',
    'http://',
    '',
    null,
  ])('refuses %j', address => {
    expect(resolveUrl(address, 'https://example.com')).toBeNull()
  })
})

describe('removeTracking', () => {
  it('leaves the rest exactly as it was', () => {
    expect(
      removeTracking(
        'https://example.com/?b=a%20b&utm_source=x&a=1&fbclid=2#top'
      )
    ).toBe('https://example.com/?b=a%20b&a=1#top')
  })

  it('does not touch names that only look alike', () => {
    const address = 'https://example.com/?fbclidx=1&my_utm_source=2'
    expect(removeTracking(address)).toBe(address)
  })
})

it('sees that two addresses lead to the same article', () => {
  expect(
    getComparableUrl('https://www.example.com/a/?y=2&x=1&utm_medium=rss')
  ).toBe(getComparableUrl('http://example.com/a?x=1&y=2'))
})

it('hides passwords', () => {
  expect(hideCredentials('https://rex:eggs@example.com/feed')).toBe(
    'https://example.com/feed'
  )
})
