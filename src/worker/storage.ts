import { isStorageMeasureDue, measureStorage } from '@/lib/db/storage'

export const measureStorageIfDue = () => {
  if (isStorageMeasureDue()) {
    measureStorage()
  }
}
