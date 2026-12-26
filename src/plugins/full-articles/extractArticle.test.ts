import { expect, it } from 'vitest'
import { extractArticle } from '@/plugins/full-articles/extractArticle'

const TEXT = `<p>${'Dinosaurs lived for a very long time. '.repeat(12)}</p>`

const extract = (article: string) =>
  extractArticle(
    `<!doctype html><html><head><title>Eggs</title></head><body>
      <nav><a href="/">Start</a><a href="/about">About</a></nav>
      <main><article>${article}</article></main>
      <footer>We use cookies</footer></body></html>`,
    'https://example.com/eggs',
    'Eggs'
  )

it('takes the article and leaves the rest of the page', async () => {
  const html = await extract(TEXT.repeat(3))
  expect(html).toContain('Dinosaurs lived')
  expect(html).not.toMatch(/cookies|About/)
})

it('does not repeat the title', async () => {
  const html = await extract(`<h1>Eggs</h1><h2>In a nest</h2>${TEXT.repeat(3)}`)
  expect(html).not.toContain('Eggs')
  expect(html).toContain('In a nest')
})

it('is as careful as with the text of a feed', async () => {
  const html = await extract(
    `${TEXT}<img src="/a.jpg" onerror="a()"><a href="javascript:a()">x</a>${TEXT}<script>a()</script>${TEXT}`
  )
  expect(html).toContain('src="https://example.com/a.jpg"')
  expect(html).not.toMatch(/onerror|javascript:|<script/)
})

it('uses the real picture and not the blurred one', async () => {
  const media = 'https://static.wixstatic.com/media/egg.jpg/v1/fill'
  const html = await extract(
    `${TEXT}<img src="${media}/w_147,h_100,blur_2/egg.jpg" data-pin-media="${media}/w_2400,h_1600,q_90/egg.jpg">${TEXT}`
  )
  expect(html).toContain(`${media}/w_1200,h_800,q_90/egg.jpg`)
  expect(html).not.toContain('blur')
})
