import { FEATURES } from '@/constants/features'
import type { FeatureStates } from '@/types/features'

export const parseFeatures = (
  body: Record<string, unknown>
): Partial<FeatureStates> | null => {
  const entries = Object.entries(body)
  return entries.length > 0 &&
    entries.every(
      ([key, value]) =>
        FEATURES.some(feature => feature === key) && typeof value === 'boolean'
    )
    ? (body as Partial<FeatureStates>)
    : null
}
