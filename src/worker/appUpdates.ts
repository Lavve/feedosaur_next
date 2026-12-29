import { isUpdateCheckDue } from '@/lib/db/appUpdates'
import { transaction } from '@/lib/db/client'
import { isFeatureOn } from '@/lib/db/features'
import { notifyAboutUpdate } from '@/lib/db/serverNotifications'
import { checkForAppUpdate } from '@/lib/updates/checkForAppUpdate'

export const checkForAppUpdateIfDue = async () => {
  if (isFeatureOn('updates') && isUpdateCheckDue()) {
    await checkForAppUpdate()
  }
  transaction(notifyAboutUpdate)
}
