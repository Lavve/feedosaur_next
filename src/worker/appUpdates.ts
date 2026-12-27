import { isUpdateCheckDue } from '@/lib/db/appUpdates'
import { checkForAppUpdate } from '@/lib/updates/checkForAppUpdate'

export const checkForAppUpdateIfDue = async () => {
  if (isUpdateCheckDue()) {
    await checkForAppUpdate()
  }
}
