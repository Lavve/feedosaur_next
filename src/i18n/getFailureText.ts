import { getTranslations } from 'next-intl/server'
import { getFeedErrorText } from '@/i18n/feedErrorText'
import { toFeedError } from '@/lib/feeds/errors'
import type { User } from '@/types/auth'

export const getFailureText = async (error: unknown, { role }: User) =>
  getFeedErrorText(
    await getTranslations('feedErrors'),
    toFeedError(error).code,
    role === 'admin'
  )
