import { API_MAX_FETCHES_PER_WINDOW, API_MAX_URL_LENGTH } from '@/constants/api'
import {
  CATEGORY_COLORS,
  CATEGORY_NAME_MAX_LENGTH,
} from '@/constants/categories'
import {
  FEED_NAME_MAX_LENGTH,
  FETCH_INTERVALS_MINUTES,
  OPML_MAX_BYTES,
  OPML_MAX_FEEDS,
} from '@/constants/feeds'
import {
  DONE,
  describeBody,
  describeErrors,
  describeInput,
  describeJson,
  describeObject,
  PATH_ID,
  ref,
} from '@/lib/api/openApiParts'
import { CATEGORY_ICONS } from '@/lib/theme/categoryIcons'

const INTEGER = { type: 'integer' }
const TEXT = { type: 'string' }
const BOOLEAN = { type: 'boolean' }
const TEXT_OR_NULL = { type: ['string', 'null'] }
const INTEGER_OR_NULL = { type: ['integer', 'null'] }
const TIME_OR_NULL = { type: ['string', 'null'], format: 'date-time' }

const ADDRESS = { type: 'string', maxLength: API_MAX_URL_LENGTH }
const SLOW = `Asks the other site, and may take a while. At most ${API_MAX_FETCHES_PER_WINDOW} such requests a minute.`

const OPML = { 'text/x-opml': { schema: TEXT } }

const FEED_INPUT = {
  title: {
    type: ['string', 'null'],
    maxLength: FEED_NAME_MAX_LENGTH,
    description: 'Null uses the title from the feed',
  },
  categoryId: { ...INTEGER_OR_NULL, description: 'Null for no category' },
  hasFullArticles: {
    ...BOOLEAN,
    description:
      'Fetch whole articles from the site. Needs a plugin that an administrator turns on',
  },
}

const LOOK = {
  color: {
    type: ['string', 'null'],
    enum: [...Object.keys(CATEGORY_COLORS), null],
  },
  icon: {
    type: ['string', 'null'],
    enum: [...Object.keys(CATEGORY_ICONS), null],
  },
}

const CATEGORY_INPUT = {
  name: { type: 'string', maxLength: CATEGORY_NAME_MAX_LENGTH },
  ...LOOK,
  feedIds: {
    type: 'array',
    items: INTEGER,
    description:
      'All feeds in the category. Those that are left out lose it, and those from other categories are moved here',
  },
}

const FETCH_STATUS = describeJson(
  'How it is going',
  describeObject({
    pending: { ...INTEGER, description: 'Feeds that are still waiting' },
    isWorkerRunning: {
      ...BOOLEAN,
      description: 'Nothing is fetched when it is not',
    },
  })
)

export const FEED_PATHS = {
  '/feeds': {
    get: {
      operationId: 'getFeeds',
      tags: ['Feeds'],
      summary: 'All feeds of the user',
      responses: {
        200: describeJson(
          'The feeds',
          describeObject({ feeds: { type: 'array', items: ref('Feed') } })
        ),
        ...describeErrors(),
      },
    },
    post: {
      operationId: 'addFeed',
      tags: ['Feeds'],
      summary: 'Add a feed, from its own address or that of its site',
      description: SLOW,
      requestBody: describeBody(
        describeInput({ url: ADDRESS, ...FEED_INPUT }, ['url']),
        { url: 'example.com', categoryId: 1 }
      ),
      responses: {
        201: describeJson('The new feed', ref('Feed')),
        ...describeErrors(
          'invalid_request',
          'read_only_key',
          'already_exists',
          'several_feeds',
          'feed_failed'
        ),
      },
    },
  },
  '/feeds/find': {
    post: {
      operationId: 'findFeeds',
      tags: ['Feeds'],
      summary: 'Find the feeds of a site, without adding any',
      description: SLOW,
      requestBody: describeBody(describeInput({ url: ADDRESS }, ['url']), {
        url: 'example.com',
      }),
      responses: {
        200: describeJson(
          'What was found',
          describeObject({
            feeds: {
              type: 'array',
              items: describeObject({
                url: TEXT,
                title: TEXT,
                latestTitles: { type: 'array', items: TEXT },
                articleCount: INTEGER,
                isAdded: BOOLEAN,
              }),
            },
          })
        ),
        ...describeErrors('invalid_request', 'read_only_key', 'feed_failed'),
      },
    },
  },
  '/feeds/fetch': {
    get: {
      operationId: 'getFetchStatus',
      tags: ['Feeds'],
      summary: 'How many feeds are waiting to be fetched',
      responses: { 200: FETCH_STATUS, ...describeErrors() },
    },
    post: {
      operationId: 'fetchFeeds',
      tags: ['Feeds'],
      summary: 'Fetch new articles in all feeds, in the background',
      responses: { 200: FETCH_STATUS, ...describeErrors('read_only_key') },
    },
  },
  '/feeds/{id}': {
    get: {
      operationId: 'getFeed',
      tags: ['Feeds'],
      summary: 'A feed',
      parameters: [PATH_ID],
      responses: {
        200: describeJson('The feed', ref('Feed')),
        ...describeErrors('not_found'),
      },
    },
    patch: {
      operationId: 'changeFeed',
      tags: ['Feeds'],
      summary: 'Change a feed. What is left out stays as it is',
      description: `Only a new address asks the other site, at most ${API_MAX_FETCHES_PER_WINDOW} times a minute.`,
      parameters: [PATH_ID],
      requestBody: describeBody(
        describeInput({
          url: ADDRESS,
          ...FEED_INPUT,
          siteUrl: {
            type: ['string', 'null'],
            maxLength: API_MAX_URL_LENGTH,
            description: 'Null uses the site that the feed gives',
          },
          intervalMinutes: {
            type: ['integer', 'null'],
            enum: [...FETCH_INTERVALS_MINUTES, null],
            description: 'How often it is fetched. Null is automatic',
          },
          isPaused: BOOLEAN,
        }),
        { title: 'News', intervalMinutes: 60 }
      ),
      responses: {
        200: describeJson('The feed as it is now', ref('Feed')),
        ...describeErrors(
          'invalid_request',
          'read_only_key',
          'not_found',
          'already_exists',
          'several_feeds',
          'feed_failed'
        ),
      },
    },
    delete: {
      operationId: 'removeFeed',
      tags: ['Feeds'],
      summary: 'Remove a feed. Saved articles are kept',
      parameters: [PATH_ID],
      responses: { ...DONE, ...describeErrors('read_only_key', 'not_found') },
    },
  },
  '/feeds/{id}/fetch': {
    post: {
      operationId: 'fetchFeed',
      tags: ['Feeds'],
      summary: 'Fetch a feed again, and wait for it',
      description: SLOW,
      parameters: [PATH_ID],
      responses: {
        200: describeJson(
          'What was new',
          describeObject({ newArticles: INTEGER, changedArticles: INTEGER })
        ),
        ...describeErrors('read_only_key', 'not_found', 'feed_failed'),
      },
    },
  },
  '/feeds/{id}/icon': {
    get: {
      operationId: 'getFeedIcon',
      tags: ['Feeds'],
      summary: 'The icon of a feed',
      parameters: [PATH_ID],
      responses: {
        200: {
          description: 'The image',
          content: {
            'image/*': { schema: { type: 'string', format: 'binary' } },
          },
        },
        ...describeErrors('not_found'),
      },
    },
  },
  '/opml': {
    get: {
      operationId: 'exportOpml',
      tags: ['Feeds'],
      summary: 'All feeds and their categories as an OPML file',
      description:
        'If the address of a feed has a password in it, the password is left out. The file that is exported in the app has it.',
      responses: {
        200: { description: 'The file', content: OPML },
        ...describeErrors(),
      },
    },
    post: {
      operationId: 'importOpml',
      tags: ['Feeds'],
      summary: 'Add the feeds in an OPML file. They are fetched afterwards',
      description: `The body is the file itself, with at most ${OPML_MAX_FEEDS} feeds and ${OPML_MAX_BYTES} bytes. At most ${API_MAX_FETCHES_PER_WINDOW} files a minute.`,
      requestBody: { required: true, content: OPML },
      responses: {
        200: describeJson(
          'How many were added, how many the user already had, and how many had no valid address',
          describeObject({
            added: INTEGER,
            existing: INTEGER,
            invalid: INTEGER,
          })
        ),
        ...describeErrors('invalid_request', 'read_only_key'),
      },
    },
  },
  '/categories': {
    get: {
      operationId: 'getCategories',
      tags: ['Categories'],
      summary: 'All categories',
      responses: {
        200: describeJson(
          'The categories',
          describeObject({
            categories: { type: 'array', items: ref('Category') },
          })
        ),
        ...describeErrors(),
      },
    },
    post: {
      operationId: 'addCategory',
      tags: ['Categories'],
      summary: 'Add a category',
      requestBody: describeBody(describeInput(CATEGORY_INPUT, ['name']), {
        name: 'News',
        color: 'teal',
        feedIds: [1, 2],
      }),
      responses: {
        201: describeJson('The new category', ref('Category')),
        ...describeErrors('invalid_request', 'read_only_key', 'already_exists'),
      },
    },
  },
  '/categories/{id}': {
    get: {
      operationId: 'getCategory',
      tags: ['Categories'],
      summary: 'A category',
      parameters: [PATH_ID],
      responses: {
        200: describeJson('The category', ref('Category')),
        ...describeErrors('not_found'),
      },
    },
    patch: {
      operationId: 'changeCategory',
      tags: ['Categories'],
      summary: 'Change a category. What is left out stays as it is',
      parameters: [PATH_ID],
      requestBody: describeBody(describeInput(CATEGORY_INPUT), {
        name: 'Local news',
      }),
      responses: {
        200: describeJson('The category as it is now', ref('Category')),
        ...describeErrors(
          'invalid_request',
          'read_only_key',
          'not_found',
          'already_exists'
        ),
      },
    },
    delete: {
      operationId: 'removeCategory',
      tags: ['Categories'],
      summary: 'Delete a category. Its feeds are kept, without a category',
      parameters: [PATH_ID],
      responses: { ...DONE, ...describeErrors('read_only_key', 'not_found') },
    },
  },
}

export const FEED_SCHEMAS = {
  Feed: describeObject({
    id: INTEGER,
    title: TEXT,
    customTitle: {
      ...TEXT_OR_NULL,
      description:
        'What the user has named it. Null uses the title of the feed',
    },
    url: { ...TEXT, description: 'Without a password, if there is one' },
    siteUrl: TEXT,
    categoryId: INTEGER_OR_NULL,
    intervalMinutes: { ...INTEGER_OR_NULL, description: 'Null is automatic' },
    hasFullArticles: BOOLEAN,
    isPaused: BOOLEAN,
    status: {
      type: 'string',
      enum: ['ok', 'waiting', 'failing', 'quiet', 'paused'],
      description:
        '`waiting` has not been fetched yet, and `quiet` has had nothing new for a long time',
    },
    errorCode: {
      ...TEXT_OR_NULL,
      description: 'Why the last fetch failed, such as `http_404` or `timeout`',
    },
    failingSince: TIME_OR_NULL,
    lastArticleAt: TIME_OR_NULL,
    unread: INTEGER,
    hasIcon: BOOLEAN,
  }),
  Category: describeObject({
    id: INTEGER,
    name: TEXT,
    ...LOOK,
    feedIds: { type: 'array', items: INTEGER },
  }),
}
