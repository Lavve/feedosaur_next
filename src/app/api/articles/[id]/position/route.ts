import { badRequest, notFound, readJson, withUser } from '@/lib/api/withUser'
import {
  getAudioPosition,
  hasSound,
  setAudioPosition,
} from '@/lib/db/audioPositions'

export const GET = withUser<{ id: string }>((request, user, params) => {
  const id = Number(params.id)
  const url = request.nextUrl.searchParams.get('url')
  if (!Number.isSafeInteger(id) || !url) {
    return badRequest()
  }
  return Response.json({ seconds: getAudioPosition(user.id, id, url) })
})

export const PATCH = withUser<{ id: string }>(async (request, user, params) => {
  const id = Number(params.id)
  const { url, seconds } = (await readJson(request)) ?? {}
  if (
    !Number.isSafeInteger(id) ||
    typeof url !== 'string' ||
    typeof seconds !== 'number' ||
    !Number.isSafeInteger(seconds) ||
    seconds < 0
  ) {
    return badRequest()
  }
  if (!hasSound(user.id, id, url)) {
    return notFound()
  }
  setAudioPosition(user.id, id, url, seconds)
  return new Response(null, { status: 204 })
})
