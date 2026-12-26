const EMPTY_BLOCK =
  /<(div|section|article|aside|header|footer|p|h[1-6]|ul|ol|li|figure|blockquote)\b[^>]*>(?:\s|&nbsp;|<\/?(?:a|b|br|em|i|span|strong)\b[^>]*>)*<\/\1>/g

const removeFrom = (html: string) => {
  let result = html
  let previous: string
  do {
    previous = result
    result = previous.replace(EMPTY_BLOCK, '')
  } while (result !== previous)
  return result
}

/** Every empty block would add space. In code, the empty lines are needed. */
export const removeEmptyBlocks = (html: string) =>
  html
    .split(/(<pre\b[\s\S]*?<\/pre>)/)
    .map((part, index) => (index % 2 === 0 ? removeFrom(part) : part))
    .join('')
    .trim()
