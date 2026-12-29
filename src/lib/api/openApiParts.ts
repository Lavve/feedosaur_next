import { API_ERRORS } from '@/constants/api'
import type { ApiErrorCode } from '@/types/apiKeys'

const COMMON_ERRORS: ApiErrorCode[] = [
  'unauthorized',
  'api_disabled',
  'too_many_requests',
  'internal_error',
]

export const ref = (schema: string) => ({
  $ref: `#/components/schemas/${schema}`,
})

/** Several codes can have the same status. */
export const describeErrors = (...codes: ApiErrorCode[]) => {
  const answers: Record<number, object> = {}
  const all = [...codes, ...COMMON_ERRORS]
  for (const { status } of all.map(code => API_ERRORS[code])) {
    answers[status] = {
      description: all
        .filter(code => API_ERRORS[code].status === status)
        .map(code => `\`${code}\`: ${API_ERRORS[code].message}`)
        .join('. '),
      content: { 'application/json': { schema: ref('Error') } },
    }
  }
  return answers
}

export const describeJson = (description: string, schema: object) => ({
  description,
  content: { 'application/json': { schema } },
})

/** The example is also shown in the documentation in the app. */
export const describeBody = (schema: object, example: object) => ({
  required: true,
  content: { 'application/json': { schema, example } },
})

export const DONE = { 204: { description: 'Done' } }

/** Every field is always there, unless it is named as optional. */
export const describeObject = (
  properties: Record<string, object>,
  optional: string[] = []
) => ({
  type: 'object',
  required: Object.keys(properties).filter(name => !optional.includes(name)),
  properties,
})

export const describeInput = (
  properties: Record<string, object>,
  required: string[] = []
) => ({ type: 'object', additionalProperties: false, required, properties })

export const describeQuery = (
  name: string,
  description: string,
  schema: object
) => ({ name, in: 'query', description, schema })

export const PATH_ID = {
  name: 'id',
  in: 'path',
  required: true,
  schema: { type: 'integer' },
}
