import { createServer, type RequestListener, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { requestUrl } from '@/lib/feeds/request'

/** fetch() refuses some ports, and this is the last of them. */
const LAST_REFUSED_PORT = 10_080

let server: Server
let address = ''
let answer: RequestListener

const startServer = async (): Promise<number> => {
  server = createServer((request, response) => answer(request, response))
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address() as AddressInfo
  if (port > LAST_REFUSED_PORT) {
    return port
  }
  server.close()
  return startServer()
}

beforeEach(async () => {
  vi.stubEnv('ALLOWED_PRIVATE_HOSTS', '127.0.0.1')
  address = `http://127.0.0.1:${await startServer()}`
})

afterEach(() => {
  server.closeAllConnections()
  server.close()
})

const request = (path = '/', maxBytes = 1000) =>
  requestUrl(address + path, { maxBytes })

describe('requestUrl', () => {
  it('returns the answer', async () => {
    answer = (_request, response) => response.end('Hi')
    expect((await request())?.body.toString()).toBe('Hi')
  })

  it('follows a redirect', async () => {
    answer = ({ url }, response) =>
      url === '/new'
        ? response.end('Hi')
        : response.writeHead(301, { location: '/new' }).end()
    expect(await request('/old')).toMatchObject({ isPermanent: true })
  })

  it('does not follow a redirect to a private address', async () => {
    answer = (_request, response) =>
      response.writeHead(302, { location: 'http://192.168.1.1/' }).end()
    await expect(request()).rejects.toMatchObject({ code: 'turned_away' })
  })

  it('gives up when the redirects never end', async () => {
    answer = (_request, response) =>
      response.writeHead(302, { location: '/again' }).end()
    await expect(request()).rejects.toMatchObject({ code: 'redirects' })
  })

  it('stops when the answer is too large', async () => {
    answer = (_request, response) => response.end('x'.repeat(2000))
    await expect(request()).rejects.toMatchObject({ code: 'too_large' })
  })

  it('knows how long to wait when a site asks for it', async () => {
    answer = (_request, response) =>
      response.writeHead(429, { 'retry-after': '120' }).end()
    await expect(request()).rejects.toMatchObject({
      code: 'http_429',
      retryAfterMs: 120_000,
    })
  })

  it('sends a password, but not in the address', async () => {
    answer = ({ headers }, response) => response.end(headers.authorization)
    const url = address.replace('http://', 'http://rex:eggs@')
    const { body } = (await requestUrl(url, { maxBytes: 1000 })) ?? {}
    expect(body?.toString()).toBe(
      `Basic ${Buffer.from('rex:eggs').toString('base64')}`
    )
  })
})
