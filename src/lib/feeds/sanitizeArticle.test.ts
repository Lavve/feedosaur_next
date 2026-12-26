import { describe, expect, it } from 'vitest'
import { sanitizeArticle } from '@/lib/feeds/sanitizeArticle'

const clean = (html: string) =>
  sanitizeArticle(html, 'https://example.com/articles/1')

describe('what could do harm', () => {
  it.each([
    '<script>alert(1)</script>',
    '<style>body{display:none}</style>',
    '<iframe src="https://evil.example/"></iframe>',
    '<object data="https://evil.example/"></object>',
    '<img src="javascript:alert(1)">',
    '<img src="data:text/html,x">',
  ])('removes %s', html => {
    expect(clean(html)).toBeNull()
  })

  it('removes what runs when something is clicked or loaded', () => {
    const html = clean(
      '<p onclick="a()">Hi</p><img src="/a.png" onerror="a()"><svg onload="a()"></svg>'
    )
    expect(html).not.toMatch(/on(?:click|error|load)=/)
  })

  it.each([
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    'data:text/html,x',
    'vbscript:x',
  ])('removes the address %s from a link', href => {
    expect(clean(`<a href="${href}">Hi</a>`)).not.toContain('href')
  })

  it('removes forms, so that nobody can ask for a password', () => {
    expect(
      clean('<form action="/x"><input name="password"></form><p>Hi</p>')
    ).toBe('<p>Hi</p>')
  })
})

describe('addresses', () => {
  it('makes them complete', () => {
    expect(clean('<a href="../about">Hi</a>')).toContain(
      'href="https://example.com/about"'
    )
    expect(clean('<img src="/a.png">')).toContain(
      'src="https://example.com/a.png"'
    )
  })

  it('opens links outside the app, without telling where from', () => {
    expect(clean('<a href="https://example.org">Hi</a>')).toContain(
      'target="_blank" rel="noopener noreferrer"'
    )
  })

  it('removes what follows the reader', () => {
    expect(
      clean('<a href="https://example.org/?a=1&utm_source=x">Hi</a>')
    ).toContain('href="https://example.org/?a=1"')
  })
})

describe('pictures', () => {
  it('finds the real one when a script would have loaded it', () => {
    expect(
      clean('<img src="data:image/gif;base64,x" data-src="/real.jpg">')
    ).toContain('src="https://example.com/real.jpg"')
  })

  it('removes those that only count readers', () => {
    expect(
      clean('<img src="https://t.example/p.gif" width="1" height="1">')
    ).toBeNull()
  })
})

it('keeps players from sites that are allowed', () => {
  expect(
    clean('<iframe src="https://www.youtube.com/embed/abcdefghijk"></iframe>')
  ).toContain('youtube.com/embed/abcdefghijk')
})
