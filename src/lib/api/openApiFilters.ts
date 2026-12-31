import { API_MAX_SCANS_PER_WINDOW } from '@/constants/api'
import {
  FILTER_ACTIONS,
  FILTER_FIELDS,
  FILTER_MAX_CONDITIONS,
  FILTER_MAX_VALUE_LENGTH,
  FILTER_MAX_WORDS,
  FILTER_OPERATORS,
} from '@/constants/filters'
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

const INTEGER = { type: 'integer' }
const BOOLEAN = { type: 'boolean' }
const INTEGER_OR_NULL = { type: ['integer', 'null'] }

const SCAN = `Goes through all articles, at most ${API_MAX_SCANS_PER_WINDOW} times a minute.`

const PLACE = {
  feedId: { ...INTEGER_OR_NULL, description: 'Only this feed' },
  categoryId: {
    ...INTEGER_OR_NULL,
    description: 'Only the feeds in this category. Not with feedId',
  },
}

const MATCH = {
  type: 'string',
  enum: ['all', 'any'],
  description: 'If all conditions have to fit, or one is enough',
}

const ACTION = {
  type: 'string',
  enum: FILTER_ACTIONS,
  description:
    'What happens to the articles. `none` is only for a filter that notifies',
}

const describeConditions = (schema: string) => ({
  type: 'array',
  minItems: 1,
  maxItems: FILTER_MAX_CONDITIONS,
  items: ref(schema),
})

const CONDITIONS_INPUT = describeConditions('FilterConditionInput')

const TEXT = {
  type: 'string',
  minLength: 1,
  maxLength: FILTER_MAX_VALUE_LENGTH,
}

const CONDITION = {
  field: {
    type: 'string',
    enum: FILTER_FIELDS,
    description: '`text` is the content of the article',
  },
  op: {
    type: 'string',
    enum: FILTER_OPERATORS,
    description: '`word` only finds whole words. Case does not matter',
  },
}

const VALUES = {
  type: 'array',
  minItems: 1,
  maxItems: FILTER_MAX_WORDS,
  items: TEXT,
  description: 'One is enough. With `not_contains`, none of them may be there',
}

const FILTER_INPUT = {
  ...PLACE,
  match: { ...MATCH, default: 'all' },
  conditions: CONDITIONS_INPUT,
  action: { ...ACTION, default: 'hide' },
}

export const FILTER_PATHS = {
  '/filters': {
    get: {
      operationId: 'getFilters',
      tags: ['Filters'],
      summary: 'All filters, with the newest first',
      responses: {
        200: describeJson(
          'The filters',
          describeObject({ filters: { type: 'array', items: ref('Filter') } })
        ),
        ...describeErrors(),
      },
    },
    post: {
      operationId: 'addFilter',
      tags: ['Filters'],
      summary: 'Add a filter, which is used at once on all articles',
      description: SCAN,
      requestBody: describeBody(describeInput(FILTER_INPUT, ['conditions']), {
        conditions: [
          { field: 'title', op: 'word', values: ['advert', 'sponsored'] },
        ],
        action: 'hide',
      }),
      responses: {
        201: describeJson('The new filter', ref('Filter')),
        ...describeErrors('invalid_request', 'read_only_key'),
      },
    },
  },
  '/filters/preview': {
    post: {
      operationId: 'previewFilter',
      tags: ['Filters'],
      summary: 'See which articles a filter would match, without adding it',
      description: SCAN,
      requestBody: describeBody(describeInput(FILTER_INPUT, ['conditions']), {
        conditions: [
          { field: 'title', op: 'word', values: ['advert', 'sponsored'] },
        ],
        action: 'hide',
      }),
      responses: {
        200: describeJson(
          'How many of all articles match, and the latest of them',
          describeObject({
            count: INTEGER,
            total: INTEGER,
            latest: {
              type: 'array',
              items: describeObject({
                id: INTEGER,
                title: { type: 'string' },
                feedTitle: { type: 'string' },
              }),
            },
          })
        ),
        ...describeErrors('invalid_request', 'read_only_key'),
      },
    },
  },
  '/filters/{id}': {
    get: {
      operationId: 'getFilter',
      tags: ['Filters'],
      summary: 'A filter',
      parameters: [PATH_ID],
      responses: {
        200: describeJson('The filter', ref('Filter')),
        ...describeErrors('not_found'),
      },
    },
    patch: {
      operationId: 'changeFilter',
      tags: ['Filters'],
      summary: 'Change a filter, or turn it on or off',
      description: `What is left out stays as it is, but \`conditions\` replaces all conditions. A filter that hides articles does not notify, so that is turned off by \`hide\`. ${SCAN}`,
      parameters: [PATH_ID],
      requestBody: describeBody(
        describeInput({
          ...PLACE,
          match: MATCH,
          conditions: CONDITIONS_INPUT,
          action: ACTION,
          isEnabled: BOOLEAN,
        }),
        { isEnabled: false }
      ),
      responses: {
        200: describeJson('The filter as it is now', ref('Filter')),
        ...describeErrors('invalid_request', 'read_only_key', 'not_found'),
      },
    },
    delete: {
      operationId: 'removeFilter',
      tags: ['Filters'],
      summary: 'Delete a filter',
      description: 'What it has hidden or marked as read comes back.',
      parameters: [PATH_ID],
      responses: { ...DONE, ...describeErrors('read_only_key', 'not_found') },
    },
  },
}

export const FILTER_SCHEMAS = {
  Filter: describeObject({
    id: INTEGER,
    ...PLACE,
    match: MATCH,
    conditions: describeConditions('FilterCondition'),
    action: ACTION,
    isEnabled: BOOLEAN,
    notifies: {
      ...BOOLEAN,
      description: 'Can only be changed in the app',
    },
    matchCount: {
      ...INTEGER,
      description: 'Not kept up to date while the filter is off',
    },
  }),
  FilterCondition: describeObject({
    ...CONDITION,
    value: { ...TEXT, description: 'The first of `values`' },
    values: VALUES,
  }),
  FilterConditionInput: describeObject(
    {
      ...CONDITION,
      values: VALUES,
      value: { ...TEXT, description: 'Instead of `values`, when it is one' },
    },
    ['values', 'value']
  ),
}
