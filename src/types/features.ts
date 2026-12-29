import type { FEATURES } from '@/constants/features'

export type Feature = (typeof FEATURES)[number]

export type FeatureStates = Record<Feature, boolean>
