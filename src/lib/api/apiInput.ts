import type { NextRequest } from 'next/server'
import { ApiFailure } from '@/lib/api/ApiFailure'

export type Input = Record<string, unknown>

const TIME = /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d+)?)?(Z|[+-]\d\d:\d\d)$/

const invalid = (message: string) => new ApiFailure('invalid_request', message)

/**
 * A misspelled name must never be ignored: without its feed, a request to mark
 * a feed as read would mark everything.
 */
const checkNames = (input: Input, names: string[]) => {
  const unknown = Object.keys(input).find(name => !names.includes(name))
  if (unknown !== undefined) {
    throw invalid(`${unknown} is not known here. Use ${names.join(', ')}`)
  }
  return input
}

export const readQuery = (request: NextRequest, names: string[]) =>
  checkNames(Object.fromEntries(request.nextUrl.searchParams), names)

export const readBody = async (request: NextRequest, names: string[]) => {
  const body: unknown = await request.json().catch(() => null)
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw invalid('The body must be a JSON object')
  }
  return checkNames(body as Input, names)
}

/** In an address, everything is text. */
const toNumber = (value: unknown) =>
  typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value

const isId = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value > 0

export const readPathId = (text: string) => {
  const id = toNumber(text)
  if (!isId(id)) {
    throw new ApiFailure('not_found')
  }
  return id
}

export const readId = (input: Input, name: string) => {
  if (input[name] === undefined) {
    return null
  }
  const id = toNumber(input[name])
  if (!isId(id)) {
    throw invalid(`${name} must be an id`)
  }
  return id
}

export const readIds = (value: unknown, max: number, name = 'ids') => {
  const ids = (typeof value === 'string' ? value.split(',') : value) as unknown
  const numbers = Array.isArray(ids) ? ids.map(toNumber) : []
  if (
    numbers.length === 0 ||
    numbers.length > max ||
    !numbers.every(number => isId(number))
  ) {
    throw invalid(`${name} must be 1 to ${max} ids`)
  }
  return [...new Set(numbers)]
}

export const readNumber = (
  input: Input,
  name: string,
  { min, max, standard }: { min: number; max: number; standard?: number }
) => {
  const number = input[name] === undefined ? standard : toNumber(input[name])
  if (
    typeof number !== 'number' ||
    !Number.isSafeInteger(number) ||
    number < min ||
    number > max
  ) {
    throw invalid(`${name} must be a whole number from ${min} to ${max}`)
  }
  return number
}

export const readBoolean = (input: Input, name: string) => {
  const value = input[name]
  if (value !== undefined && typeof value !== 'boolean') {
    throw invalid(`${name} must be true or false`)
  }
  return value
}

export const readText = (input: Input, name: string, maxLength: number) => {
  const value = input[name]
  if (typeof value !== 'string' || !value.trim() || value.length > maxLength) {
    throw invalid(`${name} must be a text of 1 to ${maxLength} characters`)
  }
  return value
}

export const readChoice = <T extends string>(
  input: Input,
  name: string,
  choices: readonly T[],
  standard?: T
): T => {
  const value = input[name] ?? standard
  const choice = choices.find(item => item === value)
  if (choice === undefined) {
    throw invalid(`${name} must be one of ${choices.join(', ')}`)
  }
  return choice
}

/** Undefined when it was left out, and null when it should be empty. */
export const readOrNull = <T>(input: Input, name: string, read: () => T) =>
  input[name] === undefined || input[name] === null ? input[name] : read()

export const readTime = (input: Input, name: string) => {
  const value = input[name]
  if (value === undefined) {
    return null
  }
  const time =
    typeof value === 'string' && TIME.test(value)
      ? Date.parse(value)
      : Number.NaN
  if (Number.isNaN(time)) {
    throw invalid(`${name} must be a time such as 2026-01-31T12:00:00Z`)
  }
  return time
}

export const refuseTogether = (
  input: Input,
  name: string,
  others: string[]
) => {
  const other = others.find(item => input[item] !== undefined)
  if (other) {
    throw invalid(`${name} and ${other} cannot be used together`)
  }
}

/** Without a place, the request is about all feeds. */
export const readPlace = (input: Input) => {
  if (input.feedId !== undefined) {
    refuseTogether(input, 'feedId', ['categoryId'])
  }
  return {
    subscriptionId: readId(input, 'feedId'),
    category:
      input.categoryId === 'none'
        ? ('none' as const)
        : readId(input, 'categoryId'),
  }
}
