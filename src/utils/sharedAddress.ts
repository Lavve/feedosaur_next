type SearchParams = Record<string, string | string[] | undefined>

const ADDRESS = /https?:\/\/[^\s<>"]+/i

/**
 * The address that another app has shared. Android apps often put it in the
 * text, together with the title of the page.
 */
export const getSharedAddress = ({ url, text, title }: SearchParams) => {
  for (const value of [url, text, title]) {
    const address = typeof value === 'string' && ADDRESS.exec(value)?.[0]
    if (address) {
      return address
    }
  }
  return ''
}
