import { FEATURES } from '@/constants/features'
import { getAppSetting, setAppSetting } from '@/lib/db/appSettings'
import { getDb } from '@/lib/db/client'
import type { Feature, FeatureStates } from '@/types/features'

/** Also read by deploy/auto-update.sh. */
const SETTINGS_KEY = 'features'

export const getFeatures = (): FeatureStates => ({
  ...(Object.fromEntries(
    FEATURES.map(feature => [feature, true])
  ) as FeatureStates),
  ...getAppSetting<Partial<FeatureStates>>(SETTINGS_KEY),
})

export const isFeatureOn = (feature: Feature) => getFeatures()[feature]

const dropNotifications = () =>
  getDb().exec(`
    DELETE FROM notification_matches;
    DELETE FROM notification_template_articles;
    DELETE FROM notification_failures;
    DELETE FROM notification_deliveries;
  `)

/** Must run in a transaction. */
export const saveFeatures = (changes: Partial<FeatureStates>) => {
  setAppSetting(SETTINGS_KEY, { ...getFeatures(), ...changes })
  if (changes.notifications === false) {
    dropNotifications()
  }
}
