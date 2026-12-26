import type { ReactNode } from 'react'
import type { FeedCandidate, Subscription } from '@/types/feeds'

export type ChildrenProps = {
  children: ReactNode
}

export type AuthCardProps = ChildrenProps & {
  title: string
  description?: string
}

export type PasswordFieldProps = {
  autoComplete: 'current-password' | 'new-password'
  error?: string
  helperText?: string
}

export type PageHeaderProps = {
  title: string
  backHref?: string
  /** Buttons on the right. */
  children?: ReactNode
}

export type FeedGroupProps = {
  title: string | null
  subscriptions: Subscription[]
  now: number
}

export type FeedRowProps = {
  subscription: Subscription
  now: number
}

export type FailingFeedsProps = {
  feeds: Subscription[]
  now: number
}

export type FailingFeedRowProps = {
  feed: Subscription
  now: number
}

export type RefreshWhileWaitingProps = {
  count: number
}

export type AddFeedPanelProps = {
  categories: string[]
}

export type AddFeedFormProps = {
  candidates: FeedCandidate[]
  categories: string[]
}

export type FeedCandidateOptionProps = {
  candidate: FeedCandidate
  isOnly: boolean
}
