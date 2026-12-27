const COUNT = /^\(\d+\+?\) /
const MAX_COUNT = 999

export const addUnreadToTitle = (title: string, count: number) => {
  const plain = title.replace(COUNT, '')
  if (count === 0) {
    return plain
  }
  return `(${count > MAX_COUNT ? `${MAX_COUNT}+` : count}) ${plain}`
}
