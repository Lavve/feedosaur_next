import { MAX_LINKED_EVENTS } from '@/constants/events'

const NAME = 'events'

export const addEventIds = (address: string, ids: number[]) => {
  if (ids.length === 0) {
    return address
  }
  const separator = address.includes('?') ? '&' : '?'
  return `${address}${separator}${NAME}=${ids.slice(0, MAX_LINKED_EVENTS).join('.')}`
}

export const takeEventIds = (address: string) => {
  const url = new URL(address)
  const ids = (url.searchParams.get(NAME) ?? '')
    .split('.')
    .map(Number)
    .filter(id => Number.isSafeInteger(id) && id > 0)
  url.searchParams.delete(NAME)
  return { ids, address: url.href }
}
