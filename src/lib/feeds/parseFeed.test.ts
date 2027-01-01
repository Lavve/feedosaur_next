import { describe, expect, it } from 'vitest'
import { parseFeed } from '@/lib/feeds/parseFeed'

const rss = (items: string, channel = '') =>
  `<?xml version="1.0"?><rss version="2.0"
     xmlns:content="http://purl.org/rss/1.0/modules/content/"
     xmlns:dc="http://purl.org/dc/elements/1.1/"
     xmlns:media="http://search.yahoo.com/mrss/">
   <channel><title>Dino Daily</title><link>https://example.com</link>${channel}${items}</channel></rss>`

const readItem = (item: string) =>
  parseFeed(rss(`<item>${item}</item>`)).items[0]

describe('RSS', () => {
  it('reads what an article usually has', () => {
    const item = readItem(`
      <title>How big was it?</title>
      <link>https://example.com/big</link>
      <guid isPermaLink="false">big-1</guid>
      <dc:creator>Rex</dc:creator>
      <pubDate>Sat, 26 Dec 2026 10:00:00 GMT</pubDate>
      <description>Very big</description>`)
    expect(item).toMatchObject({
      guid: 'big-1',
      url: 'https://example.com/big',
      title: 'How big was it?',
      author: 'Rex',
      html: 'Very big',
      publishedAt: Date.UTC(2026, 11, 26, 10),
    })
  })

  it('prefers the whole text to the introduction', () => {
    const item = readItem(`<description>Short</description>
      <content:encoded><![CDATA[<p>All of it</p>]]></content:encoded>`)
    expect(item.html).toBe('<p>All of it</p>')
  })

  it('keeps line breaks in a description without HTML', () => {
    expect(readItem('<description>One\nTwo</description>').html).toBe(
      'One<br>Two'
    )
  })

  it('uses the id as the address when there is no link', () => {
    const { url } = readItem(
      '<title>A</title><guid>https://example.com/a</guid>'
    )
    expect(url).toBe('https://example.com/a')
  })

  it('does not use an id that is not an address', () => {
    const { url } = readItem(
      '<title>A</title><guid isPermaLink="false">https://example.com/a</guid>'
    )
    expect(url).toBeNull()
  })

  it('finds a picture that is attached', () => {
    const item = readItem(`<title>A</title>
      <enclosure url="https://example.com/a.jpg" type="image/jpeg" length="1"/>
      <enclosure url="https://example.com/a.mp3" type="audio/mpeg" length="1"/>`)
    expect(item.images).toEqual(['https://example.com/a.jpg'])
  })

  it('knows the language', () => {
    expect(parseFeed(rss('', '<language>sv-se</language>')).language).toBe(
      'sv-SE'
    )
    expect(parseFeed(rss('', '<dc:language>de</dc:language>')).language).toBe(
      'de'
    )
    expect(parseFeed(rss('')).language).toBeNull()
  })

  it('reads a feed without articles', () => {
    expect(parseFeed(rss('')).items).toEqual([])
  })

  it('removes HTML from the title', () => {
    const item = readItem('<title>&lt;b&gt;Big&lt;/b&gt; &amp;amp; old</title>')
    expect(item.title).toBe('Big & old')
  })
})

describe('Atom', () => {
  const atom = (entry: string) =>
    parseFeed(`<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom">
      <title>Dino Daily</title><author><name>Rex</name></author>
      <link rel="self" href="https://example.com/atom.xml"/>
      <link href="https://example.com/"/>
      <entry><id>1</id><title>A</title>${entry}</entry></feed>`)

  it('knows the site from the address of the feed', () => {
    expect(atom('').siteUrl).toBe('https://example.com/')
  })

  it('takes the author from the feed when the article has none', () => {
    expect(atom('').items[0].author).toBe('Rex')
  })

  it('shows a text as text, even if it looks like HTML', () => {
    const { items } = atom('<content type="text">a &lt;b&gt; c</content>')
    expect(items[0].html).toBe('a &lt;b&gt; c')
  })

  it('uses the time of the last change when nothing else is given', () => {
    const { items } = atom('<updated>2026-12-26T10:00:00Z</updated>')
    expect(items[0].publishedAt).toBe(Date.UTC(2026, 11, 26, 10))
  })
})

describe('other formats', () => {
  it('reads JSON Feed', () => {
    const feed = parseFeed(
      JSON.stringify({
        version: 'https://jsonfeed.org/version/1.1',
        title: 'Dino Daily',
        items: [
          { id: '1', url: 'https://example.com/1', content_text: 'a < b' },
        ],
      })
    )
    expect(feed.items[0]).toMatchObject({
      guid: '1',
      url: 'https://example.com/1',
      html: 'a &lt; b',
    })
  })

  it('says when the address is a web page', () => {
    expect(() =>
      parseFeed('<!doctype html><html><body>Hi</body></html>')
    ).toThrow(expect.objectContaining({ code: 'not_a_feed' }))
  })

  it.each(['', 'nothing', '<rss><channel>'])('says when %j is broken', body => {
    expect(() => parseFeed(body)).toThrow(
      expect.objectContaining({ code: 'invalid_feed' })
    )
  })
})
