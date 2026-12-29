import { expect, test } from 'vitest'
import { getServer } from './getServer'

test.each([
  ['https://rss.example.com', 'https://rss.example.com'],
  [' https://rss.example.com/feeds?a=1 ', 'https://rss.example.com'],
  ['rss.example.com', 'https://rss.example.com'],
  ['rss.example.com:3200/', 'https://rss.example.com:3200'],
  ['http://192.0.2.1:3200', 'http://192.0.2.1:3200'],
  ['', null],
  ['two words', null],
  ['ftp://rss.example.com', null],
])('reads the server from "%s"', (text, server) => {
  expect(getServer(text)).toBe(server)
})
