import { useFormatter } from 'next-intl'

const UNITS = ['kilobyte', 'megabyte', 'gigabyte', 'terabyte'] as const

export const useSizeText = () => {
  const format = useFormatter()

  return (bytes: number) => {
    const power = Math.floor(Math.log(Math.max(bytes, 1)) / Math.log(1000))
    const index = Math.min(Math.max(power, 1), UNITS.length) - 1
    const value = bytes / 1000 ** (index + 1)
    return format.number(value, {
      style: 'unit',
      unit: UNITS[index],
      maximumFractionDigits: value < 10 ? 1 : 0,
    })
  }
}
