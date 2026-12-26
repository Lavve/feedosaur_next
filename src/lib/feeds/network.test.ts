import { describe, expect, it, vi } from 'vitest'
import { assertAllowedUrl } from '@/lib/feeds/network'

const check = (address: string) => () => assertAllowedUrl(new URL(address))

describe('assertAllowedUrl', () => {
  it.each([
    'http://127.0.0.1/',
    'http://127.1/',
    'http://2130706433/',
    'http://0x7f.0.0.1/',
    'http://0.0.0.0/',
    'http://10.0.0.5/',
    'http://172.16.0.1/',
    'http://192.168.1.1:8080/',
    'http://169.254.169.254/latest/meta-data',
    'http://[::1]/',
    'http://[::]/',
    'http://[::ffff:127.0.0.1]/',
    'http://[::ffff:c0a8:101]/',
    'http://[fd00::1]/',
    'http://[fe80::1]/',
  ])('blocks %s', address => {
    expect(check(address)).toThrow(
      expect.objectContaining({ code: 'blocked_address' })
    )
  })

  it.each([
    'http://1.1.1.1/',
    'https://[2606:4700:4700::1111]/',
    'https://example.com/',
  ])('allows %s', address => {
    expect(check(address)).not.toThrow()
  })

  it.each(['file:///etc/passwd', 'ftp://example.com/', 'data:text/html,x'])(
    'only allows the web, and not %s',
    address => {
      expect(check(address)).toThrow(
        expect.objectContaining({ code: 'invalid_url' })
      )
    }
  )

  it('allows what an administrator has allowed, and nothing more', () => {
    vi.stubEnv('ALLOWED_PRIVATE_HOSTS', 'bridge.example, 192.168.1.5,[fd00::1]')
    expect(check('http://192.168.1.5/')).not.toThrow()
    expect(check('http://[fd00::1]/')).not.toThrow()
    expect(check('http://192.168.1.6/')).toThrow()
  })
})
