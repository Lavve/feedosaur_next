import { API_ERRORS, API_KEY_ACCESS, API_MAX_PER_WINDOW } from '@/constants/api'
import { APP_NAME } from '@/constants/app'
import { USER_ROLES } from '@/constants/auth'
import { ARTICLE_PATHS, ARTICLE_SCHEMAS } from '@/lib/api/openApiArticles'
import { FEED_PATHS, FEED_SCHEMAS } from '@/lib/api/openApiFeeds'
import { FILTER_PATHS, FILTER_SCHEMAS } from '@/lib/api/openApiFilters'
import {
  describeErrors,
  describeJson,
  describeObject,
  ref,
} from '@/lib/api/openApiParts'
import { SETTINGS_PATHS, SETTINGS_SCHEMAS } from '@/lib/api/openApiSettings'

export const OPEN_API = {
  openapi: '3.1.0',
  info: {
    title: `${APP_NAME} API`,
    version: '1',
    description: `Create a key under Settings → API and send it with every request: \`Authorization: Bearer <key>\`. A key may make ${API_MAX_PER_WINDOW} requests a minute. New fields can be added to the answers at any time, so ignore those you do not know. Parameters and fields that you send must be known, or the request is refused. Times are ISO 8601, with a time zone.`,
  },
  servers: [{ url: '/api/v1' }],
  security: [{ key: [] }],
  tags: [
    { name: 'Account' },
    { name: 'Articles' },
    { name: 'Podcasts' },
    { name: 'Feeds' },
    { name: 'Categories' },
    { name: 'Filters' },
    { name: 'Settings' },
  ],
  paths: {
    '/me': {
      get: {
        operationId: 'getMe',
        tags: ['Account'],
        summary: 'Who the key belongs to and what it may do',
        responses: {
          200: describeJson('The user and the key', ref('Me')),
          ...describeErrors(),
        },
      },
    },
    ...ARTICLE_PATHS,
    ...FEED_PATHS,
    ...FILTER_PATHS,
    ...SETTINGS_PATHS,
  },
  components: {
    securitySchemes: { key: { type: 'http', scheme: 'bearer' } },
    schemas: {
      Error: describeObject({
        error: describeObject({
          code: { type: 'string', enum: Object.keys(API_ERRORS) },
          message: {
            type: 'string',
            description: 'For people. Use the code in programs',
          },
        }),
      }),
      Me: describeObject({
        user: describeObject({
          id: { type: 'integer' },
          name: { type: 'string' },
          role: { type: 'string', enum: USER_ROLES },
        }),
        key: describeObject({
          name: { type: 'string' },
          access: { type: 'string', enum: API_KEY_ACCESS },
        }),
      }),
      ...ARTICLE_SCHEMAS,
      ...FEED_SCHEMAS,
      ...FILTER_SCHEMAS,
      ...SETTINGS_SCHEMAS,
    },
  },
}
