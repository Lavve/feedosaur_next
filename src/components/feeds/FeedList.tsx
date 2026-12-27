'use client'

import { Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import FeedGroup from '@/components/feeds/FeedGroup'
import SearchField from '@/components/ui/SearchField'
import { MIN_FEEDS_TO_FIND } from '@/constants/feeds'
import { useFindSubscriptions } from '@/hooks/feeds/useFindSubscriptions'
import type { FeedListProps } from '@/types/components'

const FeedList = ({ groups, now }: FeedListProps) => {
  const t = useTranslations('feeds')
  const tCommon = useTranslations('common')
  const { query, found, handleChange, handleKeyDown, clear } =
    useFindSubscriptions(groups)
  const count = groups.flatMap(({ subscriptions }) => subscriptions).length

  return (
    <>
      {count >= MIN_FEEDS_TO_FIND && (
        <SearchField
          label={t('search')}
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onClear={clear}
        />
      )}
      <Typography
        color='secondary'
        role='status'
        sx={{ display: found.length > 0 ? 'none' : undefined }}
      >
        {found.length === 0 && t('searchNothing', { query: query.trim() })}
      </Typography>
      {found.map(group => (
        <FeedGroup
          key={group.category}
          group={group}
          title={
            group.name ?? (groups.length > 1 ? tCommon('noCategory') : null)
          }
          now={now}
        />
      ))}
    </>
  )
}

export default FeedList
