import { transaction } from '@/lib/db/client'
import { checkDiskSpace } from '@/lib/db/serverNotifications'
import { getFreeDiskSpace } from '@/lib/db/storage'

export const checkFreeDiskSpace = () => {
  const freeBytes = getFreeDiskSpace()
  transaction(() => checkDiskSpace(freeBytes))
}
