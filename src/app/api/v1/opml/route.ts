import { OPML_MAX_BYTES, OPML_MAX_FEEDS } from '@/constants/feeds'
import { ApiFailure } from '@/lib/api/ApiFailure'
import { readBytes } from '@/lib/api/apiInput'
import { limitFetches } from '@/lib/api/requestLimiter'
import { withApiKey } from '@/lib/api/withApiKey'
import { createOpmlResponse } from '@/lib/feeds/createOpmlResponse'
import { importFeeds } from '@/lib/feeds/manageFeeds'
import { readOpml } from '@/lib/feeds/readOpml'

const PROBLEMS = {
  fileTooLarge: `The file may be at most ${OPML_MAX_BYTES} bytes`,
  notOpml: 'The body must be an OPML file',
  fileEmpty: 'There are no feeds in the file',
  tooManyFeeds: `The file may have at most ${OPML_MAX_FEEDS} feeds`,
}

export const GET = withApiKey((_request, { user }) =>
  createOpmlResponse(user.id, { hasPasswords: false })
)

export const POST = withApiKey(async (request, { user, key }) => {
  const feeds = await readOpml(await readBytes(request, OPML_MAX_BYTES))
  if (typeof feeds === 'string') {
    throw new ApiFailure('invalid_request', PROBLEMS[feeds])
  }
  limitFetches(key.id)
  return Response.json(importFeeds(user.id, feeds))
})
