import { SHORTEST_PART } from '@/constants/articles'

export const hasShortWord = (search: string) =>
  search
    .replace(/"[^"]*"?/g, ' ')
    .split(/\s+/)
    .some(word => word !== '' && word.length < SHORTEST_PART)
