import { ApiFailure } from '@/lib/api/ApiFailure'
import { toFeedError } from '@/lib/feeds/errors'

/** For what goes wrong when another site is asked. */
export const toFeedFailure = (error: unknown) =>
  new ApiFailure('feed_failed', toFeedError(error).message)
