import { API_MAX_SECONDS, API_MAX_URL_LENGTH } from '@/constants/api'
import { ApiFailure } from '@/lib/api/ApiFailure'
import { readBody, readNumber, readPathId, readText } from '@/lib/api/apiInput'
import { withApiKey } from '@/lib/api/withApiKey'
import { hasSound, setAudioPosition } from '@/lib/db/audioPositions'

export const PUT = withApiKey<{ id: string }>(
  async (request, { user }, params) => {
    const id = readPathId(params.id)
    const body = await readBody(request, ['url', 'seconds'])
    const url = readText(body, 'url', API_MAX_URL_LENGTH)
    const seconds = readNumber(body, 'seconds', {
      min: 0,
      max: API_MAX_SECONDS,
    })
    if (!hasSound(user.id, id, url)) {
      throw new ApiFailure('not_found')
    }
    setAudioPosition(user.id, id, url, seconds)
    return new Response(null, { status: 204 })
  }
)
