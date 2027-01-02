import { truncate } from '@/utils/text'

const MARKDOWN_LINK = /\[([^\]]*)\]\([^)]*\)/g
const ADDRESS = /\b(?:https?:\/\/|www\.)\S+/gi
const MARKDOWN = /\*\*|__|`|^#+\s+/gm

/** An article could make the model write a link to somewhere else. */
export const cleanSummary = (answer: string, maxLength: number) =>
  truncate(
    answer
      .replace(MARKDOWN_LINK, '$1')
      .replace(ADDRESS, '')
      .replace(MARKDOWN, '')
      .replace(/[^\S\n]+/g, ' ')
      .replace(/\s*\n\s*/g, '\n')
      .trim(),
    maxLength
  )
