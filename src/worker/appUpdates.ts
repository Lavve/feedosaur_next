import { isUpdateCheckDue } from '@/lib/db/appUpdates'
import { transaction } from '@/lib/db/client'
import { notifyAboutUpdate } from '@/lib/db/serverNotifications'
import { checkForAppUpdate } from '@/lib/updates/checkForAppUpdate'

export const checkForAppUpdateIfDue = async () => {
  if (isUpdateCheckDue()) {
    await checkForAppUpdate()
  }
  transaction(notifyAboutUpdate)
}
