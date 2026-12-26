import { cookies } from 'next/headers'
import { TEXT_SIZE_COOKIE } from '@/constants/textSize'
import { parseTextSize } from '@/utils/textSize'

/** The size that was chosen on this device. */
export const getTextSize = async () =>
  parseTextSize((await cookies()).get(TEXT_SIZE_COOKIE)?.value)
