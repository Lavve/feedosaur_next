import { getTranslations } from 'next-intl/server'
import { APP_VERSION } from '@/constants/version'
import { isKnownToBeLatest } from '@/lib/db/appUpdates'

export const getVersionText = async () => {
  const t = await getTranslations('updates')
  return isKnownToBeLatest()
    ? t('latest', { version: APP_VERSION })
    : APP_VERSION
}
