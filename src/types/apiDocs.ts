export type ApiDocsField = {
  /** With the path to it, such as conditions[].field */
  name: string
  type: string
  text: string
  isRequired: boolean
}

export type ApiDocsOperation = {
  id: string
  method: string
  path: string
  summary: string
  description: string
  needsWrite: boolean
  parameters: ApiDocsField[]
  body: ApiDocsField[]
  answer: { text: string; fields: ApiDocsField[] }
  /** Without those that every request can give. */
  errors: string[]
  /** What comes after the address of the server is added in the browser. */
  curl: { options: string[]; path: string }
}

export type ApiDocsGroup = { name: string; operations: ApiDocsOperation[] }
