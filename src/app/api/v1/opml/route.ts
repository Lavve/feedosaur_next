import { OPML_MAX_BYTES, OPML_MAX_FEEDS } from '@/constants/feeds'
import { ApiFailure } from '@/lib/api/ApiFailure'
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
  createOpmlResponse(user.id)
)

export const POST = withApiKey(async (request, { user }) => {
  if (Number(request.headers.get('content-length')) > OPML_MAX_BYTES) {
    throw new ApiFailure('invalid_request', PROBLEMS.fileTooLarge)
  }
  const feeds = await readOpml(await request.blob())
  if (typeof feeds === 'string') {
    throw new ApiFailure('invalid_request', PROBLEMS[feeds])
  }
  return Response.json(importFeeds(user.id, feeds))
})
