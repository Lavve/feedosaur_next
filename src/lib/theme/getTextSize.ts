import { cookies } from 'next/headers'
import { TEXT_SIZE_COOKIE } from '@/constants/textSize'
import { parseTextSize } from '@/utils/textSize'

export const getTextSize = async () =>
  parseTextSize((await cookies()).get(TEXT_SIZE_COOKIE)?.value)
