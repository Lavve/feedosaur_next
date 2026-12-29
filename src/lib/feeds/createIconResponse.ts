import type { getFeedIcon } from '@/lib/db/feedIcons'

type Icon = NonNullable<ReturnType<typeof getFeedIcon>>

export const createIconResponse = ({ data, type }: Icon) =>
  new Response(data, {
    headers: {
      'content-type': type,
      'cache-control': 'private, max-age=31536000, immutable',
      // An SVG can hold scripts. They do not run in <img>, but someone could
      // open the address by itself
      'content-security-policy':
        "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  })
