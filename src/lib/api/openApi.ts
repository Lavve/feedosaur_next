import { API_ERRORS, API_KEY_ACCESS, API_MAX_PER_WINDOW } from '@/constants/api'
import { APP_NAME } from '@/constants/app'
import { USER_ROLES } from '@/constants/auth'
import type { ApiErrorCode } from '@/types/apiKeys'

const COMMON_ERRORS: ApiErrorCode[] = [
  'unauthorized',
  'too_many_requests',
  'internal_error',
]

const describeErrors = (...codes: ApiErrorCode[]) =>
  Object.fromEntries(
    [...codes, ...COMMON_ERRORS].map(code => {
      const { status, message } = API_ERRORS[code]
      return [
        status,
        {
          description: `\`${code}\`: ${message}`,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
      ]
    })
  )

const describeJson = (description: string, schema: string) => ({
  description,
  content: {
    'application/json': { schema: { $ref: `#/components/schemas/${schema}` } },
  },
})

export const OPEN_API = {
  openapi: '3.1.0',
  info: {
    title: `${APP_NAME} API`,
    version: '1',
    description: `Create a key under Settings → API and send it with every request: \`Authorization: Bearer <key>\`. A key may make ${API_MAX_PER_WINDOW} requests a minute. New fields can be added at any time, so ignore those you do not know.`,
  },
  servers: [{ url: '/api/v1' }],
  security: [{ key: [] }],
  tags: [{ name: 'Account' }],
  paths: {
    '/me': {
      get: {
        operationId: 'getMe',
        tags: ['Account'],
        summary: 'Who the key belongs to and what it may do',
        responses: {
          200: describeJson('The user and the key', 'Me'),
          ...describeErrors(),
        },
      },
    },
  },
  components: {
    securitySchemes: { key: { type: 'http', scheme: 'bearer' } },
    schemas: {
      Error: {
        type: 'object',
        required: ['error'],
        properties: {
          error: {
            type: 'object',
            required: ['code', 'message'],
            properties: {
              code: { type: 'string', enum: Object.keys(API_ERRORS) },
              message: {
                type: 'string',
                description: 'For people. Use the code in programs',
              },
            },
          },
        },
      },
      Me: {
        type: 'object',
        required: ['user', 'key'],
        properties: {
          user: {
            type: 'object',
            required: ['id', 'name', 'role'],
            properties: {
              id: { type: 'integer' },
              name: { type: 'string' },
              role: { type: 'string', enum: USER_ROLES },
            },
          },
          key: {
            type: 'object',
            required: ['name', 'access'],
            properties: {
              name: { type: 'string' },
              access: { type: 'string', enum: API_KEY_ACCESS },
            },
          },
        },
      },
    },
  },
}
