const UNITS = ['kilobyte', 'megabyte', 'gigabyte', 'terabyte'] as const

/** What a formatter of numbers needs to show a size. */
export const getSize = (bytes: number) => {
  const power = Math.floor(Math.log(Math.max(bytes, 1)) / Math.log(1000))
  const index = Math.min(Math.max(power, 1), UNITS.length) - 1
  const value = bytes / 1000 ** (index + 1)
  return {
    value,
    options: {
      style: 'unit',
      unit: UNITS[index],
      maximumFractionDigits: value < 10 ? 1 : 0,
    },
  } as const
}
