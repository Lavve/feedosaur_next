import { htmlToText } from '@/utils/searchText'

export const toArticleText = (html: string) =>
  htmlToText(html).replace(/\s+/g, ' ').trim()
