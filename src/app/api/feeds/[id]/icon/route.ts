import { badRequest, notFound, withUser } from '@/lib/api/withUser'
import { getFeedIcon } from '@/lib/db/feedIcons'

/** The address changes when the icon does, so it can be kept for a long time. */
export const GET = withUser<{ id: string }>((_request, user, params) => {
  const id = Number(params.id)
  if (!Number.isSafeInteger(id)) {
    return badRequest()
  }
  const icon = getFeedIcon(user.id, id)
  if (!icon) {
    return notFound()
  }
  return new Response(icon.data, {
    headers: {
      'content-type': icon.type,
      'cache-control': 'private, max-age=31536000, immutable',
      // An SVG can hold scripts. They do not run in <img>, but someone could
      // open the address by itself
      'content-security-policy':
        "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  })
})
