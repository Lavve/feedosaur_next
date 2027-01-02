import type { FEATURES } from '@/constants/features'

export type Feature = (typeof FEATURES)[number]

export type FeatureStates = Record<Feature, boolean>

export type FeatureUse = {
  keys: number
  keyUsers: number
  notifiedUsers: number
  aiUsers: number
}
