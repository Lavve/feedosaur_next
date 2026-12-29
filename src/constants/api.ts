export const API_KEY_ACCESS = ['read', 'write'] as const

export const API_KEY_NAME_MAX_LENGTH = 50

/** Makes a key easy to recognize, also for tools that look for leaked ones. */
export const API_KEY_START = 'feedosaur_'

/** How much of a key is kept, so that the user can tell them apart. */
export const API_KEY_VISIBLE_LENGTH = API_KEY_START.length + 4

/** Avoids a database write for every request. */
export const API_KEY_TOUCH_INTERVAL_MS = 5 * 60 * 1000

export const API_WINDOW_MS = 60 * 1000
export const API_MAX_PER_WINDOW = 120
/** Lower for what makes the server ask another site. */
export const API_MAX_FETCHES_PER_WINDOW = 20
export const API_MAX_SCANS_PER_WINDOW = 20

export const API_VIEWS = ['unread', 'all', 'saved'] as const

export const API_ARTICLES_PER_PAGE = 30
export const API_MAX_ARTICLES_PER_PAGE = 100

/** Enough for the longest list of ids and the largest filter. */
export const API_MAX_BODY_BYTES = 256 * 1024

export const API_MAX_URL_LENGTH = 4000
export const API_MAX_BATCH_LENGTH = 100
export const API_MAX_SECONDS = 1_000_000

/** The codes are a promise to those who use the API: never change one. */
export const API_ERRORS = {
  invalid_request: { status: 400, message: 'The request is not valid' },
  unauthorized: { status: 401, message: 'The API key is missing or not valid' },
  api_disabled: {
    status: 403,
    message: 'An administrator has turned off the API of this server',
  },
  read_only_key: { status: 403, message: 'This API key may only read' },
  not_found: { status: 404, message: 'Not found' },
  already_exists: { status: 409, message: 'It already exists' },
  several_feeds: {
    status: 422,
    message:
      'The site has several feeds. Find them first, and send the address of one',
  },
  feed_failed: { status: 422, message: 'The feed could not be fetched' },
  too_many_requests: {
    status: 429,
    message: 'Too many requests. Wait as long as Retry-After says',
  },
  internal_error: { status: 500, message: 'Something went wrong' },
} as const
