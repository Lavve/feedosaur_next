/** How many positions are at or above the edge. They come in order. */
export const countPassed = (
  count: number,
  getPosition: (index: number) => number,
  edge: number
) => {
  let low = 0
  let high = count
  while (low < high) {
    const middle = Math.floor((low + high) / 2)
    if (getPosition(middle) <= edge) {
      low = middle + 1
    } else {
      high = middle
    }
  }
  return low
}
