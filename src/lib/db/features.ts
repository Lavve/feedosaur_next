import { FEATURES } from '@/constants/features'
import { getAppSetting, setAppSetting } from '@/lib/db/appSettings'
import { getDb } from '@/lib/db/client'
import type { Feature, FeatureStates, FeatureUse } from '@/types/features'

/** Also read by deploy/auto-update.sh. */
const SETTINGS_KEY = 'features'

export const getFeatures = (): FeatureStates => ({
  ...(Object.fromEntries(
    FEATURES.map(feature => [feature, true])
  ) as FeatureStates),
  ...getAppSetting<Partial<FeatureStates>>(SETTINGS_KEY),
})

export const isFeatureOn = (feature: Feature) => getFeatures()[feature]

export const getFeatureUse = (): FeatureUse => {
  const row = getDb()
    .prepare(
      `SELECT COUNT(k.id) AS keys, COUNT(DISTINCT k.user_id) AS key_users,
         (SELECT COUNT(DISTINCT t.user_id) FROM notification_targets t
          JOIN users u ON u.id = t.user_id
          WHERE t.enabled = 1 AND u.disabled_at IS NULL) AS notified_users,
         (SELECT COUNT(*) FROM ai_settings s JOIN users u ON u.id = s.user_id
          WHERE u.disabled_at IS NULL) AS ai_users
       FROM api_keys k JOIN users u ON u.id = k.user_id
       WHERE u.disabled_at IS NULL`
    )
    .get()
  return {
    keys: Number(row?.keys),
    keyUsers: Number(row?.key_users),
    notifiedUsers: Number(row?.notified_users),
    aiUsers: Number(row?.ai_users),
  }
}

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
