import {
  API_ARTICLES_PER_PAGE,
  API_MAX_ARTICLES_PER_PAGE,
  API_VIEWS,
} from '@/constants/api'
import { MAX_READ_IDS, MAX_SEARCH_LENGTH } from '@/constants/articles'
import {
  DONE,
  describeBody,
  describeErrors,
  describeInput,
  describeJson,
  describeObject,
  describeQuery,
  PATH_ID,
  ref,
} from '@/lib/api/openApiParts'

const INTEGER = { type: 'integer' }
const TEXT = { type: 'string' }
const BOOLEAN = { type: 'boolean' }
const TIME = { type: 'string', format: 'date-time' }
const TEXT_OR_NULL = { type: ['string', 'null'] }
const INTEGER_OR_NULL = { type: ['integer', 'null'] }

const CATEGORY = {
  oneOf: [INTEGER, { type: 'string', const: 'none' }],
  description: 'An id, or `none` for feeds without a category',
}

const PLACE = [
  describeQuery('feedId', 'Only this feed. Not with categoryId', INTEGER),
  describeQuery('categoryId', 'Only this category. Not with feedId', CATEGORY),
]

const VIEW = describeQuery(
  'view',
  'Which articles. `saved` has all saved articles and cannot be combined with a feed or a category',
  { type: 'string', enum: API_VIEWS, default: 'unread' }
)

const describeIds = (max: number) => ({
  type: 'array',
  items: INTEGER,
  minItems: 1,
  maxItems: max,
})

export const ARTICLE_PATHS = {
  '/articles': {
    get: {
      operationId: 'getArticles',
      tags: ['Articles'],
      summary: 'List or search articles, or get those with certain ids',
      parameters: [
        VIEW,
        ...PLACE,
        {
          ...describeQuery(
            'ids',
            'Instead of a list: these articles, in this order, separated by commas. Those that do not exist are left out',
            describeIds(API_MAX_ARTICLES_PER_PAGE)
          ),
          style: 'form',
          explode: false,
        },
        describeQuery(
          'search',
          'Instead of a view: articles with all these words. Use quotes around a phrase',
          { type: 'string', maxLength: MAX_SEARCH_LENGTH }
        ),
        describeQuery('order', 'By time', {
          type: 'string',
          enum: ['newest', 'oldest'],
          default: 'newest',
        }),
        describeQuery('limit', 'How many at a time', {
          type: 'integer',
          minimum: 1,
          maximum: API_MAX_ARTICLES_PER_PAGE,
          default: API_ARTICLES_PER_PAGE,
        }),
        describeQuery(
          'cursor',
          'The `nextCursor` of the previous answer. Keep the other parameters the same',
          TEXT
        ),
        describeQuery('include', 'Also send the content of each article', {
          type: 'string',
          enum: ['content'],
        }),
      ],
      responses: {
        200: describeJson(
          'The articles',
          describeObject({
            articles: { type: 'array', items: ref('Article') },
            nextCursor: {
              ...TEXT_OR_NULL,
              description: 'Null when there are no more',
            },
          })
        ),
        ...describeErrors('invalid_request'),
      },
    },
    patch: {
      operationId: 'changeArticles',
      tags: ['Articles'],
      summary: 'Mark articles as read or unread, or save them',
      requestBody: describeBody(
        describeInput(
          {
            ids: describeIds(MAX_READ_IDS),
            isRead: BOOLEAN,
            isSaved: BOOLEAN,
          },
          ['ids']
        ),
        { ids: [1, 2], isRead: true }
      ),
      responses: {
        200: describeJson(
          'How many of them exist. The others are ignored',
          describeObject({ count: INTEGER })
        ),
        ...describeErrors('invalid_request', 'read_only_key'),
      },
    },
  },
  '/articles/ids': {
    get: {
      operationId: 'getArticleIds',
      tags: ['Articles'],
      summary: 'The ids of all unread, saved or other articles, to sync with',
      description:
        'Compare with the ids you already have, and get the new ones with `GET /articles?ids=`. The newest are first.',
      parameters: [
        VIEW,
        ...PLACE,
        describeQuery(
          'since',
          'Only articles that were fetched after this time. Not with `saved`',
          TIME
        ),
      ],
      responses: {
        200: describeJson(
          'The ids',
          describeObject({ ids: { type: 'array', items: INTEGER } })
        ),
        ...describeErrors('invalid_request'),
      },
    },
  },
  '/articles/read-all': {
    post: {
      operationId: 'readAllArticles',
      tags: ['Articles'],
      summary: 'Mark all articles as read, or those of a feed or a category',
      requestBody: describeBody(
        describeInput({
          feedId: INTEGER,
          categoryId: CATEGORY,
          before: {
            ...TIME,
            description:
              'Leave articles that were fetched after this time, which the user may not have seen. Now, if left out',
          },
        }),
        { feedId: 1 }
      ),
      responses: {
        200: describeJson(
          'How many were marked, and what to send to undo it',
          describeObject({ batch: TEXT, count: INTEGER })
        ),
        ...describeErrors('invalid_request', 'read_only_key'),
      },
    },
  },
  '/articles/undo-read-all': {
    post: {
      operationId: 'undoReadAllArticles',
      tags: ['Articles'],
      summary: 'Undo when all were marked as read',
      requestBody: describeBody(describeInput({ batch: TEXT }, ['batch']), {
        batch: '3e2b6f0e-7a51-4c1b-9d0f-2f6f2f0c8a11',
      }),
      responses: {
        ...DONE,
        ...describeErrors('invalid_request', 'read_only_key'),
      },
    },
  },
  '/articles/{id}': {
    get: {
      operationId: 'getArticle',
      tags: ['Articles'],
      summary: 'An article with its content',
      parameters: [PATH_ID],
      responses: {
        200: describeJson('The article', ref('Article')),
        ...describeErrors('not_found'),
      },
    },
    patch: {
      operationId: 'changeArticle',
      tags: ['Articles'],
      summary: 'Mark an article as read or unread, or save it',
      parameters: [PATH_ID],
      requestBody: describeBody(
        describeInput({ isRead: BOOLEAN, isSaved: BOOLEAN }),
        { isSaved: true }
      ),
      responses: {
        ...DONE,
        ...describeErrors('invalid_request', 'read_only_key', 'not_found'),
      },
    },
  },
  '/articles/{id}/position': {
    put: {
      operationId: 'setPosition',
      tags: ['Podcasts'],
      summary: 'Remember how far the user has listened',
      description: 'This does not mark the article as read.',
      parameters: [PATH_ID],
      requestBody: describeBody(
        describeInput(
          {
            url: {
              ...TEXT,
              description: 'The address of a sound attached to the article',
            },
            seconds: {
              type: 'integer',
              minimum: 0,
              description: '0 is from the beginning',
            },
          },
          ['url', 'seconds']
        ),
        { url: 'https://example.com/episode.mp3', seconds: 90 }
      ),
      responses: {
        ...DONE,
        ...describeErrors('invalid_request', 'read_only_key', 'not_found'),
      },
    },
  },
  '/articles/{id}/next-episode': {
    get: {
      operationId: 'getNextEpisode',
      tags: ['Podcasts'],
      summary: 'The next newer article with sound in the same feed, if unread',
      parameters: [PATH_ID],
      responses: {
        200: describeJson(
          'The article with its content, or null',
          describeObject({
            article: { oneOf: [ref('Article'), { type: 'null' }] },
          })
        ),
        ...describeErrors('not_found'),
      },
    },
  },
  '/counts': {
    get: {
      operationId: 'getCounts',
      tags: ['Articles'],
      summary: 'How many are unread and saved, and how many feeds are failing',
      responses: {
        200: describeJson('The counts', ref('Counts')),
        ...describeErrors(),
      },
    },
  },
}

export const ARTICLE_SCHEMAS = {
  Article: describeObject(
    {
      id: INTEGER,
      title: TEXT,
      url: TEXT_OR_NULL,
      author: TEXT_OR_NULL,
      excerpt: TEXT_OR_NULL,
      imageUrl: TEXT_OR_NULL,
      publishedAt: {
        ...TIME,
        description: 'When it was fetched, if the feed does not say',
      },
      isRead: BOOLEAN,
      isSaved: BOOLEAN,
      feed: describeObject({
        id: {
          ...INTEGER_OR_NULL,
          description: 'Null for a saved article from a feed that was removed',
        },
        title: TEXT,
      }),
      categoryId: INTEGER_OR_NULL,
      content: {
        ...ref('Content'),
        description: 'Only when it is asked for, or for a single article',
      },
    },
    ['content']
  ),
  Content: describeObject({
    html: {
      ...TEXT_OR_NULL,
      description: 'From the feed or the site, without scripts',
    },
    attachments: { type: 'array', items: ref('Attachment') },
  }),
  Attachment: describeObject({
    kind: { type: 'string', enum: ['image', 'video', 'audio', 'file'] },
    url: TEXT,
    name: TEXT,
    format: TEXT_OR_NULL,
    bytes: INTEGER_OR_NULL,
    seconds: { type: ['number', 'null'] },
    posterUrl: TEXT_OR_NULL,
    position: {
      ...INTEGER_OR_NULL,
      description:
        'How many seconds in the user has listened. Null for what is not sound',
    },
  }),
  Counts: describeObject({
    unread: INTEGER,
    saved: INTEGER,
    failingFeeds: INTEGER,
    categories: {
      type: 'array',
      items: describeObject({
        id: { ...INTEGER_OR_NULL, description: 'Null for no category' },
        name: TEXT_OR_NULL,
        unread: INTEGER,
      }),
    },
    feeds: {
      type: 'array',
      items: describeObject({ id: INTEGER, title: TEXT, unread: INTEGER }),
    },
  }),
}
