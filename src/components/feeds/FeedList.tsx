'use client'

import { Typography } from '@mui/material'
import { useTranslations } from 'next-intl'
import FeedGroup from '@/components/feeds/FeedGroup'
import FeedSelectGroup from '@/components/feeds/FeedSelectGroup'
import FeedSelectionActions from '@/components/feeds/FeedSelectionActions'
import MoveFeedsDialog from '@/components/feeds/MoveFeedsDialog'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import SearchField from '@/components/ui/SearchField'
import SelectionBar from '@/components/ui/SelectionBar'
import { MIN_FEEDS_TO_FIND } from '@/constants/feeds'
import { useFeedSelection } from '@/hooks/feeds/useFeedSelection'
import { useFindSubscriptions } from '@/hooks/feeds/useFindSubscriptions'
import type { FeedListProps } from '@/types/components'
import type { SubscriptionGroup } from '@/types/feeds'

const countFeeds = (groups: SubscriptionGroup[]) =>
  groups.flatMap(({ subscriptions }) => subscriptions).length

const FeedList = ({ groups, categories, now }: FeedListProps) => {
  const t = useTranslations('feeds')
  const tCommon = useTranslations('common')
  const { query, found, handleChange, handleKeyDown, clear } =
    useFindSubscriptions(groups)
  const selection = useFeedSelection(found)
  const { isSelecting, chosen, isPending, asked, cancel } = selection
  const count = chosen.length

  const getTitle = ({ name }: SubscriptionGroup) =>
    name ?? (groups.length > 1 ? tCommon('noCategory') : null)

  return (
    <>
      {countFeeds(groups) >= MIN_FEEDS_TO_FIND && (
        <SearchField
          label={t('search')}
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onClear={clear}
        />
      )}
      <SelectionBar
        isSelecting={isSelecting}
        count={count}
        total={countFeeds(found)}
        onToggleAll={selection.toggleAll}
        onStart={selection.start}
        onStop={selection.stop}
      />
      <Typography
        color='secondary'
        role='status'
        sx={{ display: found.length > 0 ? 'none' : undefined }}
      >
        {found.length === 0 && t('searchNothing', { query: query.trim() })}
      </Typography>
      {found.map(group =>
        isSelecting ? (
          <FeedSelectGroup
            key={group.category}
            group={group}
            title={getTitle(group)}
            now={now}
            chosen={chosen}
            onToggle={selection.toggle}
            onToggleMany={selection.toggleMany}
          />
        ) : (
          <FeedGroup
            key={group.category}
            group={group}
            title={getTitle(group)}
            now={now}
          />
        )
      )}
      {isSelecting && (
        <FeedSelectionActions
          hasChosen={count > 0 && !isPending}
          canPause={selection.canPause && !isPending}
          canResume={selection.canResume && !isPending}
          onRemove={selection.askToRemove}
          onMove={selection.askToMove}
          onPause={selection.pause}
          onResume={selection.resume}
        />
      )}
      <MoveFeedsDialog
        isOpen={asked === 'move'}
        count={selection.askedCount}
        categories={categories}
        value={selection.category}
        canMove={selection.canMove}
        isPending={isPending}
        onChange={selection.setCategory}
        onCancel={cancel}
        onConfirm={selection.move}
      />
      <ConfirmDialog
        isOpen={asked === 'remove'}
        title={t('unsubscribeManyTitle', { count: selection.askedCount })}
        text={t('unsubscribeManyText', { count: selection.askedCount })}
        confirmLabel={t('unsubscribe')}
        isPending={isPending}
        onCancel={cancel}
        onConfirm={selection.remove}
      />
    </>
  )
}

export default FeedList
