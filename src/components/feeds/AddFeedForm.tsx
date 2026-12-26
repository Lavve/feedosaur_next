'use client'

import { Alert, Button, RadioGroup, Stack } from '@mui/material'
import { useTranslations } from 'next-intl'
import CategoryField from '@/components/feeds/CategoryField'
import FeedCandidateOption from '@/components/feeds/FeedCandidateOption'
import { useAddFeed } from '@/hooks/feeds/useAddFeed'
import type { AddFeedFormProps } from '@/types/components'

const AddFeedForm = ({ candidates, categories }: AddFeedFormProps) => {
  const t = useTranslations('feeds')
  const {
    state,
    formAction,
    isPending,
    url,
    handleUrlChange,
    category,
    handleCategoryChange,
  } = useAddFeed(candidates)
  return (
    <Stack component='form' action={formAction} spacing={2}>
      {state.error && <Alert severity='error'>{state.error}</Alert>}
      <input type='hidden' name='url' value={url} />
      <RadioGroup
        aria-label={t('foundFeeds')}
        value={url}
        onChange={handleUrlChange}
      >
        {candidates.map(candidate => (
          <FeedCandidateOption
            key={candidate.url}
            candidate={candidate}
            isOnly={candidates.length === 1}
          />
        ))}
      </RadioGroup>
      {url && (
        <>
          <CategoryField
            categories={categories}
            value={category}
            onChange={handleCategoryChange}
          />
          <Button type='submit' variant='contained' loading={isPending}>
            {t('addFeed')}
          </Button>
        </>
      )}
    </Stack>
  )
}

export default AddFeedForm
