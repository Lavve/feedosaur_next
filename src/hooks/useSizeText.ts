import { useFormatter } from 'next-intl'
import { getSize } from '@/utils/size'

export const useSizeText = () => {
  const format = useFormatter()

  return (bytes: number) => {
    const { value, options } = getSize(bytes)
    return format.number(value, options)
  }
}
