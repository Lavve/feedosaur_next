import { OPEN_API } from '@/lib/api/openApi'
import type { ApiDocsField, ApiDocsGroup } from '@/types/apiDocs'

type Schema = {
  $ref?: string
  type?: string | string[]
  format?: string
  description?: string
  enum?: unknown[]
  const?: unknown
  default?: unknown
  minimum?: number
  maximum?: number
  maxLength?: number
  maxItems?: number
  properties?: Record<string, Schema>
  required?: string[]
  items?: Schema
  oneOf?: Schema[]
}

type Content = Record<string, { schema: Schema; example?: unknown }>

type Operation = {
  operationId: string
  tags: string[]
  summary: string
  description?: string
  parameters?: {
    name: string
    description?: string
    required?: boolean
    schema: Schema
  }[]
  requestBody?: { content: Content }
  responses: Record<string, { description: string; content?: Content }>
}

const SERVER = OPEN_API.servers[0].url
const SCHEMAS = OPEN_API.components.schemas as Record<string, Schema>
const PATHS = OPEN_API.paths as Record<string, Record<string, Operation>>

const COMMON_ERRORS = ['401', '429', '500']

const resolve = ({ $ref, ...schema }: Schema): Schema =>
  $ref ? { ...SCHEMAS[$ref.split('/').at(-1) ?? ''], ...schema } : schema

const getType = (value: Schema): string => {
  const { type, items, oneOf, const: only } = resolve(value)
  if (oneOf) {
    return oneOf.map(getType).join(' or ')
  }
  if (only !== undefined) {
    return JSON.stringify(only)
  }
  if (items) {
    return `array of ${getType(items)}`
  }
  return [type ?? []].flat().join(' or ')
}

const toCode = (value: unknown) => `\`${String(value)}\``

const getText = (schema: Schema) => {
  const { minimum, maximum, maxLength, maxItems } = schema
  const isRange = minimum !== undefined && maximum !== undefined
  return [
    schema.description,
    schema.enum && `One of ${schema.enum.map(toCode).join(', ')}`,
    isRange && `From ${minimum} to ${maximum}`,
    maxLength && `At most ${maxLength} characters`,
    maxItems && `At most ${maxItems}`,
    schema.format === 'date-time' && 'A time',
    schema.default !== undefined && `${toCode(schema.default)} if left out`,
  ]
    .filter(Boolean)
    .join('. ')
}

const getInside = (
  value: Schema,
  name: string
): [schema: Schema, prefix: string] | null => {
  const schema = resolve(value)
  if (schema.items) {
    return getInside(schema.items, `${name}[]`)
  }
  if (schema.properties) {
    return [schema, name && `${name}.`]
  }
  for (const choice of schema.oneOf ?? []) {
    const inside = getInside(choice, name)
    if (inside) {
      return inside
    }
  }
  return null
}

const getFields = (value: Schema | undefined, name = ''): ApiDocsField[] => {
  const inside = value && getInside(value, name)
  if (!inside) {
    return []
  }
  const [{ properties = {}, required = [] }, prefix] = inside
  return Object.entries(properties).flatMap(([key, property]) => {
    const schema = resolve(property)
    return [
      {
        name: prefix + key,
        type: getType(schema),
        text: getText(schema),
        isRequired: required.includes(key),
      },
      ...getFields(schema, prefix + key),
    ]
  })
}

const getFirst = (content: Content = {}) => Object.entries(content).at(0)

const createCurl = (method: string, path: string, operation: Operation) => {
  const [type, body] = getFirst(operation.requestBody?.content) ?? []
  const isImage = path.endsWith('/icon')
  return {
    options: [
      method !== 'GET' && `-X ${method}`,
      '-H "Authorization: Bearer YOUR_KEY"',
      type && `-H "Content-Type: ${type}"`,
      body &&
        (body.example
          ? `-d '${JSON.stringify(body.example)}'`
          : '--data-binary @feeds.opml'),
      isImage && '-o icon',
    ].filter(option => typeof option === 'string'),
    path: SERVER + path.replace('{id}', '1'),
  }
}

const createOperation = (
  method: string,
  path: string,
  operation: Operation
) => {
  const answers = Object.entries(operation.responses)
  const [status, answer] =
    answers.find(([code]) => code.startsWith('2')) ?? answers[0]
  const [type, content] = getFirst(answer.content) ?? []
  return {
    id: operation.operationId,
    method,
    path,
    summary: operation.summary,
    description: operation.description ?? '',
    needsWrite: method !== 'GET',
    parameters: (operation.parameters ?? []).map(parameter => ({
      name: parameter.name,
      type: getType(parameter.schema),
      text: getText({
        description: parameter.description,
        ...resolve(parameter.schema),
      }),
      isRequired: parameter.required === true,
    })),
    body: getFields(getFirst(operation.requestBody?.content)?.[1].schema),
    answer: {
      text: `\`${status}\` ${answer.description}${
        type && type !== 'application/json' ? ` (\`${type}\`)` : ''
      }`,
      fields: getFields(content?.schema).map(field => ({
        ...field,
        // Everything is always there in an answer, or the text says when
        isRequired: false,
      })),
    },
    errors: answers
      .filter(([code]) => code >= '400' && !COMMON_ERRORS.includes(code))
      .map(([code, { description }]) => `\`${code}\` ${description}`),
    curl: createCurl(method, path, operation),
  }
}

/** The description of the API in a form that is easy to show. */
export const getApiDocs = (): ApiDocsGroup[] => {
  const operations = Object.entries(PATHS).flatMap(([path, methods]) =>
    Object.entries(methods).map(([method, operation]) => ({
      tag: operation.tags[0],
      operation: createOperation(method.toUpperCase(), path, operation),
    }))
  )
  return OPEN_API.tags.map(({ name }) => ({
    name,
    operations: operations
      .filter(({ tag }) => tag === name)
      .map(({ operation }) => operation),
  }))
}
