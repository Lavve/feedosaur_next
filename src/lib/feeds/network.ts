import { type LookupAddress, lookup } from 'node:dns'
import { BlockList, isIP, type LookupFunction } from 'node:net'
import { Agent } from 'undici'
import { FeedError } from '@/lib/feeds/errors'

/**
 * Users decide which addresses the server fetches, so everything that is not
 * the public internet is blocked. ALLOWED_PRIVATE_HOSTS lists the exceptions.
 */
const blocked = new BlockList()
const BLOCKED_RANGES: [address: string, prefix: number][] = [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.0.2.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['198.51.100.0', 24],
  ['203.0.113.0', 24],
  ['224.0.0.0', 4],
  ['240.0.0.0', 4],
  ['::', 128],
  ['::1', 128],
  ['64:ff9b::', 96],
  ['64:ff9b:1::', 48],
  ['100::', 64],
  ['2001:db8::', 32],
  ['2002::', 16],
  ['fc00::', 7],
  ['fe80::', 10],
  ['ff00::', 8],
]
for (const [address, prefix] of BLOCKED_RANGES) {
  blocked.addSubnet(address, prefix, isIP(address) === 6 ? 'ipv6' : 'ipv4')
}

const isPublicAddress = (address: string) =>
  !blocked.check(address, isIP(address) === 6 ? 'ipv6' : 'ipv4')

/** "[::1]" in an address is "::1" everywhere else. */
const cleanHost = (hostname: string) =>
  hostname.replace(/^\[|\]$/g, '').toLowerCase()

const isAllowedHost = (hostname: string) =>
  (process.env.ALLOWED_PRIVATE_HOSTS ?? '')
    .split(',')
    .map(host => cleanHost(host.trim()))
    .includes(hostname)

const createBlockedError = () =>
  new FeedError(
    'blocked_address',
    'The address is on a private network. An administrator can allow it.'
  )

/** Ad blockers such as AdGuard and Pi-hole answer with this for a blocked site. */
const isEmptyAddress = (address: string) =>
  address === '0.0.0.0' || address === '::'

const createDnsBlockedError = () =>
  new FeedError(
    'dns_blocked',
    'The DNS server blocks this site. Check the ad blocker on the network.'
  )

/** Checked again for every redirect. */
export const assertAllowedUrl = (url: URL) => {
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new FeedError('invalid_url', 'The address must start with http')
  }
  const hostname = cleanHost(url.hostname)
  if (
    isIP(hostname) &&
    !isPublicAddress(hostname) &&
    !isAllowedHost(hostname)
  ) {
    throw createBlockedError()
  }
}

/**
 * Checks the address that is actually connected to. Checking the name before
 * the request is not enough, since it can point somewhere else a moment later.
 */
const safeLookup: LookupFunction = (hostname, options, callback) => {
  lookup(hostname, { ...options, all: true }, (error, addresses) => {
    if (error) {
      callback(error, [])
      return
    }
    const usable: LookupAddress[] = isAllowedHost(hostname.toLowerCase())
      ? addresses
      : addresses.filter(({ address }) => isPublicAddress(address))
    if (usable.length === 0) {
      callback(
        addresses.every(({ address }) => isEmptyAddress(address))
          ? createDnsBlockedError()
          : createBlockedError(),
        []
      )
      return
    }
    if (options.all) {
      callback(null, usable)
      return
    }
    callback(null, usable[0].address, usable[0].family)
  })
}

export const feedAgent = new Agent({ connect: { lookup: safeLookup } })
