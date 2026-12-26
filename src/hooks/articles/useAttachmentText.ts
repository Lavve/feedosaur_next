import { useFormatter } from 'next-intl'
import type { Attachment } from '@/types/attachments'
import { formatClock } from '@/utils/formatClock'

const KILOBYTE = 1000
const MEGABYTE = 1000 * KILOBYTE

export const useAttachmentText = () => {
  const format = useFormatter()

  const formatSize = (bytes: number) =>
    bytes < MEGABYTE
      ? format.number(Math.ceil(bytes / KILOBYTE), {
          style: 'unit',
          unit: 'kilobyte',
        })
      : format.number(bytes / MEGABYTE, {
          style: 'unit',
          unit: 'megabyte',
          maximumFractionDigits: 1,
        })

  /** For example "MP4 · 3.8 MB · 12:03". */
  const getDetails = ({ format: fileFormat, bytes, seconds }: Attachment) =>
    [fileFormat, bytes && formatSize(bytes), seconds && formatClock(seconds)]
      .filter(Boolean)
      .join(' · ')

  return { getDetails }
}
