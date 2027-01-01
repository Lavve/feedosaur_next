import { cookies } from 'next/headers'
import { MESSAGE_PLACE_COOKIE } from '@/constants/messagePlace'
import { parseMessagePlace } from '@/utils/messagePlace'

export const getMessagePlace = async () =>
  parseMessagePlace((await cookies()).get(MESSAGE_PLACE_COOKIE)?.value)
